// Widget Hình (SHAPE, VISUAL-LAYERS §2): điểm của từng loại hình, lặp lưới/toả tròn, phát sáng; đọc preset; animate theo nhạc.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SHAPE, SHAPE_KINDS, shapePrims, shapePts, sanitizeScene, SCENE_SCHEMA_VERSION, layoutFrame, animatablePaths, type PolyPrim, type ShapeProps } from '../src/index.ts';
import { derivedOf, synthAst } from './helpers.ts';

const P = (o: Partial<ShapeProps> = {}): ShapeProps => ({ ...DEFAULT_SHAPE, ...o });
const inBox = (pts: readonly number[], W: number, H: number) => pts.every((v, i) => v >= -1e-6 && v <= (i % 2 ? H : W) + 1e-6);

test('mỗi loại hình cho điểm hữu hạn, nằm trong hộp; đa giác/sao đúng số đỉnh; vòng có lỗ; đường và cung là nét hở', () => {
  for (const shape of SHAPE_KINDS) {
    const g = shapePts(P({ shape }), 0, 0, 200, 100);
    assert.ok(g.pts.every(Number.isFinite) && inBox(g.pts, 200, 100), shape);
  }
  assert.equal(shapePts(P({ shape: 'POLYGON', sides: 5 }), 0, 0, 100, 100).pts.length, 10);
  assert.equal(shapePts(P({ shape: 'STAR', sides: 5 }), 0, 0, 100, 100).pts.length, 20);
  assert.ok(shapePts(P({ shape: 'RING' }), 0, 0, 100, 100).holes);
  assert.equal(shapePts(P({ shape: 'LINE' }), 0, 0, 100, 100).closed, false);
  assert.equal(shapePts(P({ shape: 'ARC' }), 0, 0, 100, 100).closed, false);
});

test('lặp: lưới cols × rows hình; quanh tâm count hình; phát sáng lấy màu viền rồi tới màu tô', () => {
  assert.equal(shapePrims(P({ repeat: 'GRID', cols: 4, rows: 3 }), 400, 300).length, 12);
  const rad = shapePrims(P({ repeat: 'RADIAL', count: 6, shape: 'STAR' }), 400, 400) as PolyPrim[];
  assert.equal(rad.length, 6);
  assert.ok(rad.every((p) => inBox(p.pts, 400, 400)), 'bản quay quanh tâm vẫn trong khung vuông');
  const glow = shapePrims(P({ glow: 0.5, glowRadius: 20, strokeColor: '#ff0000' }), 100, 100)[0] as PolyPrim;
  assert.equal(glow.glowColor, '#ff0000'); assert.equal(glow.glowBlur, 10);
  assert.ok(Math.min(...glow.pts) >= 10 - 1e-6 && Math.max(...glow.pts) <= 90 + 1e-6, 'thu vào một khoảng bằng độ toả');
  assert.equal((shapePrims(P({ glow: 1 }), 100, 100)[0] as PolyPrim).glowColor, DEFAULT_SHAPE.fillColor);
  assert.equal((shapePrims(P(), 100, 100)[0] as PolyPrim).glowColor, undefined);
});

test('preset: đọc và kẹp; thuộc tính số/màu animate được; binding theo nhạc đổi hình vẽ', () => {
  const r = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 's', type: 'SHAPE', layout: { x: 0, y: 0, width: 300, height: 300 },
    properties: { shape: 'STAR', sides: 99, glow: 2, fillColor: 'đỏ' }, animate: { glow: { bind: 'note.hit', from: [0, 1], to: [0, 1] } } }] });
  const p = r.scene.widgets[0].properties as ShapeProps;
  assert.equal(p.shape, 'STAR'); assert.equal(p.sides, 24); assert.equal(p.glow, 1); assert.equal(p.fillColor, DEFAULT_SHAPE.fillColor);
  assert.ok(r.warnings.length >= 2);
  const paths = animatablePaths('SHAPE');
  for (const k of ['glow', 'strokeWidth', 'fillColor', 'inner', 'arcSweep']) assert.ok(paths.has(k), k);
  const ast = synthAst({ duration: 20 }), d = derivedOf(ast);
  const blur = (t: number) => ((layoutFrame(r.scene, d, ast, t)[0].prims[0] as PolyPrim).glowBlur ?? 0);
  assert.ok(blur(0.25) > blur(19), `${blur(0.25)} vs ${blur(19)}`);
});
