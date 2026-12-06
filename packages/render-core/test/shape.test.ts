// Lớp Hình (SHAPE, D-74, T-134): hình dựng sẵn, đường tự do Bézier, cắt nét, gradient, phát sáng, lặp; đọc preset; animate theo nhạc.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SHAPE, SHAPE_KINDS, shapePrims, shapeContours, trimContour, flattenPath, sanitizeScene, SCENE_SCHEMA_VERSION, layoutFrame, renderFrame, animatablePaths, roundCorners, repeaterCopies, MAX_REPEATER_COPIES, type PolyPrim, type ShapeProps } from '../src/index.ts';
import { derivedOf, recCtx, synthAst } from './helpers.ts';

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
  for (const k of ['glow', 'stroke.width', 'fill.color', 'trim.start', 'trim.end', 'trim.offset', 'innerRatio']) assert.ok(paths.has(k), k);
  const ast = synthAst({ duration: 20 }), d = derivedOf(ast);
  const blur = (t: number) => ((layoutFrame(r.scene, d, ast, t)[0].prims[0] as PolyPrim).glowBlur ?? 0);
  assert.ok(blur(0.25) > blur(19), `${blur(0.25)} vs ${blur(19)}`);
});

// D-81 phần A (T-162, lược đồ 0.16.0): dời nét đứt, bo góc Đa giác/Sao/Đường kín, Repeater.
const W1 = (properties: Record<string, unknown>, animate?: Record<string, unknown>) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id: 's', type: 'SHAPE', layout: { x: 0, y: 0, width: 400, height: 400 }, properties, ...(animate ? { animate } : {}) }] });
const centroid = (pts: readonly number[]) => { let x = 0, y = 0; const n = pts.length >> 1; for (let i = 0; i < n; i++) { x += pts[2 * i]; y += pts[2 * i + 1]; } return [x / n, y / n]; };

test('dời nét đứt: stroke.dashOffset vào PolyPrim (chỉ khi có nét đứt), animate được, renderFrame đặt lineDashOffset rồi trả về 0', () => {
  const stroke = { ...DEFAULT_SHAPE.stroke, width: 2, color: '#ffffff', dash: [6, 4], dashOffset: 5 };
  assert.equal((shapePrims(P({ stroke }), 100, 100)[0] as PolyPrim).dashOffset, 5);
  assert.equal((shapePrims(P({ stroke: { ...stroke, dash: [] } }), 100, 100)[0] as PolyPrim).dashOffset, undefined, 'nét liền: không dời');
  assert.equal((shapePrims(P({ stroke: { ...stroke, dashOffset: 0 } }), 100, 100)[0] as PolyPrim).dashOffset, undefined);
  assert.ok(animatablePaths('SHAPE').has('stroke.dashOffset'));
  const r = W1({ kind: 'RECT', stroke: { width: 2, color: '#ffffff', dash: [6, 4] } }, { 'stroke.dashOffset': { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 10 }, value: 100 }] } });
  assert.deepEqual(r.warnings, []);
  const ast = synthAst({ duration: 20 }), d = derivedOf(ast);
  near((layoutFrame(r.scene, d, ast, 5)[0].prims[0] as PolyPrim).dashOffset!, 50, 1e-6);
  const rec = recCtx();
  renderFrame(r.scene, d, ast, 5, { ctx: rec.ctx, width: 400, height: 400 }, 1);
  const i = rec.log.indexOf('lineDashOffset=50');
  assert.ok(i > 0 && rec.log.indexOf('lineDashOffset=0') > i, 'đặt rồi trả về');
  const old = recCtx(); renderFrame(W1({ kind: 'RECT', stroke: { width: 2, color: '#ffffff', dash: [6, 4] } }).scene, d, ast, 5, { ctx: old.ctx, width: 400, height: 400 }, 1);
  assert.equal(old.log.some((l) => l.startsWith('lineDashOffset')), false, 'preset cũ: chuỗi lệnh như trước');
  const big = W1({ stroke: { dashOffset: 1e9 } });
  assert.equal((big.scene.widgets[0].properties as ShapeProps).stroke.dashOffset, 100000); assert.ok(big.warnings.length >= 1);
});

