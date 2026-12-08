// T-53: widget Audio Spectrum: mức theo thời gian, hình học LINE (xoay mọi góc) và CIRCLE, làm mượt, sanitize, vẽ có xoay.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMono, layoutFrame, sanitizeScene, SCENE_SCHEMA_VERSION, renderFrame, DEFAULT_SPECTRUM, spectrumLevels, spectrumPrims, poolBands, smoothedBands,
  styledPrims, noteColumnLevels, noteLevel, type TrackIndex, type RectPrim, type SceneDocument, type SpectrumProps } from '../src/index.ts';
import { synthAst, derivedOf, recCtx } from './helpers.ts';

const SR = 48000;
// 0–1 s: sin 200 Hz; 1–2 s: sin 4 kHz; 2–3 s: im lặng.
const sig = Float32Array.from({ length: SR * 3 }, (_, i) => (i < SR ? 0.5 * Math.sin(2 * Math.PI * 200 * i / SR) : i < 2 * SR ? 0.5 * Math.sin(2 * Math.PI * 4000 * i / SR) : 0));
const features = analyzeMono(sig, SR);
const audio = { features, offsetSec: 0 };
const P = (o: Partial<SpectrumProps> = {}): SpectrumProps => ({ ...DEFAULT_SPECTRUM, bars: 32, attackMs: 0, releaseMs: 0, ...o });
const peakBar = (l: ArrayLike<number>) => { let k = 0; for (let i = 1; i < l.length; i++) if (l[i] > l[k]) k = i; return k; };

test('mức theo thời gian: 200 Hz ở cột thấp, 4 kHz ở cột cao, im lặng thì 0; không có âm thanh thì 0', () => {
  const a = spectrumLevels(P(), audio, 0.5), b = spectrumLevels(P(), audio, 1.5), c = spectrumLevels(P(), audio, 2.5);
  assert.ok(peakBar(a) < peakBar(b)); assert.ok(a[peakBar(a)] > 0.6 && b[peakBar(b)] > 0.6);
  assert.ok(c.every((v) => v === 0)); assert.ok(spectrumLevels(P(), undefined, 0.5).every((v) => v === 0));
  assert.ok(spectrumLevels(P(), audio, -1).every((v) => v === 0), 't âm → 0');
});

test('offset âm thanh dời mốc đọc: offset +1 s thì 200 Hz xuất hiện ở t = 1,5', () => {
  const l = spectrumLevels(P(), { features, offsetSec: 1 }, 1.5);
  assert.ok(Math.abs(peakBar(l) - peakBar(spectrumLevels(P(), audio, 0.5))) <= 0);
});

test('làm mượt: release dài thì mức sau khi tắt giảm dần; attack/release 0 thì bám tức thì', () => {
  const fast = spectrumLevels(P({ releaseMs: 0 }), audio, 2.1), slow = spectrumLevels(P({ releaseMs: 800 }), audio, 2.1);
  const k = peakBar(spectrumLevels(P(), audio, 1.5));
  assert.ok(slow[k] > fast[k] + 0.1, `${slow[k]} vs ${fast[k]}`);
  const t0 = smoothedBands(features, 0, 50, 200); assert.equal(t0.length, features.bands); assert.ok(smoothedBands(features, -1, 1, 1).every((v) => v === 0));
});

test('poolBands: gộp lấy lớn nhất, khoảng hẹp thì nội suy, cắt dải tần', () => {
  const bands = Float64Array.from({ length: 128 }, (_, i) => (i === 64 ? 200 : 0));
  const full = poolBands(bands, features, 16, features.minHz, features.maxHz); assert.equal(Math.max(...full), 200); assert.equal(peakBar(full), 8);
  const narrow = poolBands(bands, features, 256, features.minHz, features.maxHz); assert.equal(narrow.length, 256); assert.ok(narrow.every(Number.isFinite));
  const hiOnly = poolBands(bands, features, 8, 8000, 16000); assert.equal(Math.max(...hiOnly), 0);
});

const W = 800, H = 400;
test('LINE góc 0: cột đều nhau trên một đường ngang, mọc lên, cả hình nằm quanh tâm khung, không xoay', () => {
  const lv = new Float64Array(32).fill(1);
  const r = spectrumPrims(P({ shape: 'LINE', length: 640, thickness: 100, barWidth: 0.5 }), W, H, lv) as RectPrim[];
  assert.equal(r.length, 32); assert.ok(r.every((x) => x.rotation === undefined && x.h === 100 && Math.abs(x.w - 10) < 1e-9));
  assert.ok(Math.abs((r[0].x + r[0].w / 2) - (W / 2 - 320 + 10)) < 1e-9); assert.ok(Math.abs(r[1].x - r[0].x - 20) < 1e-9);
  assert.ok(Math.abs(r[0].y - (H / 2 - 50)) < 1e-9, 'khối cao 100 nằm giữa khung');
  const quiet = spectrumPrims(P({ minLen: 4 }), W, H, new Float64Array(32)) as RectPrim[]; assert.ok(quiet.every((x) => x.h === 4));
});

