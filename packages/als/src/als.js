// Ableton Live (.als): XML thuần HOẶC XML nén Gzip. Nhận dạng bằng magic bytes, không dựa vào phần mở rộng.
// Chỉ đọc Arrangement (REQ-PARSER-01). Đối chiếu với file thật: Live 9.1 (MinorVersion 9.0_305) và Live 12.4.16 (12.0_12402) — xem test/als.test.js.
import { fail, warn, resolveLimits, toU8, sniff, inflateLimited, decodeUtf8, parseXml, kid, kids, at, val, num, PPQ, makeTempoMap, tickToSec, mergeTempoAndSig, rampToSteps, buildAST, normalizeTempoOverride, pathInventory } from '@dawviz/parser-core';

// Bỏ cả cây con không cần: giảm bộ nhớ/thời gian cho file hàng chục MB.
const SKIP_BASE = new Set(['AudioTrack', 'ReturnTrack', 'PreHearTrack', 'ClipSlotList', 'WarpMarkers', 'SampleRef', 'Scenes', 'AudioClip']);
const SKIP = new Set([...SKIP_BASE, 'Devices']); // inspect (kiểm kê đường dẫn) vẫn bỏ Devices
const EPS = 1e-9;

export async function parseAls(buffer, options = {}) {
  const limits = resolveLimits(options.limits);
  const u8 = toU8(buffer);
  if (u8.length > limits.maxFileBytes) fail('ERR_FILE_TOO_LARGE', `${u8.length} byte > ${limits.maxFileBytes}`);
  const kind = sniff(u8);
  let xml;
  if (kind === 'gzip') xml = await inflateLimited(u8, 'gzip', limits, '.als');
  else if (kind === 'xml') xml = u8;
  else fail('ERR_UNSUPPORTED_FORMAT', `.als phải là XML thuần hoặc Gzip XML (nhận dạng: ${kind})`);
  const r = parseAlsText(decodeUtf8(xml), { ...options, limits });
  r.info.container = kind === 'gzip' ? 'gzip' : 'plain-xml';
  return r;
}

/** Enum nhịp của Live: 201 = 4/4. numerator = v%99 + 1; denominator = 2^floor(v/99) [VERIFY: suy từ 1 mẫu + công thức đã biết]. */
export const decodeAbletonTimeSig = (v) => ({ num: (v % 99) + 1, den: 2 ** Math.floor(v / 99) });

function collectEvents(node, evName) { return kids(node, evName).map((e) => ({ t: parseFloat(e.a.Time), v: parseFloat(e.a.Value) })).filter((e) => Number.isFinite(e.t) && Number.isFinite(e.v)); }

function automationEvents(master, paramNode, evName) {
  // Kiểu cũ (Live 9): <Param><ArrangerAutomation><Events>
  let ev = collectEvents(at(paramNode, 'ArrangerAutomation/Events'), evName);
  // Kiểu mới (Live 10+): <AutomationEnvelopes> trỏ tới AutomationTarget Id
  const id = kid(paramNode, 'AutomationTarget')?.a.Id;
  if (id !== undefined) {
    for (const env of kids(at(master, 'AutomationEnvelopes/Envelopes'), 'AutomationEnvelope'))
      if (val(env, 'EnvelopeTarget/PointeeId') === id) ev = ev.concat(collectEvents(at(env, 'Automation/Events'), evName));
  }
  return ev.sort((a, b) => a.t - b.t);
}

/** Điểm của một <AutomationEnvelope> (chỉ FloatEvent): xem trackLanes về Time/CurveControl. Trả [] nếu không có điểm số. */
function envPoints(env, map, stats) {
  const evs = kids(at(env, 'Automation/Events'), 'FloatEvent').map((e) => ({ t: parseFloat(e.a.Time), v: parseFloat(e.a.Value), curved: e.a.CurveControl1X !== undefined })).filter((e) => Number.isFinite(e.t) && Number.isFinite(e.v));
  if (!evs.length) return [];
  evs.sort((a, b) => a.t - b.t);
  const init = evs.filter((e) => e.t < 0).pop(), body = evs.filter((e) => e.t >= 0);
  if (init && (!body.length || body[0].t > 0)) body.unshift({ t: 0, v: init.v, curved: false });
  const pts = [];
  body.forEach((e, i) => {
    const tick = Math.round(e.t * PPQ), nx = body[i + 1];
    const curved = !!nx?.curved && nx.v !== e.v; if (curved) stats.curved = true;
    const p = { tick, timeSeconds: tickToSec(map, tick), value: e.v, shape: curved ? 2 : 0 };
    if (pts.length && p.tick <= pts[pts.length - 1].tick) pts[pts.length - 1] = p; else pts.push(p);
  });
  return pts;
}

