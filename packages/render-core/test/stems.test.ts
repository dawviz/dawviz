// Các hàng sóng (STEMS, T-108): biên độ từ nốt, tất định, số primitive bị chặn, hàng đang vang, thời gian khung trên dự án lớn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseProject } from '@dawviz/parser';
import { layoutFrame, sanitizeScene, SCENE_SCHEMA_VERSION, stemAmplitudes, stemLabel, stemNoise, DEFAULT_STEMS, ADDABLE_WIDGETS, WIDGET_TYPES, buildIndex,
  type StemsProps, type Primitive, type PolyPrim, type TextPrim, type UnifiedProjectAST } from '../src/index.ts';
import { synthAst, derivedOf } from './helpers.ts';

const lay = { x: 0, y: 0, width: 600, height: 240 };
const ast: UnifiedProjectAST = synthAst({ duration: 20, tracks: [
  { name: 'Keys', color: '#4488ff', notes: [[60, 0, 2, 127], [64, 0, 2, 127], [67, 8, 2, 64]] },
  { name: 'bass line', color: '#ff8844', notes: [[36, 4, 2, 100], [36, 12, 2, 100]] },
  { name: '', color: '#44ff88', notes: [] },
] });
const derived = derivedOf(ast, { measure: (s: string, _f: string, size: number) => s.length * size * 0.6 });
const scene = (props: Partial<StemsProps> = {}, extra: object = {}) => {
  const r = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 's', type: 'STEMS', layout: lay, ...extra, properties: props }] });
  assert.deepEqual(r.warnings, []); return r.scene;
};
const at = (props: Partial<StemsProps>, t: number, a = ast, d = derived) => layoutFrame(scene(props), d, a, t)[0]?.prims ?? [];
const polys = (p: Primitive[]) => p.filter((x): x is PolyPrim => x.kind === 'poly');
const texts = (p: Primitive[]) => p.filter((x): x is TextPrim => x.kind === 'text');
const trackIdx = (i: number) => derived.index.tracks[i];

test('loại STEMS có trong danh sách loại và menu Thêm; mặc định theo đặc tả', () => {
  assert.ok((WIDGET_TYPES as readonly string[]).includes('STEMS')); assert.ok((ADDABLE_WIDGETS as readonly string[]).includes('STEMS'));
  assert.deepEqual([DEFAULT_STEMS.maxRows, DEFAULT_STEMS.windowSec, DEFAULT_STEMS.playheadRatio, DEFAULT_STEMS.cols, DEFAULT_STEMS.texture, DEFAULT_STEMS.labelWidth], [12, 20, 0.62, 200, 0.35, 56]);
  const s = scene().widgets[0].properties as StemsProps; assert.deepEqual(s, DEFAULT_STEMS);
  const bad = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 's', type: 'STEMS', layout: lay, properties: { maxRows: 99, windowSec: 1, cols: 5, texture: 3, labels: 'X', colorMode: 'Y' } }] });
  const p = bad.scene.widgets[0].properties as StemsProps;
  assert.deepEqual([p.maxRows, p.windowSec, p.cols, p.texture, p.labels, p.colorMode], [32, 2, 40, 1, 'SHORT', 'ACCENT']); assert.ok(bad.warnings.length >= 6);
});

test('biên độ: nốt đơn, hai nốt chồng, nốt ngắn hơn cột, ngoài cửa sổ, track rỗng', () => {
  const one = stemAmplitudes(trackIdx(1), 2, 0.5, 8); // bass 2–3 s (1 s, cường độ 100)
  const e1 = 1 - Math.exp(-100 / 127);
  assert.deepEqual(Array.from(one.slice(0, 2), (v) => +v.toFixed(9)), [+e1.toFixed(9), +e1.toFixed(9)]); assert.deepEqual(Array.from(one.slice(2)), [0, 0, 0, 0, 0, 0]);
  const two = stemAmplitudes(trackIdx(0), 0, 0.25, 12); // hai nốt 127 chồng 0–1 s
  assert.ok(Math.abs(two[0] - (1 - Math.exp(-2))) < 1e-12); assert.ok(Math.abs(two[3] - (1 - Math.exp(-2))) < 1e-12); assert.equal(two[4], 0);
  assert.ok(two[0] > one[0]);                          // chồng nốt lớn hơn nốt đơn (bão hoà nhưng vẫn tăng)
  const part = stemAmplitudes(trackIdx(1), 1.875, 0.25, 2); // nốt bắt đầu 2,0: cột 0 phủ nửa đầu 0.125 s trống, 0.125 s có nốt
  assert.ok(Math.abs(part[0] - (1 - Math.exp(-0.5 * 100 / 127))) < 1e-12);
  assert.ok(stemAmplitudes(trackIdx(0), 15, 0.5, 8).every((v) => v === 0)); // ngoài cửa sổ
  assert.ok(stemAmplitudes(trackIdx(2), 0, 0.5, 8).every((v) => v === 0)); // rỗng
  const ast0 = synthAst({ duration: 4, tracks: [{ name: 'x', color: '#fff', notes: [[60, 0.1, 0.01, 90]] }] }); // nốt rất ngắn không biến mất
  assert.ok(stemAmplitudes(buildIndex(ast0.tracks, 4).tracks[0], 0, 0.5, 4)[0] > 0);
});