test('LINE xoay mọi góc: góc 90° đặt đường theo chiều dọc, cột mang đúng góc xoay; 360° ≡ 0°', () => {
  const lv = new Float64Array(32).fill(0.5);
  const v = spectrumPrims(P({ angle: 90, length: 320 }), W, H, lv) as RectPrim[];
  assert.ok(v.every((x) => x.rotation === 90));
  const cx = v.map((x) => x.x + x.w / 2), cy = v.map((x) => x.y + x.h / 2);
  assert.ok(Math.max(...cx) - Math.min(...cx) < 1e-6 + 100, 'cột thẳng hàng dọc (lệch ngang chỉ do chiều cao cột)');
  assert.ok(cy[31] - cy[0] > 290 && cy[31] > cy[0], 'tần số tăng dần từ trên xuống dưới');
  const a = spectrumPrims(P({ angle: 0 }), W, H, lv), b = spectrumPrims(P({ angle: 0 }), W, H, lv); assert.deepEqual(a, b);
  const rot45 = spectrumPrims(P({ angle: 45 }), W, H, lv) as RectPrim[]; assert.ok(rot45.every((x) => x.rotation === 45));
});

test('LINE: mirror mọc hai phía quanh đường, reverse đảo chiều tần số, GRADIENT đổi màu theo tần số', () => {
  const lv = Float64Array.from({ length: 32 }, (_, i) => (i === 0 ? 1 : 0.2));
  const m = spectrumPrims(P({ mirror: true, thickness: 100 }), W, H, lv) as RectPrim[];
  assert.ok(Math.abs(m[0].y + m[0].h / 2 - H / 2) < 1e-9, 'tâm cột trùng đường nền');
  const r = spectrumPrims(P({ reverse: true, thickness: 100 }), W, H, lv) as RectPrim[]; assert.ok(r[31].h > r[0].h);
  const g = spectrumPrims(P({ colorMode: 'GRADIENT', color: '#000000', colorB: '#ffffff' }), W, H, lv) as RectPrim[];
  assert.equal(g[0].fill, '#000000'); assert.equal(g[31].fill, '#ffffff'); assert.notEqual(g[10].fill, g[20].fill);
});

test('CIRCLE: cột toả quanh tâm, cột đầu ở đỉnh (startAngle 0), góc xoay tăng theo chiều kim đồng hồ, bán kính trong giữ nguyên', () => {
  const lv = new Float64Array(32).fill(1);
  const c = spectrumPrims(P({ shape: 'CIRCLE', radius: 100, thickness: 50 }), W, H, lv) as RectPrim[];
  assert.equal(c.length, 32);
  c.forEach((x, j) => {
    const phi = (j + 0.5) / 32 * 360; assert.ok(Math.abs((x.rotation ?? 0) - phi) < 1e-9);
    const mx = x.x + x.w / 2 - W / 2, my = x.y + x.h / 2 - H / 2; assert.ok(Math.abs(Math.hypot(mx, my) - 125) < 1e-6, 'tâm cột cách tâm 100 + 25');
  });
  assert.ok(c[0].y + c[0].h / 2 < H / 2 && Math.abs(c[0].x + c[0].w / 2 - W / 2) < 30, 'cột đầu gần đỉnh');
  const s = spectrumPrims(P({ shape: 'CIRCLE', startAngle: 90 }), W, H, lv) as RectPrim[]; assert.ok(Math.abs((s[0].rotation ?? 0) - (90 + 360 / 64)) < 1e-9);
});

test('CIRCLE mirror: hai nửa vòng đối xứng nhau theo trục dọc', () => {
  const lv = Float64Array.from({ length: 32 }, (_, i) => i / 31);
  const c = spectrumPrims(P({ shape: 'CIRCLE', mirror: true, thickness: 100 }), W, H, lv) as RectPrim[];
  for (let j = 0; j < 16; j++) assert.ok(Math.abs(c[j].h - c[31 - j].h) < 1e-9, `cột ${j}`);
});

test('sanitizeScene: mặc định, kẹp số, minHz ≥ maxHz và ceilDb ≤ floorDb quay về mặc định kèm cảnh báo; góc chuẩn hoá', () => {
  const mk = (properties: object) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 's', type: 'AUDIO_SPECTRUM', layout: {}, properties }] });
  const ok = mk({}); assert.deepEqual(ok.warnings, []); assert.deepEqual(ok.scene.widgets[0].properties, DEFAULT_SPECTRUM);
  const bad = mk({ bars: 9999, shape: 'HELIX', minHz: 9000, maxHz: 100, floorDb: -20, ceilDb: -30, angle: 540, color: 'red' });
  const p = bad.scene.widgets[0].properties as SpectrumProps;
  assert.equal(p.bars, 256); // REQ-WIDGET-07: 8–256 cột assert.equal(p.shape, 'LINE'); assert.equal(p.minHz, DEFAULT_SPECTRUM.minHz); assert.equal(p.ceilDb, DEFAULT_SPECTRUM.ceilDb); assert.equal(p.color, DEFAULT_SPECTRUM.color);
  assert.ok(p.angle > -180 && p.angle <= 180); assert.ok(bad.warnings.length >= 4);
});

const sceneOf = (props: object): SceneDocument => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 's', type: 'AUDIO_SPECTRUM', layout: { x: 0, y: 0, width: 800, height: 400 }, properties: props }] }).scene;

test('layoutFrame: có âm thanh thì cột cao theo mức; chưa có âm thanh thì cột thấp nhất; tất định', () => {
  const ast = synthAst({ duration: 3 }), sc = sceneOf({ bars: 32, attackMs: 0, releaseMs: 0 });
  const withAudio = layoutFrame(sc, derivedOf(ast, { audio }), ast, 0.5)[0].prims as RectPrim[];
  const none = layoutFrame(sc, derivedOf(ast), ast, 0.5)[0].prims as RectPrim[];
  assert.ok(Math.max(...withAudio.map((x) => x.h)) > Math.max(...none.map((x) => x.h)) + 50); assert.ok(none.every((x) => x.h === DEFAULT_SPECTRUM.minLen));
  assert.deepEqual(layoutFrame(sc, derivedOf(ast, { audio }), ast, 0.5)[0].prims, withAudio);
});

