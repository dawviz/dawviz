// Lớp Hình (SHAPE, D-74, T-134): hình dựng sẵn, đường tự do Bézier, cắt nét, gradient, phát sáng, lặp; đọc preset; animate theo nhạc.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SHAPE, SHAPE_KINDS, shapePrims, shapeContours, trimContour, flattenPath, sanitizeScene, SCENE_SCHEMA_VERSION, layoutFrame, animatablePaths, type PolyPrim, type ShapeProps } from '../src/index.ts';
import { derivedOf, synthAst } from './helpers.ts';

const P = (o: Partial<ShapeProps> = {}): ShapeProps => ({ ...DEFAULT_SHAPE, ...o });
const inBox = (pts: readonly number[], W: number, H: number) => pts.every((v, i) => v >= -1e-6 && v <= (i % 2 ? H : W) + 1e-6);
const len = (pts: readonly number[]) => { let s = 0; for (let i = 2; i < pts.length; i += 2) s += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]); return s; };
const near = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≉ ${b}`);
const SQ = { d: [0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1], closed: true }; // hình vuông bằng 4 điểm, tay nắm trùng điểm

test('mỗi loại hình cho điểm hữu hạn trong hộp; đa giác/sao đúng số đỉnh; đường thẳng hở; PATH theo toạ độ chuẩn hoá', () => {
  for (const kind of SHAPE_KINDS) for (const c of shapeContours(P({ kind, paths: [SQ] }), 0, 0, 200, 100)) assert.ok(c.pts.every(Number.isFinite) && inBox(c.pts, 200, 100), kind);
  assert.equal(shapeContours(P({ kind: 'POLYGON', sides: 5 }), 0, 0, 100, 100)[0].pts.length, 10);
  assert.equal(shapeContours(P({ kind: 'STAR', sides: 5 }), 0, 0, 100, 100)[0].pts.length, 20);
  assert.equal(shapeContours(P({ kind: 'LINE' }), 0, 0, 100, 100)[0].closed, false);
  const sq = flattenPath(SQ, 10, 20, 100, 50);
  near(sq[0], 10); near(sq[1], 20); near(len(sq), 300); // khép kín: 100 + 50 + 100 + 50
});

test('cắt nét: end 0,5 = nửa độ dài; đường kín có offset quấn qua điểm đầu thành hai đoạn; start ≥ end không vẽ', () => {
  const c = { pts: [0, 0, 100, 0, 100, 100, 0, 100], closed: true }; // chu vi 400
  near(len(trimContour(c, 0, 0.5, 0)[0].pts), 200);
  const wrap = trimContour(c, 0, 0.5, 0.75);
  assert.equal(wrap.length, 2); near(len(wrap[0].pts) + len(wrap[1].pts), 200);
  assert.deepEqual(trimContour(c, 0.4, 0.4, 0), []);
  assert.equal(trimContour(c, 0, 1, 0)[0], c, 'không cắt thì giữ nguyên');
  const open = { pts: [0, 0, 100, 0], closed: false };
  near(len(trimContour(open, 0.25, 0.75, 0.5)[0].pts), 50, 1e-6); // đường hở không quấn: offset bỏ qua
});

test('nét, gradient, phát sáng, lặp; thanh tiến độ = chữ nhật cắt nét theo tiến độ bài', () => {
  const s = shapePrims(P({ fill: { color: '', gradient: { kind: 'linear', angle: 0, stops: [{ at: 0, color: '#ff0000' }, { at: 1, color: '#0000ff' }] } }, stroke: { ...DEFAULT_SHAPE.stroke, width: 3, color: '#ffffff', cap: 'square', join: 'bevel', dash: [6, 4] } }), 100, 100)[0] as PolyPrim;
  assert.ok(s.fillGradient && s.fillGradient.stops.length === 2); assert.equal(s.width, 3); assert.equal(s.cap, 'square'); assert.equal(s.join, 'bevel'); assert.deepEqual(s.dash, [6, 4]);
  const glow = shapePrims(P({ glow: 0.5, glowRadius: 20, stroke: { ...DEFAULT_SHAPE.stroke, width: 2, color: '#ff0000' } }), 100, 100)[0] as PolyPrim;
  assert.equal(glow.glowColor, '#ff0000'); assert.equal(glow.glowBlur, 10);
  assert.ok(Math.min(...glow.pts) >= 11 - 1e-6 && Math.max(...glow.pts) <= 89 + 1e-6, 'thu vào độ toả + nửa nét');
  assert.equal(shapePrims(P({ repeat: 'GRID', cols: 4, rows: 3 }), 400, 300).length, 12);
  assert.ok((shapePrims(P({ repeat: 'RADIAL', count: 6, kind: 'STAR' }), 400, 400) as PolyPrim[]).every((p) => inBox(p.pts, 400, 400)));
  const r = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 'bar', type: 'SHAPE', layout: { x: 0, y: 0, width: 800, height: 20 },
    properties: { kind: 'LINE', fill: { color: '' }, stroke: { width: 8, color: '#ffffff' } }, animate: { 'trim.end': { bind: 'progress', from: [0, 1], to: [0, 1] } } }] });
  assert.deepEqual(r.warnings, []);
  const ast = synthAst({ duration: 20 }), d = derivedOf(ast);
  const w = (t: number) => len((layoutFrame(r.scene, d, ast, t)[0].prims[0] as PolyPrim).pts);
  near(w(5) / 800, 5 / d.index.duration, 0.01); assert.ok(w(15) > w(5));
});

test('preset: kẹp giá trị, đường PATH sai bị bỏ kèm cảnh báo; thuộc tính lồng (fill.color, stroke.width, trim.end) animate được; binding đổi hình vẽ', () => {
  const r = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 's', type: 'SHAPE', layout: { x: 0, y: 0, width: 300, height: 300 },
    properties: { kind: 'STAR', sides: 99, glow: 2, fill: { color: 'đỏ' }, paths: [{ d: [1, 2, 3], closed: true }, SQ] }, animate: { glow: { bind: 'note.hit', from: [0, 1], to: [0, 1] } } }] });
  const p = r.scene.widgets[0].properties as ShapeProps;
  assert.equal(p.kind, 'STAR'); assert.equal(p.sides, 24); assert.equal(p.glow, 1); assert.equal(p.fill.color, DEFAULT_SHAPE.fill.color); assert.equal(p.paths.length, 1);
  assert.ok(r.warnings.length >= 3);
  const paths = animatablePaths('SHAPE');
  for (const k of ['glow', 'stroke.width', 'fill.color', 'trim.end', 'trim.offset', 'innerRatio']) assert.ok(paths.has(k), k);
  const ast = synthAst({ duration: 20 }), d = derivedOf(ast);
  const blur = (t: number) => ((layoutFrame(r.scene, d, ast, t)[0].prims[0] as PolyPrim).glowBlur ?? 0);
  assert.ok(blur(0.25) > blur(19), `${blur(0.25)} vs ${blur(19)}`);
});