const MACRO = /^MacroControls\.(\d+)$/;
const safeId = (s) => s.replace(/[^\w.:-]/g, '_').slice(0, 64);
/**
 * T-66: lane tổng quát của một MidiTrack, theo mọi <AutomationEnvelope> trỏ (PointeeId) tới một <AutomationTarget> trong track:
 *  - `Mixer/Sends/TrackSendHolder/Send` → kiểu `send`, id `send<n>` (n = Id của TrackSendHolder = thứ tự return, 0 = A), tên "Send A"…; tên return track không đọc (ReturnTrack bị bỏ qua khi phân tích).
 *  - tham số của thiết bị trong `Devices` (kể cả thiết bị lồng trong rack/Branches) → kiểu `plugin`, id `d<thứ tự thiết bị>_<tên tham số>`; `plugin.name` = tên loại thiết bị của Live (Drift, AutoFilter…),
 *    `param.name` = tên phần tử tham số; Macro của rack lấy tên người dùng đặt (`MacroDisplayNames.n`). `range` = `MidiControllerRange` Min/Max của tham số (giá trị envelope nằm trong khoảng này; có vài mẫu vượt rất nhẹ).
 * Envelope Bool/Enum, hoặc tham số ngoài hai nhóm trên (mute `Speaker`…), đếm vào `stats.unread`.
 */
function generalLanes(tr, map, stats, out) {
  const envs = new Map();
  for (const e of kids(at(tr, 'AutomationEnvelopes/Envelopes'), 'AutomationEnvelope')) { const pid = val(e, 'EnvelopeTarget/PointeeId'); if (pid !== undefined) envs.set(pid, e); }
  for (const id of stats.used) envs.delete(id);
  if (!envs.size) return;
  const devs = new Map(); // phần tử thiết bị → thứ tự (DFS, tính cả thiết bị lồng)
  const found = [];
  const walk = (n, path) => {
    if (n.n === 'AutomationTarget' && envs.has(n.a.Id)) found.push({ id: n.a.Id, path: path.slice() });
    path.push(n);
    for (const c of n.c || []) walk(c, path);
    path.pop();
  };
  walk(tr, []);
  const handled = new Set();
  for (const { id, path } of found) {
    const param = path[path.length - 1], env = envs.get(id);
    const names = path.map((n) => n.n);
    const mk = (lane) => { const pts = envPoints(env, map, stats); if (!pts.length) return false; lane.points = pts; return true; };
    const rangeN = at(param, 'MidiControllerRange'), mn = parseFloat(val(rangeN, 'Min')), mx = parseFloat(val(rangeN, 'Max'));
    const range = Number.isFinite(mn) && Number.isFinite(mx) && mn !== mx ? { min: mn, max: mx } : undefined;
    let key, lane;
    const si = names.lastIndexOf('Send');
    const di = names.lastIndexOf('Devices');
    if (si > 0 && names[si - 1] === 'TrackSendHolder' && names.includes('Sends') && si === names.length - 1) {
      const holder = path[si - 1], n = Number.isInteger(+holder.a.Id) ? +holder.a.Id : kids(path[si - 2], 'TrackSendHolder').indexOf(holder);
      key = `send${n}`; lane = { kind: 'send', name: `Send ${String.fromCharCode(65 + (n % 26))}`, param: { index: n }, ...(range ? { range } : {}) };
    } else if (di >= 0 && path[di + 1]) {
      const dev = path[di + 1];
      if (!devs.has(dev)) devs.set(dev, devs.size);
      const ord = devs.get(dev), tag = param.n, m = MACRO.exec(tag);
      const label = val(dev, 'UserName', '') || dev.n;
      const macroName = m ? val(dev, `MacroDisplayNames.${m[1]}`, '') : '';
      key = safeId(`d${ord}_${tag}`);
      lane = { kind: 'plugin', name: `${label} · ${macroName || tag}`, plugin: { name: dev.n }, param: { name: macroName || tag, index: m ? +m[1] : undefined }, ...(range ? { range } : {}) };
      if (lane.param.index === undefined) delete lane.param.index;
    } else continue;
    if (out[key]) continue;
    if (mk(lane)) { out[key] = lane; stats.read++; handled.add(id); }
  }
  for (const id of envs.keys()) if (!handled.has(id)) stats.unread++;
}