test('vẽ: cột xoay dùng translate/rotate quanh tâm rồi save/restore, cột không xoay thì fillRect thẳng', () => {
  const ast = synthAst({ duration: 3 }), d = derivedOf(ast, { audio });
  const a = recCtx(); renderFrame(sceneOf({ bars: 8, angle: 0 }), d, ast, 0.5, { ctx: a.ctx, width: 800, height: 400 }, 1);
  assert.ok(!a.log.some((l) => l.startsWith('rotate(')));
  const b = recCtx(); renderFrame(sceneOf({ bars: 8, angle: 30 }), d, ast, 0.5, { ctx: b.ctx, width: 800, height: 400 }, 1);
  assert.equal(b.log.filter((l) => l.startsWith('rotate(')).length, 8); assert.ok(b.log.some((l) => /^rotate\(0\.5236\)/.test(l)));
  assert.equal(b.log.filter((l) => l === 'save()').length, b.log.filter((l) => l === 'restore()').length);
});

test('T-53 kiểu khác: vùng/đường/chấm theo phổ; dao động ký từ bảng dạng sóng; sóng âm cả bài có phần đã phát; đồng hồ đỉnh/RMS; tất định', async () => {
  const { styledPrims, scopeSamples, waveformColumns, meterLevels, peakCaps, scaleEdge, SPECTRUM_STYLES } = await import('../src/index.ts');
  // bảng dạng sóng: có, ~4 kHz, chia khối không đổi kết quả
  assert.ok(features.scope && features.scope.length > 11000 && Math.abs(features.scopeRate! - 4000) < 1);
  const sc = scopeSamples(P({ scopeMs: 10 }), audio, 0.5);
  assert.equal(sc.length, 40); assert.ok(Math.max(...sc) > 0.3 && Math.min(...sc) < -0.3); // sin 200 Hz biên độ 0,5
  assert.ok(scopeSamples(P(), audio, 2.5).every((v) => v === 0)); // im lặng
  const cols = waveformColumns(features, 30);
  assert.ok(cols[5] > 0.3 && cols[25] === 0); assert.equal(waveformColumns(features, 30), cols); // đệm
  const m = meterLevels(P({ floorDb: -60, ceilDb: 0 }), audio, 0.5);
  assert.ok(m.peak > m.rms && m.rms > 0 && m.hold >= m.peak);
  assert.ok(meterLevels(P({ floorDb: -60, ceilDb: 0 }), audio, 2.8).hold > 0); // giữ đỉnh ~1,5 s sau khi tắt
  assert.ok(peakCaps(P({ peakCap: true }), audio, 2.2).some((v) => v > 0)); // chấm đỉnh còn rơi sau khi im
  // thang tần số
  assert.equal(scaleEdge('LINEAR', 100, 1100, 1, 2), 600); assert.ok(Math.abs(scaleEdge('LOG', 100, 10000, 1, 2) - 1000) < 1e-9);
  const melMid = scaleEdge('MEL', 100, 10000, 1, 2); assert.ok(melMid > 1000 && melMid < 5050);
  for (const style of SPECTRUM_STYLES) for (const shape of ['LINE', 'CIRCLE'] as const) for (const mirror of [false, true]) {
    const p = P({ style, shape, mirror, peakCap: true }), a = styledPrims(p, 800, 300, audio, 0.6), b = styledPrims(p, 800, 300, audio, 0.6);
    assert.deepEqual(a, b, `${style}/${shape}`);
    assert.ok(a.length > 0, `${style}/${shape}/${mirror} không vẽ gì`);
    for (const q of a) if (q.kind === 'rect') for (const v of [q.x, q.y, q.w, q.h]) assert.ok(Number.isFinite(v), `${style}/${shape}`);
    else if (q.kind === 'path') assert.ok(q.item.d!.every(Number.isFinite), `${style}/${shape}`);
    // không có âm thanh: không ném
    styledPrims(p, 800, 300, undefined, 0.6);
  }
  // sóng âm cả bài: phần đã phát đổi màu theo t
  const wf = (t: number) => styledPrims(P({ style: 'WAVEFORM', playedColor: '#ff0000' }), 800, 300, audio, t).filter((q) => q.kind === 'rect' && q.fill === '#ff0000').length;
  assert.ok(wf(0.3) < wf(2.5));
});

