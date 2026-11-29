// Apple Logic Pro: schema JSON dựng sẵn schemas/logic.schema.json chạy trên engine nhị phân (D-80, T-151, REQ-FMT-09).
// ProjectData tổng hợp do test tự dựng theo đặc tả trong docs/parser/CLOSED-DAW-FORMATS.md §3.1 (không chép byte của tệp mẫu bên thứ ba);
// test trên tệp thật tự bỏ qua khi thiếu (test/fixtures/third-party/logic/).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseProject, detectFormat, probeProject, BUILTIN_SCHEMAS, parseBinaryWithSchema, SUPPORTED } from '@dawviz/parser';
import { test, zip, fx, FIX, assertAstInvariants } from './helpers.mjs';

// ---------- bộ dựng ProjectData tổng hợp ----------
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return b; };
const unit = (w0, w1, w2, w3) => Buffer.concat([u32(w0), u32(w1), u32(w2), u32(w3)]);
const cont = (w0 = 0, w2 = 0, w3 = 0, tag = 0x88) => unit(w0, tag * 0x1000000, w2, w3); // đơn vị nối tiếp: bit 0x80 ở byte thứ 8
const END = unit(0xf1, 0x3fffffff, 0, 0);
const NOLOOP = 0x3fffffff;
const note = ({ at, vel = 100, pitch = 60, len = 240, st = 0x90 }) => Buffer.concat([unit(st, 38400 + at, vel * 0x1000000, pitch | 0x01000000), cont(0x40, 0, len, 0x89)]);
const tempo = (at, bpm) => Buffer.concat([unit(0x60, 38400 + at, 0, 0x7f), cont(Math.round(bpm * 10000), 0, 0, 0x88)]);
const sig = (at, num, exp, initial = false) => Buffer.concat([unit(0x30, initial ? 0 : 38400 + at, exp * 0x1000000, num), cont(0x30, 0xfffff6, 0), cont(0)]);
const marker = (at, id) => Buffer.concat([unit(0x12, 38400 + at, 0, 0), cont(id), cont(0)]);
const place = ({ at, env, seq, loop = NOLOOP, flags = 0x400 }) => Buffer.concat([unit(0x20, 34560 + at, 0, flags), cont(env, 4, loop, 0x89), cont(seq), cont(0), cont(0)]);
const rec = (tag, cls, id, payload) => {
  const h = Buffer.alloc(36); h.write(tag, 0, 'latin1'); h.writeUInt16LE(1, 4); h.writeUInt16LE(cls, 6); h.writeUInt32LE(id * 65536, 8); h.writeUInt32LE(payload.length, 0x1c);
  return Buffer.concat([h, payload]);
};
const seqRec = (cls, id, events) => rec('qSvE', cls, id, Buffer.concat([...events, END]));
const regionRec = (id, name) => { const p = Buffer.alloc(120); p.writeUInt16LE(Buffer.byteLength(name), 16); p.write(name, 18); return rec('qeSM', 23, id, p); };
const envRec = (id, name) => { const p = Buffer.alloc(200); p.writeUInt16LE(Buffer.byteLength(name), 158); p.write(name, 160); return rec('ivnE', 20, id, p); };
const rtf = (s) => '{\\rtf1\\ansi\\cocoartf2761\n{\\fonttbl\\f0\\fswiss Helvetica;}\n\\pard\\f0\\fs24 \\cf2 ' + s + '}';
const textRec = (id, s) => rec('qSxT', 32, id, Buffer.concat([Buffer.alloc(114), Buffer.from(rtf(s)), Buffer.alloc(6)]));
function projectData(recs, { version = [0xcf, 0x09], tail = Buffer.alloc(0) } = {}) {
  const body = Buffer.concat([...recs, tail]);
  const h = Buffer.alloc(24); Buffer.from([0x23, 0x47, 0xc0, 0xab, version[0], version[1], 3, 0, 4, 0, 0, 0, 1, 0, 8, 0]).copy(h); h.writeUInt32LE(body.length, 0x10);
  return Buffer.concat([h, body]);
}
// Dự án mẫu: tempo 120 → 90 tại tick 3840; nhịp 4/4 rồi 5/8 tại 1920; marker; hai track.
//   Lead: vùng R1 (id 28) đặt tại tick 0 và tại 7680 (bí danh: cùng nội dung), vùng "*Automation" (id 24) bị bỏ
//   Bass: vùng R2 (id 36) đặt tại 960
function basic(extra = []) {
  return projectData([
    seqRec(1, 0, [sig(0, 4, 2, true), sig(1920, 5, 3)]),
    seqRec(3, 0, [tempo(0, 120), tempo(3840, 90)]),
    seqRec(22, 4, [marker(3840, 4), marker(960, 8)]),
    textRec(4, 'Verse'), textRec(8, 'Intro'),
    regionRec(28, 'R1'), seqRec(23, 28, [note({ at: 0, vel: 32, pitch: 36, len: 240 }), note({ at: 960, vel: 64, pitch: 60, len: 480 })]),
    regionRec(36, 'R2'), seqRec(23, 36, [note({ at: 0, vel: 90, pitch: 48, len: 120 })]),
    regionRec(24, '*Automation'), seqRec(23, 24, [note({ at: 0, pitch: 99 })]),
    envRec(88, 'Lead'), envRec(92, 'Bass'), envRec(96, 'Unused'),
    seqRec(23, 8, [place({ at: 0, env: 88, seq: 28 }), place({ at: 7680, env: 88, seq: 28 }), place({ at: 960, env: 92, seq: 36 }), place({ at: 0, env: 88, seq: 24 })]),
    ...extra,
  ]);
}

