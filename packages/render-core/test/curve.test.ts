// T-143 Đường cong: mọi phương trình cho điểm hữu hạn trong khung, tất định, nguồn hợp âm đổi hình và chuyển liên tục, breathe, di trú.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeScene, layoutFrame, createWidget, defaultScene, ADDABLE_WIDGETS, widgetDefaults, SCENE_SCHEMA_VERSION, CURVE_EQUATIONS, CURVE_PARAMS,
  chordFigure, analyzeMono, type PolyPrim, type Derived } from '../src/index.ts';
import { synthAst, derivedOf } from './helpers.ts';

// 120 BPM: C trưởng 1–2 s, im lặng, La thứ 3–4 s, rồi đổi liền sang quãng năm lúc 4 s và quãng bốn lúc 4,1 s.
const ast = synthAst({ duration: 8, tracks: [{ name: 'Keys', color: '#ff0000', notes: [
  [60, 2, 2, 100], [64, 2, 2, 100], [67, 2, 2, 100],
  [57, 6, 2, 100], [60, 6, 2, 100], [64, 6, 2, 100],
  [60, 8, 0.2, 100], [67, 8, 0.2, 100],
  [60, 8.2, 2, 100], [65, 8.2, 2, 100],
] }] });
const derived = derivedOf(ast);
const W = 600, H = 300;
type Obj = Record<string, unknown>;
function draw(properties: Obj, t = 1.5, d: Derived = derived): PolyPrim[] {
  const { scene, warnings } = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'w', type: 'CURVE', layout: { x: 0, y: 0, width: W, height: H }, properties }] });
  assert.deepEqual(warnings, []);
  return layoutFrame(scene, d, ast, t).flatMap((x) => x.prims) as PolyPrim[];
}
const pts = (p: Obj, t?: number) => draw({ breathe: 0, samples: 200, ...p }, t).flatMap((x) => x.pts);
const maxDiff = (a: number[], b: number[]) => { assert.equal(a.length, b.length); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); };

test('mọi phương trình: điểm hữu hạn, nằm trong khung (cả khi xoay), tất định, đổi tham số đang dùng thì đổi hình', () => {
  for (const equation of CURVE_EQUATIONS) {
    for (const over of [{}, { rotateSpeed: 37 }, { c1: 24, c2: 0.1, c3: 1, c4: 1 }, { c1: 3, c2: 3, c3: 0, c4: 0, samples: 64 }]) {
      const out = draw({ equation, ...over }, 2.7);
      assert.ok(out.length > 0, equation);
      for (const p of out) p.pts.forEach((v, i) => assert.ok(Number.isFinite(v) && v >= -1e-6 && v <= (i % 2 ? H : W) + 1e-6, `${equation} ${JSON.stringify(over)}: ${v}`));
    }
    assert.deepEqual(draw({ equation }, 2.7), draw({ equation }, 2.7));
    for (const k of CURVE_PARAMS[equation]) assert.notDeepEqual(pts({ equation, [k]: k < 'c3' ? 7 : 0.9 }), pts({ equation }), `${equation}.${k}`);
  }
});

test('bảng just intonation: hợp âm → a:b và số cánh (trùng lớp cao độ tính một)', () => {
  assert.deepEqual(chordFigure([60, 64, 67]), { a: 6, b: 5, petals: 3 });
  assert.deepEqual(chordFigure([57, 60, 64, 69]), { a: 5, b: 4, petals: 3 });
  assert.deepEqual(chordFigure([48, 55, 60]), { a: 3, b: 2, petals: 2 });
  assert.deepEqual(chordFigure([60, 72]), { a: 1, b: 1, petals: 1 });
  const wide = chordFigure([60, 61, 71]); assert.ok(wide.a <= 24 && wide.b <= 24);
});

test('CHORD: theo hợp âm đang vang, giữ khi im lặng, theo c1…c4 trước nốt đầu', () => {
  for (const equation of ['LISSAJOUS', 'HARMONOGRAPH', 'ROSE']) {
    const p = { equation, source: 'CHORD', morphMs: 200 };
    assert.deepEqual(pts(p, 0.5), pts({ equation }, 0.5), 'trước nốt đầu');
    assert.notDeepEqual(pts(p, 1.5), pts({ equation }, 1.5));
    assert.deepEqual(pts(p, 2.5), pts(p, 1.9), 'im lặng giữ hình');
  }
  const L = { equation: 'LISSAJOUS', source: 'CHORD' };
  assert.deepEqual(pts(L, 1.5), pts({ equation: 'LISSAJOUS', c1: 6, c2: 5 }));
  assert.deepEqual(pts(L, 3.5), pts({ equation: 'LISSAJOUS', c1: 5, c2: 4 }));
  assert.deepEqual(pts({ equation: 'ROSE', source: 'CHORD' }, 1.5), pts({ equation: 'ROSE', c1: 3 }));
  // phương trình khác bỏ qua source
  assert.deepEqual(pts({ equation: 'SPIRAL', source: 'CHORD' }), pts({ equation: 'SPIRAL' }));
});

test('CHORD: chuyển hình liên tục tại ranh giới, kể cả khi đổi tiếp lúc đang chuyển', () => {
  const p = { equation: 'LISSAJOUS', source: 'CHORD', morphMs: 400 };
  for (const t of [1, 3, 3.4, 4, 4.1, 4.5]) assert.ok(maxDiff(pts(p, t - 1e-5), pts(p, t + 1e-5)) < 0.1, `giật tại ${t}`);
  const mid = pts(p, 3.2);
  assert.ok(maxDiff(mid, pts(p, 2.9)) > 1 && maxDiff(mid, pts(p, 3.6)) > 1, 'giữa chừng khác cả hai đầu');
});

test('breathe: BEAT co giữa hai phách; LOUDNESS không có âm thanh thì không đổi gì; nét đứt chạy theo t', () => {
  const width = (o: Obj, t: number, d?: Derived) => { const q = draw(o, t, d)[0].pts, xs = q.filter((_, i) => !(i % 2)); return Math.max(...xs) - Math.min(...xs); };
  assert.ok(width({ breathe: 1, breatheSource: 'BEAT' }, 1) > width({ breathe: 1, breatheSource: 'BEAT' }, 1.4) + 10);
  assert.deepEqual(draw({ breathe: 1, breatheSource: 'LOUDNESS' }), draw({ breathe: 0 }));
  const quiet = { ...derived, audio: { features: analyzeMono(new Float32Array(16000 * 3), 16000), offsetSec: 0 } };
  assert.ok(width({ breathe: 1, breatheSource: 'LOUDNESS' }, 1, quiet) < width({ breathe: 0 }, 1) - 10);
  const dashed = { stroke: { dash: [10, 6] }, dashSpeed: 20 };
  assert.deepEqual([draw(dashed, 1)[0].dashOffset, draw(dashed, 2)[0].dashOffset], [-20, -40]);
  assert.equal(draw({ trim: { start: 0, end: 0 } }).length, 0);
});

test('thêm được từ menu và preset cũ đọc được', () => {
  assert.ok((ADDABLE_WIDGETS as readonly string[]).includes('CURVE'));
  const w = createWidget(defaultScene('16:9'), 'CURVE');
  assert.deepEqual(w.properties, widgetDefaults('CURVE'));
  assert.deepEqual(sanitizeScene({ schemaVersion: '0.19.0', canvas: {}, widgets: [] }).warnings.map((x) => x.code), ['WARN_PRESET_MIGRATED']);
});