test('T-130 đỉnh phổ: mặc định đúng như trước; giữ peakHold giây rồi mới rơi; gia tốc làm rơi nhanh dần; tua tới/lui cùng kết quả', async () => {
  const { peakCaps, peakDrop, frameAt, u8ToDb } = await import('../src/index.ts');
  // bản sao thuật toán trước T-130 (rơi đều capFall, cửa sổ 1,5 s): mặc định phải ra đúng từng số
  const legacy = (p: SpectrumProps, t: number) => {
    const out = new Float64Array(p.bars), ft = features, f = frameAt(ft, t);
    if (f < 0) return out;
    const K = Math.min(f, Math.round(1.5 / ft.hop)), lo = p.floorDb, hi = Math.max(p.ceilDb, lo + 1), row = new Float64Array(ft.bands);
    for (let k = 0; k <= K; k++) {
      for (let b = 0; b < ft.bands; b++) row[b] = ft.spectrum[(f - k) * ft.bands + b];
      const pooled = poolBands(row, ft, p.bars, p.minHz, p.maxHz, p.scale), drop = p.capFall * k * ft.hop;
      for (let j = 0; j < p.bars; j++) { const v = (pooled[j] <= 0 ? 0 : Math.min(1, Math.max(0, (u8ToDb(pooled[j]) - lo) / (hi - lo)))) - drop; if (v > out[j]) out[j] = v; }
    }
    return out;
  };
  for (const capFall of [0.1, 0.6, 3]) for (const t of [0, 0.3, 1.2, 1.99, 2.05, 2.4, 2.9]) assert.deepEqual(peakCaps(P({ peakCap: true, capFall }), audio, t), legacy(P({ capFall }), t), `capFall ${capFall} t ${t}`);
  // quãng rơi: đứng yên peakHold giây, rồi đều (gia tốc 0) hoặc nhanh dần
  assert.equal(peakDrop({ capFall: 0.6, peakHold: 0.5, peakGravity: 0 }, 0.5), 0);
  assert.ok(Math.abs(peakDrop({ capFall: 0.6, peakHold: 0.5, peakGravity: 0 }, 0.8) - 0.18) < 1e-12);
  assert.ok(Math.abs(peakDrop({ capFall: 0.6, peakHold: 0, peakGravity: 2 }, 0.5) - (0.3 + 0.25)) < 1e-12);
  // tín hiệu 4 kHz tắt ở 2 s: cột cao nhất của đoạn đó
  const k = peakBar(spectrumLevels(P(), audio, 1.5)), L = peakCaps(P({ peakCap: true }), audio, 1.99)[k];
  assert.ok(L > 0.6);
  const held = (t: number) => peakCaps(P({ peakCap: true, peakHold: 0.5 }), audio, t)[k];
  assert.ok(Math.abs(held(2.2) - L) < 0.03 && Math.abs(held(2.45) - L) < 0.03, `giữ: ${held(2.2)} ${held(2.45)} vs ${L}`);
  assert.ok(peakCaps(P({ peakCap: true }), audio, 2.45)[k] < L - 0.2, 'không giữ thì đã rơi');
  assert.ok(Math.abs(held(2.8) - (L - 0.6 * 0.3)) < 0.03, `sau khi giữ rơi đều: ${held(2.8)}`);
  // gia tốc: rơi nhanh dần (mỗi 0,1 s rơi nhiều hơn 0,1 s trước), và thấp hơn rơi đều
  const g = (t: number) => peakCaps(P({ peakCap: true, peakGravity: 4 }), audio, t)[k];
  const d1 = g(2.1) - g(2.2), d2 = g(2.2) - g(2.3);
  assert.ok(d1 > 0 && d2 > d1 + 0.02, `${d1} ${d2}`);
  assert.ok(g(2.3) < peakCaps(P({ peakCap: true }), audio, 2.3)[k] - 0.1);
  // tua tới, tua lui, nhảy cóc: cùng giá trị tại cùng t (không giữ trạng thái giữa các khung)
  const p = P({ peakCap: true, peakHold: 0.3, peakGravity: 3 }), ts = [0.2, 0.9, 1.4, 1.98, 2.1, 2.35, 2.7];
  const fwd = ts.map((t) => peakCaps(p, audio, t)), back = [...ts].reverse().map((t) => peakCaps(p, audio, t)).reverse();
  const jump = [3, 0, 5, 1, 6, 2, 4].map((i) => [i, peakCaps(p, audio, ts[i])] as const);
  assert.deepEqual(back, fwd); for (const [i, v] of jump) assert.deepEqual(v, fwd[i]);
});

test('T-130 vẽ đỉnh: Vạch như trước, Chấm là chấm tròn lơ lửng; màu đỉnh; kiểu Chấm cũng có đỉnh; cả hình Thẳng và Tròn', async () => {
  const { styledPrims, spectrumPrims: sp } = await import('../src/index.ts');
  const N = 32, t = 2.2, caps = (o: Partial<SpectrumProps>) => (styledPrims(P({ peakCap: true, ...o }), 800, 300, audio, t) as RectPrim[]).slice(N);
  for (const shape of ['LINE', 'CIRCLE'] as const) {
    const base = sp(P({ shape }), 800, 300, spectrumLevels(P({ shape }), audio, t));
    const all = styledPrims(P({ peakCap: true, shape }), 800, 300, audio, t) as RectPrim[];
    assert.deepEqual(all.slice(0, N), base, 'cột không đổi');
    const line = all.slice(N);
    assert.ok(line.length > 0 && line.every((q) => q.h === 2 && q.radius === 0 && q.fill === DEFAULT_SPECTRUM.color), `${shape}: vạch mặc định`);
    const dots = caps({ shape, peakStyle: 'DOT', peakColor: '#ff0000' });
    assert.equal(dots.length, line.length);
    assert.ok(dots.every((q) => q.w === q.h && q.radius === q.w / 2 && q.fill === '#ff0000' && !q.rotation), `${shape}: chấm tròn màu đỉnh`);
  }
  // LINE góc 0: chấm nằm trên vạch (y nhỏ hơn) vì lơ lửng cách đỉnh nửa đường kính
  const ln = caps({}), dt = caps({ peakStyle: 'DOT' });
  assert.ok(dt.every((q, i) => q.y + q.h / 2 < ln[i].y + ln[i].h / 2));
  // kiểu Chấm (DOTS) cũng vẽ đỉnh khi bật; tắt thì không
  const dotsOn = styledPrims(P({ style: 'DOTS', peakCap: true }), 800, 300, audio, t), dotsOff = styledPrims(P({ style: 'DOTS' }), 800, 300, audio, t);
  assert.equal(dotsOff.length, N); assert.ok(dotsOn.length > N);
});