test('Logic: nhận dạng ProjectData không đuôi theo magic; track, nốt đặt vùng, vùng * bị bỏ', async () => {
  const b = basic();
  assert.equal(detectFormat('ProjectData', b).format, 'logic');
  assert.equal(detectFormat('x.bin', b).format, 'logic');
  const r = await parseProject('ProjectData', b);
  assert.equal(r.format, 'logic');
  const { ast } = r;
  assert.equal(ast.meta.sourceFormat, 'logic'); assert.equal(ast.meta.sourceVersion, 'ProjectData 207.9'); assert.equal(ast.meta.sourcePPQ, 960);
  assert.deepEqual(ast.tracks.map((t) => t.name), ['Lead', 'Bass'], 'track "Unused" không có vùng nên không xuất hiện; thứ tự theo đối tượng kênh');
  const tuple = (t) => t.notes.map((n) => [n.pitch, n.startTick, n.durationTick, n.velocity]);
  // vị trí tuyệt đối = đặt vùng − 34560 + tick nốt − 38400 (ở đây: vùng tại 0 và 7680, nốt cách 0 và 960)
  assert.deepEqual(tuple(ast.tracks[0]), [[36, 0, 240, 32], [60, 960, 480, 64], [36, 7680, 240, 32], [60, 8640, 480, 64]]);
  assert.deepEqual(tuple(ast.tracks[1]), [[48, 960, 120, 90]]);
  assert.ok(!ast.tracks.some((t) => t.notes.some((n) => n.pitch === 99)), 'nốt trong vùng *Automation bị bỏ');
  assert.deepEqual(r.warnings, []);
  assertAstInvariants(assert, ast);
});

test('Logic: tempo (BPM×10000) và nhịp được gộp thành điểm; marker lấy tên từ RTF, sắp theo tick', async () => {
  const { ast } = await parseProject('ProjectData', basic());
  assert.equal(ast.meta.tempoSource, 'file');
  assert.deepEqual(ast.tempoMap.map((p) => [p.tick, p.bpm, p.timeSigNumerator, p.timeSigDenominator]), [[0, 120, 4, 4], [1920, 120, 5, 8], [3840, 90, 5, 8]]);
  assert.deepEqual(ast.meta.markers.map((m) => [m.tick, m.name]), [[960, 'Intro'], [3840, 'Verse']]);
  assert.ok(Math.abs(ast.meta.markers[1].timeSeconds - ast.tempoMap[2].timeSeconds) < 1e-9);
});

