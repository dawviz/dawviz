// T-142 Hành lang phím: tất định, im lặng, màu theo nốt mạnh nhất, soi gương, số bản sao, nằm trong khung, di trú.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeScene, layoutFrame, createWidget, defaultScene, ADDABLE_WIDGETS, widgetDefaults, SCENE_SCHEMA_VERSION, DEFAULT_KEY_HALL,
  keyHallPrims, keyHallColumns, type KeyHallProps, type Primitive, type RectPrim } from '../src/index.ts';
import { synthAst, derivedOf } from './helpers.ts';

const ast = synthAst({ duration: 8, tracks: [
  { name: 'A', color: '#ff0000', notes: [[60, 2, 2, 127], [62, 2, 2, 40]] }, // giây 1–2
  { name: 'B', color: '#00ff00', notes: [[62, 2, 2, 100]] },
] });
const derived = derivedOf(ast), tracks = derived.index.tracks;
const P = (o: Partial<KeyHallProps> = {}): KeyHallProps => ({ ...DEFAULT_KEY_HALL, pitchRangeMode: 'CUSTOM', pitchMin: 60, pitchMax: 63, attackMs: 0, releaseMs: 0, minLen: 0, topColor: '', copiesZ: 1, ...o });
const draw = (o: Partial<KeyHallProps> = {}, t = 1.5) => keyHallPrims(P(o), 400, 200, tracks, t);
const rects = (o: Partial<KeyHallProps> = {}, t = 1.5) => draw(o, t) as RectPrim[];

test('độ cao = velocity × đường bao; nốt mạnh nhất của phím quyết định độ cao và màu', () => {
  const cols = keyHallColumns(P({ colorMode: 'TRACK' }), tracks, 1.5);
  assert.deepEqual(cols.map((c) => +c.level.toFixed(4)), [1, 0, +(100 / 127).toFixed(4), 0]);
  assert.deepEqual([cols[0].color, cols[2].color], ['#ff0000', '#00ff00']);
  const r = rects();
  assert.equal(r.length, 2);
  assert.deepEqual([r[0].y, r[0].h], [0, 200]);
  assert.ok(Math.abs(r[0].w - 70) < 1e-9);
  assert.equal(+keyHallColumns(P({ releaseMs: 1000 }), tracks, 2.5)[0].level.toFixed(4), 0.5);
});

test('màu theo cao độ / cường độ chạy từ color tới colorB', () => {
  const o = { color: '#000000', colorB: '#ffffff' };
  assert.equal(keyHallColumns(P({ ...o, colorMode: 'PITCH' }), tracks, 1.5)[0].color, '#000000');
  assert.equal(keyHallColumns(P({ ...o, colorMode: 'VELOCITY' }), tracks, 1.5)[0].color, '#ffffff');
  assert.equal(keyHallColumns(P({ ...o, colorMode: 'SOLID' }), tracks, 1.5)[0].color, '#000000');
});

test('tất định; im lặng không vẽ khi minLen 0, vẽ cột lặng không mũ khi minLen > 0', () => {
  assert.deepEqual(draw({ copiesZ: 8, topColor: '#ffffff' }), draw({ copiesZ: 8, topColor: '#ffffff' }));
  assert.equal(draw({ copiesZ: 8 }, 6).length, 0);
  const quiet = rects({ minLen: 4, topColor: '#ffffff' }, 6);
  assert.deepEqual(quiet.map((r) => r.h), [4, 4, 4, 4]);
});

test('soi gương: cột đối xứng quanh đường giữa, mũ ở cả hai đầu', () => {
  const r = rects({ mirrorY: true });
  assert.equal(r.length, 2);
  for (const c of r) assert.ok(Math.abs(c.y + c.h / 2 - 100) < 1e-9);
  assert.equal(r[0].h, 200);
  assert.equal(rects({ mirrorY: true, topColor: '#ffffff' }).length, 6);
  assert.equal(rects({ topColor: '#ffffff' }).length, 4);
});

test('số bản sao: bản xa vẽ trước, nhỏ và mờ dần, nằm trong khung', () => {
  const r = rects({ copiesZ: 5, depthScale: 0.8, depthFade: 0.5, vanishX: 0.5, vanishY: 0, glow: 1 });
  assert.equal(r.length, 10);
  assert.ok(r[0].w < r[8].w && r[0].alpha < r[8].alpha);
  assert.equal(r[8].alpha, 1);
  assert.ok(Math.abs(r[0].w - 70 * 0.8 ** 4) < 1e-9);
  assert.equal(r.filter((q) => q.glowBlur > 0).length, 2);
  for (const o of [{ vanishX: 0, vanishY: 1 }, { vanishX: 1, vanishY: 0 }, { mirrorY: true, vanishY: 0.5 }])
    for (const q of rects({ ...o, copiesZ: 24, topColor: '#ffffff', minLen: 10 })) assert.ok(q.x >= -1e-9 && q.y >= -1e-9 && q.x + q.w <= 400 + 1e-9 && q.y + q.h <= 200 + 1e-9);
});

test('wireframe: cột chỉ có viền (đường kín, không tô)', () => {
  const out = draw({ wireframe: true }) as Primitive[];
  assert.equal(out.length, 2);
  assert.ok(out.every((q) => q.kind === 'poly' && q.closed && q.fill === '' && q.width > 0));
});

test('loại widget: thêm được, mặc định có chiều sâu, kẹp giá trị, preset cũ di trú không cảnh báo lạ', () => {
  assert.ok((ADDABLE_WIDGETS as readonly string[]).includes('KEY_HALL'));
  assert.deepEqual(widgetDefaults('KEY_HALL'), { ...DEFAULT_KEY_HALL });
  assert.equal(DEFAULT_KEY_HALL.copiesZ, 8);
  const w = createWidget(defaultScene('16:9'), 'KEY_HALL');
  assert.ok(layoutFrame({ ...defaultScene('16:9'), widgets: [w] }, derived, ast, 1.5)[0].prims.length > 0);
  const run = (schemaVersion: string, properties: Record<string, unknown>) => sanitizeScene({ schemaVersion, canvas: {}, widgets: [{ id: 'k', type: 'KEY_HALL', layout: { x: 0, y: 0, width: 400, height: 200 }, properties }] });
  const bad = run(SCENE_SCHEMA_VERSION, { copiesZ: 99, depthScale: 2, vanishX: -1, barWidth: 0, topColor: 'red', pitchMin: 90, pitchMax: 40 }).scene.widgets[0].properties as KeyHallProps;
  assert.deepEqual([bad.copiesZ, bad.depthScale, bad.vanishX, bad.barWidth, bad.topColor, bad.pitchMin, bad.pitchMax], [24, 0.98, 0, 0.1, '#ffffff', 40, 90]);
  assert.deepEqual(run('0.18.0', {}).warnings.map((x) => x.code), ['WARN_PRESET_MIGRATED']);
});