test('bo góc: Đa giác/Sao/Đường kín bo bằng cung trong khâu dựng đường; corner 0 và chữ nhật giữ nguyên; cắt nét đo trên đường đã bo', () => {
  const sharp = shapeContours(P({ kind: 'POLYGON', sides: 5 }), 0, 0, 100, 100)[0];
  assert.deepEqual(shapeContours(P({ kind: 'POLYGON', sides: 5, corner: 0 }), 0, 0, 100, 100)[0], sharp);
  const rnd = shapeContours(P({ kind: 'POLYGON', sides: 5, corner: 10 }), 0, 0, 100, 100)[0];
  assert.equal(rnd.pts.length, 5 * 9 * 2); assert.ok(rnd.pts.every(Number.isFinite) && inBox(rnd.pts, 100, 100));
  assert.ok(len([...rnd.pts, rnd.pts[0], rnd.pts[1]]) < len([...sharp.pts, sharp.pts[0], sharp.pts[1]]));
  assert.equal(shapeContours(P({ kind: 'STAR', sides: 5, corner: 6 }), 0, 0, 100, 100)[0].pts.length, 10 * 9 * 2);
  assert.deepEqual(shapeContours(P({ kind: 'RECT', corner: 30 }), 0, 0, 100, 100), shapeContours(P({ kind: 'RECT' }), 0, 0, 100, 100), 'chữ nhật bo theo radius như cũ');
  // Vuông 100 bằng PATH (đoạn thẳng) bo 10: chu vi ≈ 400 − 8·10 + 2π·10 (cung chia 8 đoạn nên ngắn hơn chút).
  const sq = shapeContours(P({ kind: 'PATH', paths: [SQ], corner: 10 }), 0, 0, 100, 100)[0];
  const per = len([...sq.pts, sq.pts[0], sq.pts[1]]);
  near(per, 320 + 2 * Math.PI * 10, 0.3);
  const half = trimContour(sq, 0, 0.5, 0);
  near(len(half[0].pts), per / 2, 1e-6);
  // Bán kính quá lớn: đoạn tiếp tuyến kẹp ở nửa cạnh → vuông thành tròn bán kính 50.
  const circ = shapeContours(P({ kind: 'PATH', paths: [SQ], corner: 2000 }), 0, 0, 100, 100)[0];
  near(len([...circ.pts, circ.pts[0], circ.pts[1]]), 2 * Math.PI * 50, 1);
  assert.deepEqual(roundCorners([0, 0, 10, 0, 20, 0], 5), [0, 0, 10, 0, 20, 0], 'thẳng hàng: giữ nguyên');
  assert.ok(roundCorners([0, 0, 10, 0, 20, 0, 10, 0], 5).every(Number.isFinite), 'đỉnh trùng/thẳng hàng không sinh NaN');
  assert.ok(animatablePaths('SHAPE').has('corner'));
  const r = W1({ kind: 'POLYGON', corner: -5 }); assert.equal((r.scene.widgets[0].properties as ShapeProps).corner, 0);
});