/** Automation âm lượng/pan của một track (P-13, SOI-18): Time là beat (nốt đen), Value thô (volume = gain tuyến tính, 1 = 0 dB; pan −1…1).
 *  Sự kiện Time < 0 là giá trị khởi đầu; đoạn kết thúc bằng sự kiện có CurveControl là đường cong, xấp xỉ bằng đường cong mượt (shape 2). */
function trackLanes(tr, map, stats) {
  const out = {};
  for (const [kind, path] of [['volume', 'DeviceChain/Mixer/Volume'], ['pan', 'DeviceChain/Mixer/Pan']]) {
    const param = at(tr, path);
    if (!param) continue;
    const id = kid(param, 'AutomationTarget')?.a.Id;
    const env = id === undefined ? null : kids(at(tr, 'AutomationEnvelopes/Envelopes'), 'AutomationEnvelope').find((e) => val(e, 'EnvelopeTarget/PointeeId') === id);
    const pts = envPoints(env, map, stats);
    if (pts.length) { out[kind] = { kind, points: pts }; stats.read++; stats.used.add(id); }
  }
  generalLanes(tr, map, stats, out);
  return Object.keys(out).length ? out : null;
}

function readTimeline(master, warnings, ctx) {
  const mixer = at(master, 'DeviceChain/Mixer');
  const tempoNode = kid(mixer, 'Tempo');
  const tempos = [], sigs = [];
  let haveTempo = false;
  if (tempoNode) {
    const manual = num(tempoNode, 'Manual', NaN);
    const ev = automationEvents(master, tempoNode, 'FloatEvent');
    const initial = ev.filter((e) => e.t < 0).pop();
    const bps = ev.filter((e) => e.t >= 0);
    const base = initial ? initial.v : Number.isFinite(manual) ? manual : bps.length ? bps[0].v : NaN;
    if (Number.isFinite(base)) {
      haveTempo = true;
      const pts = [{ t: 0, v: base, hold: true }, ...bps];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], nx = pts[i + 1];
        if (!nx) tempos.push({ tick: Math.round(p.t * PPQ), bpm: p.v });
        else if (nx.t === p.t) continue;                       // bậc nhảy: điểm sau thắng
        else if (p.hold || p.v === nx.v) tempos.push({ tick: Math.round(p.t * PPQ), bpm: p.v });
        else tempos.push(...rampToSteps(Math.round(p.t * PPQ), p.v, Math.round(nx.t * PPQ), nx.v));
      }
      if (bps.some((e, i) => i > 0 && e.v !== bps[i - 1].v)) { ctx.tempoAutomation = bps.length; warn(warnings, 'WARN_TEMPO_RAMP', `tempo automation ${bps.length} điểm: nội suy tuyến tính theo beat [VERIFY SOI-06]`); }
    }
  }
  const sigNode = kid(mixer, 'TimeSignature');
  if (sigNode) {
    const manual = num(sigNode, 'Manual', NaN);
    const ev = automationEvents(master, sigNode, 'EnumEvent');
    const initial = ev.filter((e) => e.t < 0).pop();
    const base = initial ? initial.v : manual;
    if (Number.isFinite(base)) { const s = decodeAbletonTimeSig(base); sigs.push({ tick: 0, num: s.num, den: s.den }); }
    for (const e of ev.filter((x) => x.t >= 0)) { const s = decodeAbletonTimeSig(e.v); sigs.push({ tick: Math.round(e.t * PPQ), num: s.num, den: s.den }); }
  } else warn(warnings, 'WARN_TIMESIG_DEFAULT', 'không thấy time signature, mặc định 4/4');
  return { tempos, sigs, haveTempo };
}