test('Logic: nhịp mà không có tempo → tempo dự phòng có cảnh báo; có tempo mà không có nhịp → 4/4', async () => {
  const noTempo = projectData([seqRec(1, 0, [sig(0, 3, 2, true)]), regionRec(28, 'R'), seqRec(23, 28, [note({ at: 0 })]), envRec(88, 'A'), seqRec(23, 8, [place({ at: 0, env: 88, seq: 28 })])]);
  const a = await parseProject('ProjectData', noTempo);
  assert.equal(a.ast.meta.tempoSource, 'fallback'); assert.ok(a.warnings.some((w) => w.code === 'WARN_TEMPO_FALLBACK'));
  const noSig = projectData([seqRec(3, 0, [tempo(0, 140.5)]), regionRec(28, 'R'), seqRec(23, 28, [note({ at: 0 })]), envRec(88, 'A'), seqRec(23, 8, [place({ at: 0, env: 88, seq: 28 })])]);
  const b = await parseProject('ProjectData', noSig);
  assert.deepEqual(b.ast.tempoMap.map((p) => [p.tick, p.bpm, p.timeSigNumerator, p.timeSigDenominator]), [[0, 140.5, 4, 4]]);
  assert.deepEqual((await parseProject('ProjectData', noSig, { tempoOverride: 100 })).ast.tempoMap[0].bpm, 100);
});

test('Logic: ZIP chứa gói .logicx — chọn Alternatives/*/ProjectData, bỏ bản sao lưu; nhiều bản thay thế thì cảnh báo và lấy tên nhỏ nhất', async () => {
  const one = basic(), other = projectData([seqRec(3, 0, [tempo(0, 77)]), regionRec(28, 'R'), seqRec(23, 28, [note({ at: 0, pitch: 70 })]), envRec(88, 'Other'), seqRec(23, 8, [place({ at: 0, env: 88, seq: 28 })])]);
  const z = zip({
    'Song.logicx/Resources/ProjectInformation.plist': 'bplist00',
    'Song.logicx/Alternatives/001/ProjectData': other,
    'Song.logicx/Alternatives/000/ProjectData': one,
    'Song.logicx/Alternatives/000/Project File Backups/01/ProjectData': other,
    'Song.logicx/Alternatives/000/Undo Data.nosync/ProjectData': other,
    '__MACOSX/Song.logicx/Alternatives/000/._ProjectData': 'xx',
  });
  for (const name of ['Song.logicx', 'Song.zip', 'Song']) {
    const r = await parseProject(name, z);
    assert.equal(r.format, 'logic', name);
    assert.deepEqual(r.ast.tracks.map((t) => t.name), ['Lead', 'Bass'], 'bản 000 (tên nhỏ nhất), không phải bản đầu của danh mục ZIP');
    assert.deepEqual(r.warnings.map((w) => w.code), ['WARN_LOGIC_ALTERNATIVES']);
  }
  const single = zip({ 'Alternatives/004/ProjectData': one, 'Alternatives/004/Project File Backups/02/ProjectData': other }); // nén từ bên trong gói
  const r = await parseProject('x.zip', single);
  assert.equal(r.format, 'logic'); assert.deepEqual(r.warnings, []);
  // ZIP không có ProjectData hợp lệ (chỉ bản sao lưu) → không nhận dạng
  assert.throws(() => detectFormat('x.zip', zip({ 'Alternatives/000/Project File Backups/01/ProjectData': one })), { code: 'ERR_UNSUPPORTED_FORMAT' });
  assert.deepEqual(probeProject('ProjectData', one).format, 'logic');
  assert.ok(SUPPORTED.some((s) => s.format === 'logic'));
  // .dawproject/.alp/.flp dạng ZIP không bị schema Logic nuốt
  assert.equal(detectFormat('a.dawproject', zip({ 'project.xml': '<Project/>' })).format, 'dawproject');
});

