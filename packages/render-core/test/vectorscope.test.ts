// T-105: widget Vectorscope (goniometer) và số đo stereo: hình học (mono = đường thẳng đứng, chỉ trái/phải = đường chéo), vệt mờ dần, tất định, sanitize, chỗ giữ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeStereo, analyzeMono, layoutFrame, sanitizeScene, SCENE_SCHEMA_VERSION, DEFAULT_VECTORSCOPE, vectorscopePoints, vectorscopePrims, stereoAt, GLOBAL_KEYS, checkTemplate,
  ADDABLE_WIDGETS, widgetDefaults, type SceneDocument, type PolyPrim, type RectPrim, type TextPrim } from '../src/index.ts';
import { synthAst, derivedOf } from './helpers.ts';

const SR = 48000, N = SR * 2, w = (f: number, a: number) => Float32Array.from({ length: N }, (_, i) => a * Math.sin(2 * Math.PI * f * i / SR));
const zeros = new Float32Array(N);
const mono = w(220, 0.5);
const tab = (l: Float32Array, r: Float32Array) => ({ features: analyzeStereo(l, r, SR), offsetSec: 0 });
const A = { mono: tab(mono, mono), left: tab(mono, zeros), right: tab(zeros, mono), anti: tab(mono, mono.map((v) => -v)) };
const P = (o: object = {}) => ({ ...DEFAULT_VECTORSCOPE, ...o });
const xs = (pts: Float64Array) => Array.from({ length: pts.length / 2 }, (_, i) => pts[2 * i]), ys = (pts: Float64Array) => Array.from({ length: pts.length / 2 }, (_, i) => pts[2 * i + 1]);