function clipNotes(clip, out, counter, maxNotes, warnings, trackName) {
  const cs = num(clip, 'CurrentStart', NaN), ce = num(clip, 'CurrentEnd', NaN);
  const L0 = num(clip, 'Loop/LoopStart', 0), L1 = num(clip, 'Loop/LoopEnd', NaN);
  const SR = num(clip, 'Loop/StartRelative', 0);
  const loopOn = val(clip, 'Loop/LoopOn', 'false') === 'true';
  if (![cs, ce, L1].every(Number.isFinite) || ce <= cs || L1 <= L0) { warn(warnings, 'WARN_CLIP_SKIPPED', `clip trên "${trackName}" có thông số vòng lặp không hợp lệ`); return; }
  const notes = [];
  for (const kt of kids(at(clip, 'Notes/KeyTracks'), 'KeyTrack')) {
    const key = parseInt(val(kt, 'MidiKey', '-1'), 10);
    for (const ne of kids(kid(kt, 'Notes'), 'MidiNoteEvent')) {
      if (ne.a.IsEnabled === 'false') continue;
      notes.push({ key, t: parseFloat(ne.a.Time), d: parseFloat(ne.a.Duration), v: parseFloat(ne.a.Velocity) });
    }
  }
  // Mô hình phát: bắt đầu tại start-marker (= LoopStart + StartRelative); hết LoopEnd thì (nếu bật loop) nhảy về LoopStart, lặp đến CurrentEnd.
  let passBase = cs, passFrom = L0 + SR, guard = 0;
  for (;;) {
    const passLen = L1 - passFrom;
    const passEnd = Math.min(passBase + passLen, ce);
    for (const n of notes) {
      if (n.t < passFrom - EPS || n.t >= L1 - EPS) continue;
      const s = passBase + (n.t - passFrom);
      if (s >= ce - EPS) continue;
      const e = Math.min(s + n.d, passEnd);
      const st = Math.round(s * PPQ);
      out.push({ pitch: n.key, startTick: st, endTick: Math.round(e * PPQ), velocity: n.v });
      if (++counter.n > maxNotes) fail('ERR_AST_TOO_LARGE', `vượt ${maxNotes} nốt khi mở rộng loop`);
    }
    if (!loopOn) break;
    passBase += passLen; passFrom = L0;
    if (passBase >= ce - EPS || ++guard > 1e6) break;
  }
}