test('Repeater: số bản, biến đổi tích luỹ quanh tâm bản gốc, độ đục từ đầu tới cuối, nét co theo; kẹp 64 bản cả khi animate', () => {
  const base = { kind: 'RECT' as const, radius: 0, fill: { color: '#ffffff', gradient: null }, stroke: { ...DEFAULT_SHAPE.stroke, width: 4, color: '#ff0000' }, repeat: 'REPEATER' as const };
  const R = (o: Partial<ShapeProps['repeater']>) => P({ ...base, repeater: { ...DEFAULT_SHAPE.repeater, opacityStart: 1, opacityEnd: 1, ...o } });
  assert.equal(shapePrims(R({ copies: 5 }), 400, 400).length, 5);
  const row = shapePrims(R({ copies: 3, size: 0.2, offsetX: 50, rotate: 0, scale: 100 }), 400, 400) as PolyPrim[];
  row.forEach((p, i) => { const [x, y] = centroid(p.pts); near(x, 200 + 50 * i, 1e-6); near(y, 200, 1e-6); });
  const spin = shapePrims(R({ copies: 5, size: 0.2, offsetX: 50, rotate: 90, scale: 100 }), 400, 400) as PolyPrim[];
  const cs = spin.map((p) => centroid(p.pts));
  near(cs[1][0], 250, 1e-6); near(cs[1][1], 200, 1e-6); near(cs[2][0], 250, 1e-6); near(cs[2][1], 250, 1e-6); // T² = R(180°) + dời (50,0) rồi (0,50)
  near(cs[4][0], 200, 1e-6); near(cs[4][1], 200, 1e-6); // T⁴ = đồng nhất (xoay 360°, dời khép vòng)
  const shrink = shapePrims(R({ copies: 3, rotate: 0, scale: 50 }), 400, 400) as PolyPrim[];
  assert.deepEqual(shrink.map((p) => p.width), [4, 2, 1]);
  const fade = shapePrims(R({ copies: 3, opacityStart: 1, opacityEnd: 0 }), 400, 400) as PolyPrim[];
  assert.deepEqual(fade.map((p) => p.alpha), [1, 0.5], 'bản trong suốt hẳn bị bỏ');
  assert.equal(repeaterCopies({ ...DEFAULT_SHAPE.repeater, copies: 10, scale: 0 }, 100, 100).length, 1, 'tỉ lệ 0: chỉ còn bản gốc');
  const r = W1({ ...base, repeater: { copies: 1000, rotate: 9999, scale: 100 } }, { 'repeater.copies': { keys: [{ at: { sec: 0 }, value: 500 }] }, 'repeater.rotate': { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 10 }, value: 90 }] } });
  const rp = (r.scene.widgets[0].properties as ShapeProps).repeater;
  assert.equal(rp.copies, MAX_REPEATER_COPIES); assert.equal(rp.rotate, 360); assert.ok(r.warnings.some((w) => w.details.path.endsWith('repeater.copies')));
  for (const k of ['repeater.copies', 'repeater.rotate', 'repeater.scale', 'repeater.offsetX', 'repeater.opacityEnd']) assert.ok(animatablePaths('SHAPE').has(k), k);
  const ast = synthAst({ duration: 20 }), d = derivedOf(ast);
  assert.equal(layoutFrame(r.scene, d, ast, 5)[0].prims.length, MAX_REPEATER_COPIES, 'animate vượt trần vẫn bị kẹp');
});

test('fuzz: giá trị cực đoan của bo góc, dời nét đứt, Repeater cho điểm hữu hạn và số primitive có trần', () => {
  const X = [-1e12, -1, 0, 1e-9, 0.5, 1, 3, 63, 64, 65, 1e6, 1e300, 'x', null, true];
  let seed = 7; const pick = () => X[(seed = (seed * 1103515245 + 12345) % 2147483648) % X.length];
  for (let i = 0; i < 120; i++) {
    const kind = SHAPE_KINDS[i % SHAPE_KINDS.length];
    const r = W1({ kind, sides: pick(), innerRatio: pick(), corner: pick(), paths: [SQ], stroke: { width: pick(), color: '#ffffff', dash: [4, 2], dashOffset: pick() },
      repeat: i % 2 ? 'REPEATER' : 'NONE', repeater: { copies: pick(), size: pick(), offsetX: pick(), offsetY: pick(), rotate: pick(), scale: pick(), opacityStart: pick(), opacityEnd: pick() } });
    const prims = shapePrims(r.scene.widgets[0].properties as ShapeProps, 400, 300) as PolyPrim[];
    assert.ok(prims.length <= MAX_REPEATER_COPIES, `${i}`);
    for (const p of prims) assert.ok(p.pts.every(Number.isFinite) && Number.isFinite(p.width) && (p.dashOffset === undefined || Number.isFinite(p.dashOffset)), `${i} ${kind}`);
  }
});