test('hình học: mono là đường thẳng đứng; chỉ trái là "\\", chỉ phải là "/"; ngược pha là đường ngang', () => {
  const side = 200;
  const m = vectorscopePoints(P({ trailMs: 40 }), A.mono, 0.5, side);
  assert.ok(m.length > 0 && xs(m).every((x) => Math.abs(x) < 1e-9), 'mono: x = 0'); assert.ok(Math.max(...ys(m).map(Math.abs)) > 20, 'mono: y có biên độ');
  const l = vectorscopePoints(P({ trailMs: 40 }), A.left, 0.5, side), r = vectorscopePoints(P({ trailMs: 40 }), A.right, 0.5, side);
  for (let i = 0; i < l.length; i += 2) assert.ok(Math.abs(l[i] - l[i + 1]) < 1e-9, 'chỉ trái: x = y trên màn hình (y hướng xuống) → đường "\\"');
  assert.ok(Math.max(...xs(l).map(Math.abs)) > 5);
  for (let i = 0; i < r.length; i += 2) assert.ok(Math.abs(r[i] + r[i + 1]) < 1e-9, 'chỉ phải: x = −y trên màn hình → đường "/"');
  const a = vectorscopePoints(P({ trailMs: 40 }), A.anti, 0.5, side);
  assert.ok(ys(a).every((y) => Math.abs(y) < 1e-9) && Math.max(...xs(a).map(Math.abs)) > 20, 'ngược pha: y = 0');
});
test('gain nhân hình, kẹp trong khung; mono đầy thang chạm mép ở gain 1', () => {
  const full = tab(w(220, 1), w(220, 1));
  const g1 = vectorscopePoints(P({ gain: 1 }), full, 0.5, 200), g2 = vectorscopePoints(P({ gain: 2 }), tab(w(220, 0.25), w(220, 0.25)), 0.5, 200), g4 = vectorscopePoints(P({ gain: 4 }), tab(w(220, 0.25), w(220, 0.25)), 0.5, 200);
  assert.ok(Math.max(...ys(g1).map(Math.abs)) > 95 && Math.max(...ys(g1).map(Math.abs)) <= 100);
  assert.ok(Math.abs(Math.max(...ys(g4).map(Math.abs)) / Math.max(...ys(g2).map(Math.abs)) - 2) < 0.1);
  assert.ok(Math.max(...ys(vectorscopePoints(P({ gain: 8 }), full, 0.5, 200)).map(Math.abs)) <= 100, 'kẹp trong khung');
});
test('không âm thanh / ngoài tệp → không có điểm (chỉ khung và trục); t âm → rỗng', () => {
  assert.equal(vectorscopePoints(P(), undefined, 0.5, 100).length, 0); assert.equal(vectorscopePoints(P(), A.mono, -1, 100).length, 0); assert.equal(vectorscopePoints(P(), A.mono, 99, 100).length, 0);
  assert.equal(vectorscopePrims(P(), 300, 200, undefined, 0.5).length, 0);
  const g = vectorscopePrims(P({ frame: true, crosshair: true }), 300, 200, undefined, 0.5) as PolyPrim[]; assert.equal(g.length, 3);
});
test('bảng cũ chỉ có scope (mid) → L = R (đường thẳng đứng); bảng mono phân tích bằng analyzeMono cũng thẳng đứng', () => {
  const f = analyzeMono(mono, SR); const old = { ...f, scopeL: undefined, scopeR: undefined };
  assert.ok(xs(vectorscopePoints(P(), { features: old, offsetSec: 0 }, 0.5, 100)).every((x) => x === 0));
  assert.ok(xs(vectorscopePoints(P(), { features: f, offsetSec: 0 }, 0.5, 100)).every((x) => x === 0));
});
test('vệt: LINE chia 5 đoạn độ đục tăng dần về mẫu mới; DOTS mỗi mẫu một chấm; trailMs dài hơn thì nhiều điểm hơn; tối đa vài trăm primitive', () => {
  const l = vectorscopePrims(P({ trailMs: 100 }), 200, 200, A.right, 0.5) as PolyPrim[];
  assert.equal(l.length, 5); assert.ok(l.every((p, i) => i === 0 || p.alpha > l[i - 1].alpha)); assert.ok(l.every((p) => p.stroke === DEFAULT_VECTORSCOPE.color && p.width === DEFAULT_VECTORSCOPE.lineWidth));
  const d = vectorscopePrims(P({ style: 'DOTS', trailMs: 100 }), 200, 200, A.right, 0.5) as RectPrim[];
  assert.ok(d.length > 100 && d.length <= 600 && d.every((r) => r.kind === 'rect')); assert.ok(d[d.length - 1].alpha > d[0].alpha);
  assert.ok(vectorscopePoints(P({ trailMs: 200 }), A.right, 0.5, 100).length > vectorscopePoints(P({ trailMs: 20 }), A.right, 0.5, 100).length);
  assert.ok(vectorscopePrims(P({ style: 'DOTS', trailMs: 500 }), 200, 200, A.right, 0.5).length <= 600);
  const gl = vectorscopePrims(P({ glow: 1 }), 200, 200, A.right, 0.5) as PolyPrim[]; assert.ok(gl[4].glowBlur! > 0 && !gl[0].glowBlur);
});
test('tất định: cùng (bảng, t) → cùng primitive; offset âm thanh dời mốc đọc', () => {
  assert.deepEqual(vectorscopePrims(P(), 200, 200, A.left, 0.7), vectorscopePrims(P(), 200, 200, A.left, 0.7));
  const shifted = { features: A.left.features, offsetSec: 1 };
  assert.deepEqual(vectorscopePoints(P(), shifted, 1.5, 100), vectorscopePoints(P(), A.left, 0.5, 100));
});
test('stereoAt: tương quan mono 1, ngược pha −1, chỉ một kênh 0, im lặng 0; độ rộng 0 / 1 / 0,5; không âm thanh null', () => {
  const c = (a: typeof A.mono) => stereoAt(a, 0.5)!;
  assert.ok(Math.abs(c(A.mono).correlation - 1) < 1e-6 && c(A.mono).width < 1e-6);
  assert.ok(Math.abs(c(A.anti).correlation + 1) < 1e-6 && Math.abs(c(A.anti).width - 1) < 1e-6);
  assert.equal(c(A.left).correlation, 0); assert.ok(Math.abs(c(A.left).width - 0.5) < 1e-6);
  const sil = stereoAt(tab(zeros, zeros), 0.5)!; assert.deepEqual(sil, { correlation: 0, width: 0 });
  assert.equal(stereoAt(undefined, 0.5), null); assert.equal(stereoAt(A.mono, -1), null);
});
test('sanitize: giá trị mặc định, kẹp phạm vi, loại lạ; thêm được từ Editor; có trong GLOBAL_KEYS', () => {
  const mk = (properties: object) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'v', type: 'VECTORSCOPE', layout: { x: 0, y: 0, width: 300, height: 300 }, properties }] });
  assert.deepEqual(mk({}).scene.widgets[0].properties, DEFAULT_VECTORSCOPE);
  const bad = mk({ style: 'X', trailMs: 5000, gain: 100, lineWidth: 0, glow: 9, frame: 1 }), p = bad.scene.widgets[0].properties as typeof DEFAULT_VECTORSCOPE;
  assert.deepEqual([p.style, p.trailMs, p.gain, p.lineWidth, p.glow, p.frame], ['LINE', 500, 8, 0.5, 1, false]); assert.ok(bad.warnings.length >= 4);
  assert.ok((ADDABLE_WIDGETS as readonly string[]).includes('VECTORSCOPE')); assert.deepEqual(widgetDefaults('VECTORSCOPE'), { ...DEFAULT_VECTORSCOPE });
  assert.ok(GLOBAL_KEYS.includes('correlation' as never) && GLOBAL_KEYS.includes('width' as never));
  assert.deepEqual(checkTemplate('{correlation:0.00} {width}', [...GLOBAL_KEYS]), { unknown: [], badFormat: [] });
});
test('layoutFrame: widget VECTORSCOPE vẽ; chữ {correlation}/{width} lấy từ cùng bảng', () => {
  const ast = synthAst({ duration: 2 });
  const sc: SceneDocument = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [
    { id: 'v', type: 'VECTORSCOPE', layout: { x: 0, y: 0, width: 300, height: 300 }, properties: {} },
    { id: 't', type: 'TEXT', layout: { x: 0, y: 0, width: 400, height: 80 }, properties: { text: 'r={correlation} w={width}' } }] }).scene;
  const frame = (a: typeof A.mono | undefined) => layoutFrame(sc, derivedOf(ast, a ? { audio: a } : {}), ast, 0.5);
  assert.equal(frame(A.right)[0].prims.length, 5);
  const txt = (a: typeof A.mono | undefined) => frame(a)[1].prims.filter((q): q is TextPrim => q.kind === 'text').map((q) => q.text).join('');
  assert.match(txt(A.mono), /r=1\.00 w=0\.00/); assert.match(txt(A.anti), /r=-1\.00 w=1\.00/); assert.match(txt(undefined), /r=— w=—/);
});