test('nhiễu tất định, nằm trong [0,1), mượt theo thời gian', () => {
  assert.equal(stemNoise(3, 12.34), stemNoise(3, 12.34));
  for (let i = 0; i < 200; i++) { const v = stemNoise(i % 7, i * 0.37 - 20); assert.ok(v >= 0 && v < 1); }
  assert.ok(Math.abs(stemNoise(1, 5.001) - stemNoise(1, 5)) < 0.01);
  assert.notEqual(stemNoise(0, 5.5), stemNoise(1, 5.5));
});

test('nhãn: 3 chữ in hoa, bỏ ký tự đầu không phải chữ/số, cả tên, tên rỗng', () => {
  assert.equal(stemLabel('bass line', 0, 'SHORT'), 'BAS'); assert.equal(stemLabel('  ~synth', 1, 'SHORT'), 'SYN'); assert.equal(stemLabel('Ki', 2, 'SHORT'), 'KI');
  assert.equal(stemLabel('bass line', 0, 'FULL'), 'bass line'); assert.equal(stemLabel('', 4, 'SHORT'), 'T5'); assert.equal(stemLabel('', 4, 'FULL'), 'T5');
  assert.deepEqual(texts(at({ labels: 'SHORT' }, 1)).map((x) => x.text), ['KEY', 'BAS', 'T3']);
  assert.deepEqual(texts(at({ labels: 'NONE' }, 1)), []);
  assert.deepEqual(texts(at({ labels: 'FULL' }, 1)).map((x) => x.text), ['Keys', 'bass line', 'T3']);
});

test('tất định: cùng t cùng kết quả, tua lui không đổi', () => {
  const a = JSON.stringify(at({}, 5.3)), b = JSON.stringify(at({}, 5.3));
  assert.equal(a, b);
  at({}, 9.1); at({}, 0.2);
  assert.equal(JSON.stringify(at({}, 5.3)), a);
  assert.notEqual(JSON.stringify(at({}, 5.4)), a);
});

test('số primitive mỗi khung bị chặn: ≤ 3·hàng + 1, không phụ thuộc số nốt hay số cột', () => {
  const big = synthAst({ duration: 600, tracks: Array.from({ length: 40 }, (_, k) => ({ name: 'T' + k, color: '#abcdef',
    notes: Array.from({ length: 4000 }, (_, i) => [40 + (i % 40), i * 0.3, 0.5, 100] as [number, number, number, number]) })) });
  const d = derivedOf(big, { measure: (s: string, _f: string, size: number) => s.length * size * 0.6 });
  for (const props of [{}, { maxRows: 32, cols: 600, windowSec: 120 }, { maxRows: 3 }] as Partial<StemsProps>[]) {
    const p = at(props, 123.4, big, d), rows = Math.min(40, props.maxRows ?? 12);
    assert.ok(p.length <= 3 * rows + 1, `${p.length} > ${3 * rows + 1}`); assert.equal(polys(p).length, 2 * rows);
  }
});

test('hàng đang vang tô màu nổi, hàng khác xám; phần sắp tới mờ hơn; chế độ TRACK dùng màu track', () => {
  const pr = at({}, 0.5), P = polys(pr); // Keys vang 0–1 s; bass im; track rỗng im
  assert.deepEqual(P.map((x) => x.fill), [DEFAULT_STEMS.activeColor, DEFAULT_STEMS.activeColor, DEFAULT_STEMS.playedColor, DEFAULT_STEMS.playedColor, DEFAULT_STEMS.playedColor, DEFAULT_STEMS.playedColor]);
  assert.deepEqual(P.map((x) => x.fillAlpha), [1, DEFAULT_STEMS.upcomingAlpha, 1, DEFAULT_STEMS.upcomingAlpha, 1, DEFAULT_STEMS.upcomingAlpha]);
  const b = polys(at({}, 2.5)) /* bass vang 2–3 s */.map((x) => x.fill); assert.equal(b[0], DEFAULT_STEMS.playedColor); assert.equal(b[2], DEFAULT_STEMS.activeColor);
  const tr = polys(at({ colorMode: 'TRACK', upcomingColor: '#112233' }, 0.5));
  assert.deepEqual([tr[0].fill, tr[1].fill, tr[2].fill, tr[2].fillAlpha, tr[4].fill], ['#4488ff', '#112233', '#ff8844', 0.5, '#44ff88']);
});