test('Logic: cảnh báo cho điều chưa đọc — vùng lặp, sự kiện lạ, mã phiên bản lạ, nốt trước ô nhịp 1', async () => {
  const mk = (placement, notes, opts) => projectData([seqRec(3, 0, [tempo(0, 120)]), regionRec(28, 'R'), seqRec(23, 28, notes), envRec(88, 'A'), seqRec(23, 8, [placement])], opts);
  const ok = [note({ at: 0 })];
  const codes = async (b) => (await parseProject('ProjectData', b)).warnings.map((w) => w.code);
  assert.deepEqual(await codes(mk(place({ at: 0, env: 88, seq: 28 }), ok)), []);
  assert.deepEqual(await codes(mk(place({ at: 0, env: 88, seq: 28, loop: 7680 }), ok)), ['WARN_LOGIC_REGION_LOOP']);
  assert.deepEqual(await codes(mk(place({ at: 0, env: 88, seq: 28, flags: 0x600 }), ok)), ['WARN_LOGIC_REGION_LOOP']);
  assert.deepEqual(await codes(mk(place({ at: 0, env: 88, seq: 28 }), [...ok, unit(0xf0, 38400, 0, 0)])), ['WARN_LOGIC_EVENT_UNKNOWN']);
  assert.deepEqual(await codes(mk(place({ at: 0, env: 88, seq: 28 }), [...ok, unit(0xb0, 38400, 0x7f000000, 1)])), [], 'CC là sự kiện đã biết, chỉ không đọc');
  assert.deepEqual(await codes(mk(place({ at: 0, env: 88, seq: 28 }), ok, { version: [0x12, 0x34] })), ['WARN_LOGIC_VERSION_UNKNOWN']);
  assert.deepEqual(await codes(mk(place({ at: 0, env: 88, seq: 28 }), ok, { version: [0xd0, 0x09] })), []);
  // vùng đặt trước ô nhịp 1: nốt có vị trí âm bị bỏ có cảnh báo, nốt còn lại giữ
  const early = mk(place({ at: -480, env: 88, seq: 28 }), [note({ at: 0 }), note({ at: 960, pitch: 62 })]);
  const r = await parseProject('ProjectData', early);
  assert.deepEqual(r.ast.tracks[0].notes.map((n) => [n.pitch, n.startTick]), [[62, 480]]);
  assert.deepEqual(r.warnings.map((w) => w.code), ['WARN_LOGIC_NOTES_BEFORE_START']);
});

test('Logic: nốt không hợp lệ (vận tốc 0, độ dài 0, cao độ > 127) và sự kiện nhiều đơn vị đọc đúng bước nhảy', async () => {
  const wide = Buffer.concat([note({ at: 480, pitch: 65, len: 100 }), cont(1), cont(2, 0, 0, 0x8a), cont(3, 0, 0, 0xa3)]); // nốt mở rộng: thêm đơn vị nối tiếp
  const b = projectData([seqRec(3, 0, [tempo(0, 120)]), regionRec(28, 'R'),
    seqRec(23, 28, [note({ at: 0, vel: 0 }), note({ at: 0, len: 0 }), note({ at: 0, pitch: 200 }), wide, note({ at: 960, pitch: 67 })]),
    envRec(88, 'A'), seqRec(23, 8, [place({ at: 0, env: 88, seq: 28 })])]);
  const r = await parseProject('ProjectData', b);
  assert.deepEqual(r.ast.tracks[0].notes.map((n) => [n.pitch, n.startTick]), [[65, 480], [67, 960]]);
  assert.ok(r.warnings.some((w) => w.code === 'WARN_LOGIC_EVENT_UNKNOWN'), 'ba nốt không hợp lệ được báo là bỏ qua');
});

