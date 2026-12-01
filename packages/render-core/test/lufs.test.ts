// T-108: độ ồn LUFS thật (BS.1770 / EBU R128): K-weighting, momentary 400 ms, short-term 3 s, integrated có cổng; tất định, không phụ thuộc cách chia khối.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMono, analyzeStereo, createSpectralAccumulator, kWeightingCoefficients, lufsAt, lufsFromI16, LUFS_NONE, layoutFrame, sanitizeScene, SCENE_SCHEMA_VERSION,
  GLOBAL_KEYS, checkTemplate, type SceneDocument, type TextPrim } from '../src/index.ts';
import { synthAst, derivedOf } from './helpers.ts';

const SR = 48000;
const sine = (sec: number, amp: number, hz = 1000) => Float32Array.from({ length: Math.round(SR * sec) }, (_, i) => amp * Math.sin(2 * Math.PI * hz * i / SR));
const cat = (...a: Float32Array[]) => { const o = new Float32Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
const at = (f: ReturnType<typeof analyzeMono>, sec: number) => lufsAt({ features: f, offsetSec: 0 }, sec)!;

test('sóng sin 1 kHz −20 dBFS stereo: momentary, short-term, integrated = −20,0 LUFS (BS.1770: sin đầy thang hai kênh = 0 LUFS); mono (L = R) giống hệt', () => {
  const x = sine(6, 0.1), st = analyzeStereo(x, x, SR), mo = analyzeMono(x, SR);
  for (const f of [st, mo]) {
    const r = at(f, 5);
    for (const v of [r.momentary, r.shortTerm, r.integrated]) assert.ok(v !== null && Math.abs(v - (-20)) <= 0.1, String(v));
  }
  assert.deepEqual(Array.from(st.lufsI!), Array.from(mo.lufsI!));
  assert.equal(at(st, 0.1).integrated, null, 'chưa trọn khối 400 ms nào: integrated chưa có');
  assert.ok(Math.abs(at(st, 0.3).momentary! + 20) <= 0.3, 'đầu bài: trung bình các khối đã có');
});
test('lệch kênh: chỉ kênh trái −20 dBFS thấp hơn hai kênh 3 LU; hệ số K-weighting ở 48 kHz khớp BS.1770', () => {
  const x = sine(3, 0.1), z = new Float32Array(x.length), one = at(analyzeStereo(x, z, SR), 2.5).momentary!;
  assert.ok(Math.abs(one - (-23.01)) <= 0.1, String(one));
  const [s1, s2] = kWeightingCoefficients(48000);
  const close = (a: number[], b: number[]) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6);
  assert.ok(close(s1, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585]), s1.join());
  assert.ok(close(s2, [1, -2, 1, -1.99004745483398, 0.99007225036621]), s2.join());
});
test('im lặng, âm thanh dưới −70 LUFS và không có âm thanh: không có số (— ở chữ)', () => {
  const z = new Float32Array(SR * 2), f = analyzeStereo(z, z, SR), r = at(f, 1.5);
  assert.deepEqual([r.momentary, r.shortTerm, r.integrated], [null, null, null]); assert.ok(f.lufsM!.every((v) => v === LUFS_NONE));
  const tiny = analyzeMono(sine(2, 1e-5), SR); assert.deepEqual(at(tiny, 1.5), { momentary: null, shortTerm: null, integrated: null });
  assert.equal(lufsAt(undefined, 1), null); assert.equal(lufsAt({ features: f, offsetSec: 0 }, -1), null);
  assert.equal(lufsFromI16(-177), -17.7); assert.equal(lufsFromI16(LUFS_NONE), null);
});
test('integrated có cổng: đoạn nhỏ hơn 10 LU so với mức trung bình bị loại; momentary vẫn theo đoạn hiện tại', () => {
  const x = cat(sine(6, 0.1), sine(6, 0.01)), f = analyzeMono(x, SR); // −20 dBFS rồi −40 dBFS (kém 20 LU)
  const a = at(f, 11.5);
  assert.ok(Math.abs(a.momentary! - (-40)) <= 0.1, String(a.momentary)); assert.ok(Math.abs(a.integrated! - (-20)) <= 0.3, String(a.integrated)); // vài khối giáp ranh pha trộn vẫn qua cổng
  const eq = at(analyzeMono(cat(sine(6, 0.1), sine(6, 0.0707946)), SR), 11.5).integrated!; // kém đúng 3 LU → qua cổng: trung bình công suất = −20 + 10·log10(0,75) ≈ −21,25
  assert.ok(Math.abs(eq - (-21.25)) <= 0.1, String(eq));
});
test('cộng dồn theo khối giống hệt cả bài, mọi cách chia khối; chạy lại cho cùng kết quả', () => {
  const l = cat(sine(2, 0.3, 440), sine(2, 0.05, 90), new Float32Array(SR)), r = cat(sine(2, 0.1, 880), sine(2, 0.2, 90), sine(1, 0.4, 3000)), whole = analyzeStereo(l, r, SR);
  for (const chunk of [1, 777, 4800, 100_000]) {
    const acc = createSpectralAccumulator(SR);
    for (let i = 0; i < l.length; i += chunk) acc.pushStereo(l.subarray(i, i + chunk), r.subarray(i, i + chunk));
    const g = acc.finish();
    for (const k of ['lufsM', 'lufsS', 'lufsI'] as const) assert.deepEqual(Array.from(g[k]!), Array.from(whole[k]!), `${k} khối ${chunk}`);
  }
  assert.deepEqual(Array.from(analyzeStereo(l, r, SR).lufsI!), Array.from(whole.lufsI!));
  assert.equal(whole.lufsM!.length, whole.frames);
});
test('chỗ giữ {lufs_m}, {lufs_s}, {lufs_i}: một chữ số thập phân, "—" khi không có âm thanh hoặc im lặng; có trong GLOBAL_KEYS', () => {
  assert.ok(['lufs_m', 'lufs_s', 'lufs_i'].every((k) => GLOBAL_KEYS.includes(k as never)));
  assert.deepEqual(checkTemplate('{lufs_m} {lufs_s:0} {lufs_i}', [...GLOBAL_KEYS]), { unknown: [], badFormat: [] });
  const ast = synthAst({ duration: 6 }), x = sine(6, 0.1);
  const sc: SceneDocument = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [
    { id: 't', type: 'TEXT', layout: { x: 0, y: 0, width: 400, height: 80 }, properties: { text: 'M={lufs_m} S={lufs_s} I={lufs_i} L={level}' } }] }).scene;
  const txt = (audio: object | undefined, t: number) => layoutFrame(sc, derivedOf(ast, audio ? { audio } as never : {}), ast, t)[0].prims.filter((q): q is TextPrim => q.kind === 'text').map((q) => q.text).join('');
  const a = { features: analyzeStereo(x, x, SR), offsetSec: 0 };
  assert.match(txt(a, 5), /M=-20\.0 S=-20\.0 I=-20\.0 L=-/); assert.equal(txt(a, 5), txt(a, 5));
  assert.match(txt(undefined, 5), /M=— S=— I=— L=—/);
  const z = new Float32Array(SR * 2); assert.match(txt({ features: analyzeStereo(z, z, SR), offsetSec: 0 }, 1.5), /M=— S=— I=—/);
});