test('T-130 sanitize: hình đỉnh, giữ, gia tốc, màu đỉnh (rỗng = theo cột)', () => {
  const mk = (properties: object) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 's', type: 'AUDIO_SPECTRUM', layout: {}, properties }] });
  const ok = mk({ peakStyle: 'DOT', peakHold: 0.4, peakGravity: 3, peakColor: '#ff8800' });
  assert.deepEqual(ok.warnings, []); assert.deepEqual(ok.scene.widgets[0].properties, { ...DEFAULT_SPECTRUM, peakStyle: 'DOT', peakHold: 0.4, peakGravity: 3, peakColor: '#ff8800' });
  const bad = mk({ peakStyle: 'STAR', peakHold: 99, peakGravity: -1, peakColor: 'red' }), p = bad.scene.widgets[0].properties as SpectrumProps;
  assert.equal(p.peakStyle, 'LINE'); assert.equal(p.peakHold, 5); assert.equal(p.peakGravity, 0); assert.equal(p.peakColor, '');
  assert.ok(bad.warnings.length >= 4);
});


// ───────────── 1.1: xoắn ốc, đường vẽ, sprite cột (T-53) ─────────────
const ctr = (x: { x: number; y: number; w: number; h: number }) => [x.x + x.w / 2, x.y + x.h / 2];

test('SPIRAL: cột rải trên xoắn Archimedes từ bán kính trong ra ngoài, mọc gần theo hướng toả ra; số vòng đổi vị trí; tất định', async () => {
  const { spectrumCurve } = await import('../src/index.ts');
  const p = P({ shape: 'SPIRAL', radius: 40, outerRadius: 180, turns: 3, thickness: 30, minLen: 0, barWidth: 0.5 });
  const lv = new Float64Array(32).fill(0); // cột cao 0 → tâm cột nằm đúng trên đường nền
  const r = spectrumPrims(p, W, H, lv) as RectPrim[];
  assert.equal(r.length, 32);
  const dist = r.map((x) => { const [a, b] = ctr(x); return Math.hypot(a - W / 2, b - H / 2); });
  for (let j = 1; j < 32; j++) assert.ok(dist[j] > dist[j - 1], 'bán kính tăng dần theo tần số');
  assert.ok(dist[0] >= 40 && dist[0] < 60 && dist[31] <= 180 && dist[31] > 165, `${dist[0]} … ${dist[31]}`);
  // hướng mọc ≈ hướng toả ra (xoắn Archimedes lệch vài độ so với bán kính)
  const full = spectrumPrims(p, W, H, new Float64Array(32).fill(1)) as RectPrim[];
  full.forEach((x, j) => { const [a, b] = ctr(r[j]), [c2, d2] = ctr(x); const out = (c2 - a) * (a - W / 2) + (d2 - b) * (b - H / 2); assert.ok(out > 0, `cột ${j} mọc ra ngoài`); });
  // độ dài cung chia đều: bước giữa hai cột gần bằng nhau
  const step = r.slice(1).map((x, j) => Math.hypot(ctr(x)[0] - ctr(r[j])[0], ctr(x)[1] - ctr(r[j])[1]));
  assert.ok(Math.max(...step) / Math.min(...step) < 1.15, 'cột cách đều theo cung');
  const c = spectrumCurve(p, W, H); assert.ok(Math.abs(c.total - step.reduce((a, b) => a + b, 0) * 32 / 31) / c.total < 0.05);
  assert.notDeepEqual(spectrumPrims({ ...p, turns: 1.5 }, W, H, lv), r);
  assert.deepEqual(spectrumPrims(p, W, H, lv), r);
});

test('PATH: đường thẳng ngang qua giữa khung + đối xứng cho đúng cột như hình Thẳng; đường cong thì cột mọc theo pháp tuyến', () => {
  const lv = Float64Array.from({ length: 32 }, (_, i) => 0.2 + 0.6 * ((i * 7) % 11) / 10);
  const straight = { d: [0, 0.5, 0, 0.5, 0, 0.5, 1, 0.5, 1, 0.5, 1, 0.5], closed: false };
  const a = spectrumPrims(P({ shape: 'PATH', path: straight, mirror: true }), W, H, lv) as RectPrim[];
  const b = spectrumPrims(P({ shape: 'LINE', length: W, mirror: true }), W, H, lv) as RectPrim[];
  assert.equal(a.length, b.length);
  a.forEach((x, j) => { for (const k of ['x', 'y', 'w', 'h'] as const) assert.ok(Math.abs(x[k] - b[j][k]) < 1e-6, `${k} cột ${j}`); assert.ok(!x.rotation, 'không xoay'); });
  // đi từ phải sang trái thì cột mọc xuống (phía "trên" của chiều đi)
  const back = spectrumPrims(P({ shape: 'PATH', path: { d: [1, 0.5, 1, 0.5, 1, 0.5, 0, 0.5, 0, 0.5, 0, 0.5], closed: false }, thickness: 100 }), W, H, new Float64Array(32).fill(1)) as RectPrim[];
  assert.ok(back.every((x) => Math.abs(ctr(x)[1] - (H / 2 + 50)) < 1e-6));
  // đường mặc định (chữ S): mọi số hữu hạn, cột xoay theo đường
  const s = spectrumPrims(P({ shape: 'PATH' }), W, H, lv) as RectPrim[];
  assert.ok(s.every((x) => [x.x, x.y, x.w, x.h, x.rotation ?? 0].every(Number.isFinite)));
  assert.ok(new Set(s.map((x) => Math.round(x.rotation ?? 0))).size > 5, 'góc đổi dọc đường cong');
  // đường suy biến (mọi điểm trùng nhau) vẫn vẽ được: về đoạn ngang qua tâm
  const deg = spectrumPrims(P({ shape: 'PATH', path: { d: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], closed: false } }), W, H, lv) as RectPrim[];
  assert.equal(deg.length, 32); assert.ok(deg.every((x) => [x.x, x.y].every(Number.isFinite)));
});