test('Logic: không có nốt → ERR_NO_NOTES; tệp hỏng, cụt, khai cỡ khống → lỗi có mã, không treo', async () => {
  await assert.rejects(parseProject('ProjectData', projectData([seqRec(3, 0, [tempo(0, 120)])])), { code: 'ERR_NO_NOTES' });
  await assert.rejects(parseProject('ProjectData', projectData([])), { code: 'ERR_NO_NOTES' });
  const good = basic();
  for (const cut of [10, 24, 30, 60, good.length - 7, good.length - 40]) await assert.rejects(parseProject('ProjectData', good.subarray(0, cut)), (e) => /^ERR_/.test(e.code), 'cắt tại ' + cut);
  const lie = Buffer.from(good); lie.writeUInt32LE(0x7fffffff, 24 + 0x1c); // bản ghi đầu khai cỡ khổng lồ
  await assert.rejects(parseProject('ProjectData', lie), { code: 'ERR_AST_INVALID' });
  await assert.rejects(parseProject('ProjectData', Buffer.concat([good, Buffer.from([1, 2, 3])])), (e) => /^ERR_/.test(e.code), 'rác ở cuối');
  await assert.rejects(parseProject('ProjectData', Buffer.from('MThd....')), { code: 'ERR_UNSUPPORTED_FORMAT' });
  // chuỗi đơn vị nối tiếp không dứt (mọi đơn vị có bit 0x80): dừng ở cuối bản ghi, không treo, không đọc lố
  const endless = projectData([seqRec(3, 0, [tempo(0, 120)]), rec('qSvE', 23, 28, Buffer.concat([unit(0x90, 38400, 0, 0), ...Array.from({ length: 20000 }, () => cont(1))])), regionRec(28, 'R'), envRec(88, 'A')]);
  await assert.rejects(parseProject('ProjectData', endless), { code: 'ERR_NO_NOTES' });
  // tên đối tượng khai dài hơn bản ghi, bản ghi quá ngắn: không lỗi, chỉ không có tên (track lấy tên dự phòng)
  const short = projectData([seqRec(3, 0, [tempo(0, 120)]), rec('qeSM', 23, 28, Buffer.alloc(5)), rec('ivnE', 20, 88, Buffer.alloc(300, 0xff)), rec('qSxT', 32, 4, Buffer.alloc(0)),
    seqRec(23, 28, [note({ at: 0 })]), seqRec(23, 8, [place({ at: 0, env: 88, seq: 28 })])]);
  const sr = await parseProject('ProjectData', short);
  assert.deepEqual(sr.ast.tracks.map((t) => t.name), ['Track 1'], 'tên hỏng → tên dự phòng của AST');
});

test('Logic: nhiều tempo/nhịp (1000 điểm mỗi loại) đọc nhanh và đúng', async () => {
  const tempos = Array.from({ length: 1000 }, (_, i) => tempo(i * 960, 100 + (i % 50)));
  const sigs = [sig(0, 4, 2, true), ...Array.from({ length: 999 }, (_, i) => sig((i + 1) * 3840, 3 + (i % 5), 2))];
  const b = projectData([seqRec(1, 0, sigs), seqRec(3, 0, tempos), regionRec(28, 'R'), seqRec(23, 28, [note({ at: 0 })]), envRec(88, 'A'), seqRec(23, 8, [place({ at: 0, env: 88, seq: 28 })])]);
  const t0 = Date.now();
  const { ast } = await parseProject('ProjectData', b);
  assert.ok(Date.now() - t0 < 5000);
  assert.ok(ast.tempoMap.length >= 1000 && ast.tempoMap.length <= 2000);
  assert.equal(ast.tempoMap.find((p) => p.tick === 3840).timeSigNumerator, 3);
  assert.equal(ast.tempoMap.find((p) => p.tick === 3840).bpm, 104);
});

test('Logic: module dựng sẵn khớp schemas/logic.schema.json; schema người dùng nạp thắng schema dựng sẵn', async () => {
  const json = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '..', 'schemas', 'logic.schema.json'), 'utf8'));
  assert.deepEqual(BUILTIN_SCHEMAS.find((s) => s.id === 'logic'), json, 'chạy: node scripts/gen-builtin-schemas.mjs');
  const mine = { ...json, id: 'mine', ast: { ...json.ast, sourceFormat: 'mine' } };
  const r = await parseProject('ProjectData', basic(), { schemas: [mine] });
  assert.equal(r.format, 'binary'); assert.equal(r.ast.meta.sourceFormat, 'mine');
});