test('hình học: vạch phát đúng chỗ, đường kín đối xứng quanh trục giữa hàng, nằm trong khung widget, mọi số hữu hạn', () => {
  const pr = at({ texture: 0, labels: 'NONE' }, 0.5), line = pr.find((x) => x.kind === 'rect') as { x: number; w: number } | undefined;
  assert.ok(line); assert.ok(Math.abs(line.x + line.w / 2 - 0.62 * 600) < 1e-9);
  const P = polys(pr); assert.equal(P[0].closed, true);
  for (const q of P) { for (let i = 0; i < q.pts.length; i++) { assert.ok(Number.isFinite(q.pts[i])); if (i % 2 === 0) assert.ok(q.pts[i] >= -1e-9 && q.pts[i] <= 600 + 1e-9); else assert.ok(q.pts[i] >= -1e-9 && q.pts[i] <= 240 + 1e-9); } }
  const n = P[0].pts.length / 2, cy = (P[0].pts[1] + P[0].pts[2 * n - 1]) / 2; // điểm đầu của mép trên và mép dưới cùng cột x
  for (let i = 0; i < n / 2; i++) assert.ok(Math.abs((P[0].pts[2 * i + 1] + P[0].pts[2 * (n - 1 - i) + 1]) / 2 - cy) < 1e-9);
  assert.equal(pr.filter((x) => x.kind === 'rect').length, 1); assert.equal(at({ playhead: false }, 0.5).filter((x) => x.kind === 'rect').length, 0);
});

test('track ẩn không thành hàng; maxRows cắt bớt; bài không có track trả về rỗng', () => {
  assert.equal(polys(at({ maxRows: 2 }, 1)).length, 4);
  const hidden = { ...ast, tracks: ast.tracks.map((t, i) => (i === 1 ? { ...t, isVisible: false } : t)) } as UnifiedProjectAST;
  assert.deepEqual(texts(at({}, 1, hidden, derivedOf(hidden, { measure: derived.measure }))).map((x) => x.text), ['KEY', 'T2']);
  const none = synthAst({ duration: 4, tracks: [] }); assert.deepEqual(at({}, 1, none, derivedOf(none)), []);
});

test('thời gian một khung 1920x1080, 12 hàng, trên BigProject4.rpp (dự án lớn)', async () => {
  const fx = new URL('../../../test/fixtures/Reaper/BigProject4.rpp', import.meta.url);
  const { ast: big0 } = await parseProject('BigProject4.rpp', fs.readFileSync(fx), {});
  // BigProject4 chỉ có một track (3147 nốt): nhân thành 12 track để thử đủ 12 hàng.
  const big = { ...big0, tracks: Array.from({ length: 12 }, (_, i) => ({ ...big0.tracks[0], id: 'c' + i, index: i, name: 'Stem ' + i })) };
  const d = derivedOf(big as UnifiedProjectAST, { measure: (s: string, _f: string, size: number) => s.length * size * 0.6 });
  const sc = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 's', type: 'STEMS', layout: { x: 0, y: 0, width: 1920, height: 1080 }, properties: { maxRows: 12, cols: 600, windowSec: 120 } }] }).scene;
  const dur = (big as UnifiedProjectAST).meta.totalDurationSeconds, N = 100;
  for (let i = 0; i < 10; i++) layoutFrame(sc, d, big as UnifiedProjectAST, dur * i / 10); // làm nóng
  const t0 = process.hrtime.bigint(); let prims = 0;
  for (let i = 0; i < N; i++) prims += layoutFrame(sc, d, big as UnifiedProjectAST, dur * i / N)[0].prims.length;
  const ms = Number(process.hrtime.bigint() - t0) / 1e6 / N;
  console.log(`STEMS BigProject4 x12: ${big.tracks.length} track, ${big.tracks.reduce((s, t) => s + t.notes.length, 0)} nốt, ${ms.toFixed(2)} ms/khung (cột 600, cửa sổ 120 s), ${(prims / N).toFixed(0)} primitive/khung`);
  assert.ok(prims / N <= 3 * 12 + 1); assert.ok(ms < 25, `${ms} ms`);
});