test('SPIRAL/PATH: mọi kiểu vẽ được, số hữu hạn, tất định; Đồng hồ vẫn nằm theo đường thẳng; đường kín nối vùng', async () => {
  const { styledPrims, SPECTRUM_STYLES } = await import('../src/index.ts');
  const nums = (v: unknown): number[] => (typeof v === 'number' ? [v] : Array.isArray(v) ? v.flatMap(nums) : v && typeof v === 'object' ? Object.values(v).flatMap(nums) : []);
  for (const shape of ['SPIRAL', 'PATH'] as const) for (const style of SPECTRUM_STYLES) for (const mirror of [false, true]) {
    const p = P({ shape, style, mirror, peakCap: true });
    for (const t of [0.2, 0.5, 1.4]) {
      const a = styledPrims(p, W, H, audio, t);
      assert.ok(nums(a).every(Number.isFinite), `${shape} ${style} ${mirror} t=${t}`);
      assert.deepEqual(styledPrims(p, W, H, audio, t), a);
      if (style !== 'WAVEFORM' || t > 0) assert.ok(a.length > 0, `${shape} ${style} vẽ gì đó`);
    }
  }
  assert.deepEqual(styledPrims(P({ shape: 'SPIRAL', style: 'METER' }), W, H, audio, 0.5), styledPrims(P({ shape: 'LINE', style: 'METER' }), W, H, audio, 0.5));
  const ring = { d: [0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.8, 0.2, 0.8, 0.2, 0.8, 0.2, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.2, 0.8, 0.2, 0.8, 0.2, 0.8], closed: true };
  const line = styledPrims(P({ shape: 'PATH', path: ring, style: 'LINE' }), W, H, audio, 0.5) as { item: { d: number[] } }[];
  assert.equal(line[0].item.d.at(-1), 4, 'đường kín: nét khép lại');
});

test('sprite cột: kéo giãn = một ảnh mỗi cột cùng hộp/góc như cột màu; lặp = nhiều ô phủ đúng chiều cao; thiếu ảnh thì vẽ cột màu', async () => {
  const { styledPrims } = await import('../src/index.ts');
  const id = 'sha256:' + 'a'.repeat(64), images = new Map([[id, { image: {}, width: 40, height: 20 }]]); // ảnh dẹt: ô lặp thấp hơn cột
  type Img = { kind: string; x: number; y: number; w: number; h: number; sx: number; sy: number; sw: number; sh: number; rotation?: number; alpha: number };
  for (const shape of ['LINE', 'CIRCLE', 'SPIRAL', 'PATH'] as const) {
    const base = P({ shape, angle: 30, thickness: 120, minLen: 10 });
    const rects = styledPrims(base, W, H, audio, 0.5) as RectPrim[];
    const st = styledPrims({ ...base, sprite: id }, W, H, audio, 0.5, images) as unknown as Img[];
    assert.equal(st.length, rects.length); assert.ok(st.every((x) => x.kind === 'image'));
    st.forEach((x, j) => { for (const k of ['x', 'y', 'w', 'h'] as const) assert.ok(Math.abs(x[k] - rects[j][k]) < 1e-9); assert.equal(x.rotation, rects[j].rotation); assert.equal(x.sh, 20); });
    const tl = styledPrims({ ...base, sprite: id, spriteFit: 'TILE' }, W, H, audio, 0.5, images) as unknown as Img[];
    assert.ok(tl.length > rects.length, 'lặp: nhiều ô hơn số cột');
    const sumH = tl.reduce((a, x) => a + x.h, 0), want = rects.reduce((a, x) => a + x.h, 0);
    assert.ok(Math.abs(sumH - want) < 1e-6, 'các ô phủ đúng tổng chiều cao');
    assert.ok(tl.every((x) => x.sh <= 20 + 1e-9 && Math.abs(x.sy + x.sh - 20) < 1e-9), 'ô dở dang lấy phần dưới của ảnh');
    assert.deepEqual(styledPrims({ ...base, sprite: id }, W, H, audio, 0.5, new Map()), rects, 'thiếu ảnh: cột màu');
  }
  const wf = styledPrims(P({ style: 'WAVEFORM', sprite: id }), W, H, audio, 1.5, images) as unknown as Img[];
  const imgs = wf.filter((x) => x.kind === 'image'); assert.equal(imgs.length, 32);
  assert.ok(imgs.some((x) => x.alpha === 0.5) && imgs.some((x) => x.alpha === 1), 'phần chưa phát mờ một nửa');
});