// ---------- tệp thật (MIT, không commit): chép vào test/fixtures/third-party/logic/ ----------
const real = ['logic-F1_tempo.ProjectData', 'logic-F10_sigs.ProjectData', 'logic-F11_markers.ProjectData', 'logic-F4b_midinotes.ProjectData', 'logic-F22_multimidi.ProjectData', 'logic-Simple.ProjectData'];
const skipReal = (n) => fx(n).length === 0 && 'thiếu tệp mẫu bên thứ ba (test/fixtures/third-party/)';
// F1/F10/F11/F22/Simple không có nốt: thêm một track giả để xem tempo, nhịp, marker mà không bị ERR_NO_NOTES
const withDummyTrack = (s) => ({ ...s, ast: { ...s.ast, tracks: { each: 'recs', as: 'r', filter: "r.tag == 'ivnE' && r.id == 88", name: "r.body.name || ''", notes: { each: 'range(1)', as: 'k', pitch: '60', startTick: '0', durationTick: '1' } } } });
const logicSchema = () => BUILTIN_SCHEMAS.find((s) => s.id === 'logic');

test('Logic thật: F4b_midinotes — 3 nốt biết trước đúng tuyệt đối, 1 track "Inst 1", không cảnh báo', { skip: skipReal(real[3]) }, async () => {
  const r = await parseProject('ProjectData', fx(real[3]));
  assert.equal(r.format, 'logic'); assert.deepEqual(r.warnings, []);
  assert.deepEqual(r.ast.tracks.map((t) => t.name), ['Inst 1']);
  assert.deepEqual(r.ast.tracks[0].notes.map((n) => [n.pitch, n.startTick, n.durationTick, n.velocity]), [[36, 0, 240, 32], [60, 960, 480, 64], [84, 1920, 960, 100]]);
  assert.equal(r.ast.tempoMap[0].bpm, 120);
  // cùng tệp trong gói ZIP
  const z = await parseProject('F4b.logicx', zip({ 'F4b.logicx/Alternatives/004/ProjectData': fx(real[3]), 'F4b.logicx/Alternatives/004/Project File Backups/01/ProjectData': fx(real[3]).subarray(0, 100) }));
  assert.deepEqual(z.ast.tracks[0].notes, r.ast.tracks[0].notes);
});
test('Logic thật: F1_tempo 137,5 BPM; F10_sigs đổi nhịp 4/4 → 5/8@3840 → 9/16@8640 → 11/2@12960', { skip: skipReal(real[0]) || skipReal(real[1]) }, async () => {
  const run = async (n) => (await parseBinaryWithSchema(fx(n), withDummyTrack(logicSchema()), {})).ast;
  assert.deepEqual((await run(real[0])).tempoMap.map((p) => p.bpm), [137.5]);
  assert.deepEqual((await run(real[1])).tempoMap.map((p) => [p.tick, p.timeSigNumerator, p.timeSigDenominator]), [[0, 4, 4], [3840, 5, 8], [8640, 9, 16], [12960, 11, 2]]);
});
test('Logic thật: F11_markers có 3 marker đúng tick và tên', { skip: skipReal(real[2]) }, async () => {
  const a = (await parseBinaryWithSchema(fx(real[2]), withDummyTrack(logicSchema()), {})).ast;
  assert.deepEqual(a.meta.markers.map((m) => [m.tick, m.name]), [[3840, 'MARKERONE'], [11520, 'MARKERTWO'], [19200, 'MARKERTHREE']]);
});
test('Logic thật: F22_multimidi có 4 track Inst 1…4 (vùng không có nốt) và Simple không có nốt → ERR_NO_NOTES', { skip: skipReal(real[4]) || skipReal(real[5]) }, async () => {
  assert.deepEqual((await parseBinaryWithSchema(fx(real[4]), { ...logicSchema(), ast: { ...logicSchema().ast, tracks: { ...logicSchema().ast.tracks, notes: { each: 'range(1)', as: 'k', pitch: '60', startTick: '0', durationTick: '1' } } } }, {})).ast.tracks.map((t) => t.name), ['Inst 1', 'Inst 2', 'Inst 3', 'Inst 4']);
  await assert.rejects(parseProject('ProjectData', fx(real[4])), { code: 'ERR_NO_NOTES' });
  await assert.rejects(parseProject('ProjectData', fx(real[5])), { code: 'ERR_NO_NOTES' });
});
void FIX;