export function parseAlsText(text, options = {}) {
  const limits = resolveLimits(options.limits);
  const warnings = [];
  let sessionClips = 0;
  // Đọc cả Devices để lấy automation tham số thiết bị (T-66). Quá giới hạn số phần tử: đọc lại không có Devices, mất automation thiết bị và báo WARN_ALS_DEVICE_AUTOMATION_SKIPPED.
  const parse = (skip) => { sessionClips = 0; return parseXml(text, {
    maxDepth: limits.maxXmlDepth, maxNodes: limits.maxXmlNodes, skip,
    onSkipped(name, s, e) { if (name === 'ClipSlotList') { let p = s; for (;;) { p = text.indexOf('<MidiClip', p); if (p < 0 || p >= e) break; sessionClips++; p += 9; } } },
  }); };
  let root;
  try { root = parse(SKIP_BASE); } catch (e) {
    if (e?.code !== 'ERR_AST_TOO_LARGE') throw e;
    root = parse(SKIP);
    warn(warnings, 'WARN_ALS_DEVICE_AUTOMATION_SKIPPED', 'dự án quá lớn để đọc thiết bị: automation tham số thiết bị bị bỏ qua', { maxNodes: limits.maxXmlNodes });
  }
  if (root.n !== 'Ableton') fail('ERR_AST_INVALID', `gốc XML là <${root.n}>, cần <Ableton>`);
  const live = kid(root, 'LiveSet');
  if (!live) fail('ERR_AST_INVALID', 'thiếu <LiveSet>');
  const sourceVersion = `${root.a.Creator || 'Ableton Live'} (MinorVersion ${root.a.MinorVersion || '?'})`;
  const master = kid(live, 'MasterTrack') || kid(live, 'MainTrack'); // Live 12 đổi tên thành MainTrack [VERIFY]
  const ctx = {};
  let tempoPoints, tempoSource = 'file';
  const ov = normalizeTempoOverride(options.tempoOverride);
  const tl = master ? readTimeline(master, warnings, ctx) : { tempos: [], sigs: [], haveTempo: false };
  if (ov) { tempoPoints = ov; tempoSource = 'user'; }
  else if (tl.haveTempo) tempoPoints = mergeTempoAndSig(tl.tempos, tl.sigs);
  else { tempoPoints = [{ tick: 0, bpm: 120, num: 4, den: 4 }]; tempoSource = 'fallback'; }

  const tracks = [], counter = { n: 0 };
  const tmap = makeTempoMap(tempoPoints), laneStats = { read: 0, curved: false, unread: 0, used: new Set() };
  let arrangementClips = 0;
  for (const tr of kids(kid(live, 'Tracks'), 'MidiTrack')) {
    const name = val(tr, 'Name/EffectiveName', val(tr, 'Name/UserName', 'MIDI Track'));
    const muted = val(tr, 'DeviceChain/Mixer/Speaker/Manual', 'true') === 'false';
    const events = at(tr, 'DeviceChain/MainSequencer/ClipTimeable/ArrangerAutomation/Events');
    const notes = [];
    for (const clip of kids(events, 'MidiClip')) {
      if (val(clip, 'Disabled', 'false') === 'true') continue;
      arrangementClips++;
      clipNotes(clip, notes, counter, limits.maxNotes, warnings, name);
    }
    laneStats.used.clear();
    const automation = trackLanes(tr, tmap, laneStats);
    tracks.push({ name, muted, notes, sourceId: tr.a.Id, ...(automation ? { automation } : {}) });
  }
  if (sessionClips) warn(warnings, 'WARN_SESSION_CLIPS_IGNORED', `${sessionClips} clip MIDI ở Session View bị bỏ qua (chỉ đọc Arrangement)`, { count: sessionClips });

  if (laneStats.unread) warn(warnings, 'WARN_ALS_ENVELOPES_IGNORED', `${laneStats.unread} envelope tự động hoá của MIDI track chưa được đọc (Bool/Enum như mute, hoặc tham số ngoài send/thiết bị)`, { ignored: laneStats.unread, read: laneStats.read });
  if (laneStats.curved) warn(warnings, 'WARN_RPP_ENVELOPE_SHAPE_APPROX', 'đoạn automation cong của Ableton được xấp xỉ bằng đường cong mượt');
  // P-10: Locators (Time tính bằng beat)
  const markers = kids(at(live, 'Locators/Locators'), 'Locator').map((l) => ({ tick: Math.round(num(l, 'Time', NaN) * PPQ), name: val(l, 'Name', '') }));
  let built;
  try {
    built = buildAST({ title: options.title || 'Ableton project', markers, sourceFormat: 'als', sourceVersion, tempoPoints, tempoSource, sourcePPQ: PPQ, tracks, warnings }, { maxNotes: limits.maxNotes, showMuted: options.showMuted });
  } catch (e) {
    if (e.code === 'ERR_NO_NOTES' && sessionClips > 0) fail('ERR_NO_NOTES', `Arrangement không có nốt, nhưng có ${sessionClips} clip MIDI ở Session View (chưa hỗ trợ đọc Session). Hãy kéo clip vào Arrangement trong Live rồi lưu lại.`, { reason: 'sessionClips', sessionClips });
    throw e;
  }
  const { ast } = built;
  return { ast, warnings, info: { arrangementClips, sessionClipsIgnored: sessionClips, tempoAutomationPoints: ctx.tempoAutomation || 0 } };
}

/** Kiểm kê đường dẫn XML của file .als (đã bỏ Devices/AudioTrack...): dùng để đối chiếu [VERIFY] với file thật. */
export async function alsInventory(buffer, options = {}) {
  const limits = resolveLimits(options.limits);
  const u8 = toU8(buffer);
  const xml = sniff(u8) === 'gzip' ? await inflateLimited(u8, 'gzip', limits, '.als') : u8;
  const root = parseXml(decodeUtf8(xml), { maxDepth: limits.maxXmlDepth, maxNodes: limits.maxXmlNodes, skip: SKIP });
  return pathInventory(root, { maxDepth: options.maxDepth ?? 30 });
}