test('vẽ sprite xoay: translate/rotate quanh tâm rồi drawImage, save/restore cân', () => {
  const ast = synthAst({ duration: 3 }), id = 'sha256:' + 'b'.repeat(64);
  const d = { ...derivedOf(ast, { audio }), images: new Map([[id, { image: { tag: 'img' }, width: 8, height: 8 }]]) };
  const a = recCtx(); renderFrame(sceneOf({ bars: 8, angle: 30, sprite: id }), d, ast, 0.5, { ctx: a.ctx, width: 800, height: 400 }, 1);
  assert.equal(a.log.filter((l) => l.startsWith('drawImage(')).length, 8);
  assert.equal(a.log.filter((l) => l.startsWith('rotate(')).length, 8);
  assert.equal(a.log.filter((l) => l === 'save()').length, a.log.filter((l) => l === 'restore()').length);
});

test('sanitizeScene 1.1: SPIRAL/PATH nhận; đường nền sai và sprite sai về mặc định kèm cảnh báo; kẹp số vòng', () => {
  const mk = (properties: object) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 's', type: 'AUDIO_SPECTRUM', layout: {}, properties }] });
  const path = { d: [0, 0, 0, 0, 0.3, 0, 1, 1, 0.7, 1, 1, 1], closed: true };
  const ok = mk({ shape: 'PATH', path, turns: 99, outerRadius: 500, sprite: 'sha256:' + 'c'.repeat(64), spriteFit: 'TILE' });
  const p = ok.scene.widgets[0].properties as SpectrumProps;
  assert.equal(p.shape, 'PATH'); assert.deepEqual(p.path, path); assert.equal(p.turns, 20); assert.equal(p.outerRadius, 500); assert.equal(p.spriteFit, 'TILE');
  assert.equal(ok.warnings.length, 1, 'chỉ cảnh báo kẹp số vòng');
  for (const bad of [{ path: { d: [0, 0, 0, 0, 0, 0] } }, { path: { d: [0, 0, 0, 0, 0, 0, 9, 9, 9, 9, 9, 9] } }, { path: 'x' }, { sprite: 'http://x/y.png' }, { spriteFit: 'REPEAT' }, { shape: 'HELIX' }]) {
    const r = mk(bad), q = r.scene.widgets[0].properties as SpectrumProps;
    assert.equal(r.warnings.length, 1, JSON.stringify(bad));
    assert.deepEqual({ path: q.path, sprite: q.sprite, spriteFit: q.spriteFit, shape: q.shape }, { path: DEFAULT_SPECTRUM.path, sprite: '', spriteFit: 'STRETCH', shape: 'LINE' });
  }
});

// ───────────── T-141: cột LED, cột rơi, nguồn nốt ─────────────
const rects = (o: Partial<SpectrumProps>, t: number, tracks: TrackIndex[] = [], a: typeof audio | undefined = audio) =>
  styledPrims(P(o), 800, 400, a, t, undefined, false, tracks) as RectPrim[];
const bottom = (r: RectPrim) => r.y + r.h;

test('T-141 mặc định: segments/barFall/source không đổi hình so với tài liệu thiếu các trường này', () => {
  const old: Record<string, unknown> = { ...P({ peakCap: true }) };
  for (const k of ['segments', 'segmentGap', 'segColorMode', 'segMid', 'segTop', 'barFall', 'barGravity', 'source', 'noteColumns']) delete old[k];
  assert.deepEqual(rects({ peakCap: true }, 1.2), styledPrims(old as unknown as SpectrumProps, 800, 400, audio, 1.2));
});

test('T-141 cột LED: ô trên thang cố định, thẳng hàng giữa các cột; số ô theo mức; ô dưới cùng luôn sáng', () => {
  const o = { segments: 10, segmentGap: 0.2, thickness: 200 }, out = rects(o, 0.5), lv = spectrumLevels(P(o), audio, 0.5);
  assert.equal(out.length, [...lv].reduce((s, v) => s + Math.max(1, Math.ceil(v * 10 - 1e-9)), 0));
  assert.ok(out.every((r) => Math.abs(r.h - 16) < 1e-9));
  const rows = new Set(out.map((r) => Math.round((300 - bottom(r)) / 20 * 1e6) / 1e6)); // đáy đường nền ở y = 300
  assert.ok([...rows].every((i) => Number.isInteger(i) && i >= 0 && i < 10));
  assert.equal(rects(o, 2.5).length, 32, 'im lặng: mỗi cột một ô');
});

test('T-141 cột LED: đối xứng mỗi phía nửa thang; chạy với mọi hình; không dùng sprite', () => {
  const o = { segments: 8, thickness: 160 }, one = rects(o, 0.5), two = rects({ ...o, mirror: true }, 0.5);
  assert.equal(two.length, one.length * 2); assert.ok(two.every((r) => Math.abs(r.h - 8) < 1e-9));
  for (const shape of ['CIRCLE', 'SPIRAL', 'PATH'] as const) for (const mirror of [false, true]) {
    const out = rects({ ...o, shape, mirror }, 0.5);
    assert.ok(out.length >= 32 && out.every((r) => r.kind === 'rect' && Number.isFinite(r.x + r.y + r.w + r.h)), shape);
  }
  const images = new Map([['sha256:x', { image: {}, width: 4, height: 4 }]]);
  assert.ok(styledPrims(P({ ...o, sprite: 'sha256:x' }), 800, 400, audio, 0.5, images).every((q) => q.kind === 'rect'));
});

test('T-141 màu theo hàng: dưới color, giữa segMid, trên segTop; chấm đỉnh nằm trên ô cao nhất, màu theo hàng', () => {
  const o = { segments: 5, segColorMode: 'ROWS' as const, color: '#000000', segMid: '#00ff00', segTop: '#ff0000', floorDb: -80, ceilDb: -60, peakCap: true, thickness: 200 };
  const out = rects(o, 0.5), cells = out.filter((r) => r.h > 2);
  const byRow = new Map(cells.map((r) => [Math.round((300 - bottom(r)) / 40), r.fill.toLowerCase()]));
  assert.deepEqual([byRow.get(0), byRow.get(2), byRow.get(4)], ['#000000', '#00ff00', '#ff0000']);
  const caps = out.filter((r) => r.h === 2);
  assert.ok(caps.length > 0 && caps.some((c) => c.fill.toLowerCase() === '#ff0000'));
});

test('T-141 cột rơi: sau khi tắt tiếng, mức giảm theo barFall/barGravity thay cho release; tất định', () => {
  const k = peakBar(spectrumLevels(P(), audio, 1.9)), top = spectrumLevels(P(), audio, 1.9)[k];
  const at = (o: Partial<SpectrumProps>, t: number) => spectrumLevels(P(o), audio, t)[k];
  const a = at({ barFall: 1 }, 2.1), b = at({ barFall: 1 }, 2.3);
  assert.ok(Math.abs(a - b - 0.2) < 0.03, `rơi đều 1/giây: ${a} → ${b}`);
  assert.ok(a < top && at({ barFall: 1, barGravity: 8 }, 2.3) < b);
  assert.equal(at({ barFall: 1, releaseMs: 3000 }, 2.3), b, 'release không còn tác dụng');
  const hi = peakBar(spectrumLevels(P(), audio, 1.5)), up = (attackMs: number) => spectrumLevels(P({ barFall: 1, attackMs }), audio, 1.05)[hi];
  assert.ok(up(300) < up(0) - 0.05, 'attack vẫn làm mượt chiều lên');
  assert.deepEqual(spectrumLevels(P({ barFall: 0.5 }), audio, 2.2), spectrumLevels(P({ barFall: 0.5 }), audio, 2.2));
});

const noteIdx = derivedOf(synthAst({ duration: 8, tracks: [
  { name: 'A', color: '#ff0000', notes: [[60, 2, 2, 127]] }, { name: 'B', color: '#00ff00', notes: [[64, 4, 2, 64]] }, { name: 'Trống', color: '#0000ff', notes: [] }, // giây: A 1–2, B 2–3
] })).index.tracks;

test('T-141 đường bao nốt: lên theo attack, giữ, nhả hoặc rơi', () => {
  const n = { startTimeSeconds: 1, endTimeSeconds: 2, velocity: 127 }, rel = { releaseSec: 0.5 };
  assert.deepEqual([0.9, 1.05, 1.5, 2.25, 2.6].map((t) => +noteLevel(n, t, 0.1, rel).toFixed(6)), [0, 0.5, 1, 0.5, 0]);
  assert.equal(+noteLevel(n, 2.25, 0, { fall: 1, gravity: 0 }).toFixed(6), 0.75);
  assert.equal(noteLevel(n, 2.25, 0, { fall: 1, gravity: 0, hold: 1 }), 1);
});

test('T-141 nguồn nốt: mỗi track hoặc mỗi phím một cột, không cần âm thanh; đỉnh giữ sau nốt', () => {
  const by = (noteColumns: 'TRACK' | 'PITCH', t: number) => [...noteColumnLevels(noteIdx, noteColumns, t, 0, { releaseSec: 0 })].map((v) => +v.toFixed(3));
  assert.deepEqual(by('TRACK', 1.5), [1, 0], 'track không có nốt không có cột');
  assert.deepEqual(by('PITCH', 2.5), [0, 0, 0, 0, +(64 / 127).toFixed(3)]);
  const o = { source: 'NOTES' as const, minLen: 0, thickness: 100 };
  assert.deepEqual(rects(o, 1.5, noteIdx, undefined).map((r) => r.h), [100, 0]);
  assert.equal(rects({ ...o, noteColumns: 'PITCH' }, 1.5, noteIdx).length, 5);
  assert.equal(rects(o, 1.5, []).length, 0);
  const caps = rects({ ...o, peakCap: true, capFall: 0.5 }, 2.5, noteIdx, undefined).filter((r) => r.h === 2);
  assert.equal(caps.length, 2);
  assert.ok(Math.abs((200 + 100 / 2) - bottom(caps[0]) - (75 + 2 - 1)) < 1e-6, 'đỉnh track A còn 0,75 sau 0,5 s');
  // kiểu không đọc theo cột bỏ qua nguồn nốt
  assert.deepEqual(rects({ style: 'OSCILLOSCOPE', source: 'NOTES' }, 0.5, noteIdx), rects({ style: 'OSCILLOSCOPE' }, 0.5, noteIdx));
});

test('T-141 sanitize: kẹp giá trị, mặc định cho tài liệu cũ', () => {
  const run = (properties: Record<string, unknown>) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 's', type: 'AUDIO_SPECTRUM', layout: { x: 0, y: 0, width: 600, height: 300 }, properties }] });
  const bad = run({ segments: 99, segmentGap: 2, segTop: 'red', source: 'X', barFall: -1 }).scene.widgets[0].properties as SpectrumProps;
  assert.deepEqual([bad.segments, bad.segmentGap, bad.segTop, bad.source, bad.barFall], [64, 0.9, '#ff4d4d', 'AUDIO', 0]);
  const old = run({}).scene.widgets[0].properties as SpectrumProps;
  assert.deepEqual([old.segments, old.barFall, old.source, old.noteColumns, old.segColorMode, old.segMid], [0, 0, 'AUDIO', 'TRACK', 'BAR', '']);
});
