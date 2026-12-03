// Bút/Cọ (T-135): làm gọn nét, khớp Bézier, đặt khung vừa nét và quy đổi qua lại với đường chuẩn hoá của lớp Hình.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SHAPE, flattenPath, shapeInset, type ShapeProps } from '@dawviz/render-core';
import { brushPath, canAppendTo, corner, dragHandles, fitPaths, layerPaths, moveAnchor, rdp, refit, smoothAnchors, spectrumPathOf, svgPath } from './penPath.ts';
import { DEFAULT_BRIGHTNESS, widgetDefaults, type WidgetSpec } from '@dawviz/render-core';
import * as C from './commands.ts';
import { sceneForStyle, videoStyleBase } from './videoScenes.ts';

const look = (width: number, glow = 0): ShapeProps => ({ ...DEFAULT_SHAPE, kind: 'PATH', stroke: { ...DEFAULT_SHAPE.stroke, width, color: '#fff' }, glow, glowRadius: 10 } as ShapeProps);

test('rdp: bỏ điểm thẳng hàng, giữ góc và hai đầu', () => {
  const line = Array.from({ length: 11 }, (_, i) => ({ x: i * 10, y: 0 }));
  assert.deepEqual(rdp(line, 1), [{ x: 0, y: 0 }, { x: 100, y: 0 }]);
  const elbow = [...line, ...Array.from({ length: 10 }, (_, i) => ({ x: 100, y: (i + 1) * 10 }))];
  assert.deepEqual(rdp(elbow, 1), [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }]);
});

test('smoothAnchors: đường hở không có tay nắm ở hai đầu; tay nắm giữa = ±(sau − trước)/6', () => {
  const a = smoothAnchors([{ x: 0, y: 0 }, { x: 60, y: 30 }, { x: 120, y: 0 }], false);
  assert.deepEqual(a[0], corner({ x: 0, y: 0 }));
  assert.deepEqual([a[1].inX, a[1].inY, a[1].outX, a[1].outY], [40, 30, 80, 30]);
  const c = smoothAnchors([{ x: 0, y: 0 }, { x: 60, y: 0 }, { x: 30, y: 60 }], true);
  assert.notDeepEqual([c[0].inX, c[0].inY], [0, 0]);
});

test('brushPath: nét quá ngắn → null; nét gần khép (đầu ≈ cuối) thành đường kín', () => {
  assert.equal(brushPath([{ x: 0, y: 0 }, { x: 1, y: 1 }], 2), null);
  const circle = Array.from({ length: 64 }, (_, i) => ({ x: 100 + 50 * Math.cos(i / 63 * 2 * Math.PI), y: 100 + 50 * Math.sin(i / 63 * 2 * Math.PI) }));
  const p = brushPath(circle, 2)!;
  assert.equal(p.closed, true); assert.ok(p.anchors.length >= 6 && p.anchors.length < 40, String(p.anchors.length));
  const open = brushPath(Array.from({ length: 30 }, (_, i) => ({ x: i * 5, y: Math.sin(i / 4) * 20 })), 1)!;
  assert.equal(open.closed, false);
});

test('fitPaths → layerPaths: khung vừa nét (nới nửa độ dày nét), quy đổi ngược trùng toạ độ cũ; Render Core vẽ đúng chỗ', () => {
  const p = { anchors: smoothAnchors([{ x: 100, y: 200 }, { x: 300, y: 260 }, { x: 500, y: 200 }], false), closed: false };
  const L = look(8), f = fitPaths([p], L)!;
  assert.equal(shapeInset(L), 4);
  assert.ok(f.box.x <= 96 && f.box.y <= 196);
  const back = layerPaths({ ...f.box }, { ...L, paths: f.paths })[0];
  for (const [a, b] of back.anchors.map((q, i) => [q, p.anchors[i]] as const)) for (const k of ['x', 'y', 'inX', 'inY', 'outX', 'outY'] as const) assert.ok(Math.abs(a[k] - b[k]) < 0.01, k);
  // Render Core: điểm đầu của đường đã chia nhỏ (toạ độ trong widget + khoảng thu) trùng điểm đầu đã vẽ.
  const inset = Math.min(shapeInset(L), Math.min(f.box.width, f.box.height) / 4);
  const pts = flattenPath(f.paths[0], inset, inset, f.box.width - 2 * inset, f.box.height - 2 * inset);
  assert.ok(Math.abs(f.box.x + pts[0] - 100) < 0.01 && Math.abs(f.box.y + pts[1] - 200) < 0.01);
});

test('fitPaths: đường thẳng ngang (cao 0) vẫn có khung tối thiểu, không chia cho 0', () => {
  const f = fitPaths([{ anchors: [corner({ x: 0, y: 50 }), corner({ x: 100, y: 50 })], closed: false }], look(2))!;
  assert.ok(f.box.height >= 4); assert.ok(f.paths[0].d.every(Number.isFinite));
  assert.ok(f.paths[0].d.every((v) => v >= 0 && v <= 1));
});

test('refit: thêm đường ra ngoài khung thì khung nới ra, đường cũ giữ nguyên vị trí trên khung hình', () => {
  const L = look(4), p1 = { anchors: [corner({ x: 100, y: 100 }), corner({ x: 200, y: 150 })], closed: false };
  const f = fitPaths([p1], L)!, layout = { ...f.box, rotation: 0, anchor: { x: 0.5, y: 0.5 } };
  const p2 = { anchors: [corner({ x: 400, y: 300 }), corner({ x: 450, y: 320 })], closed: false };
  const r = refit(layout, { ...L, paths: f.paths }, [...layerPaths(layout, { ...L, paths: f.paths }), p2])!;
  assert.ok(r.layout.width > layout.width && r.layout.height > layout.height);
  const again = layerPaths(r.layout, { ...L, paths: r.paths });
  assert.ok(Math.abs(again[0].anchors[0].x - 100) < 0.01 && Math.abs(again[1].anchors[1].y - 320) < 0.01);
});

test('canAppendTo: chỉ lớp Hình PATH không xoay, vị trí/cỡ không có hoạt hình', () => {
  const base = { type: 'SHAPE', layout: { x: 0, y: 0, width: 10, height: 10, rotation: 0, anchor: { x: 0.5, y: 0.5 } }, properties: { kind: 'PATH' } };
  assert.equal(canAppendTo(base), true);
  assert.equal(canAppendTo({ ...base, properties: { kind: 'RECT' } }), false);
  assert.equal(canAppendTo({ ...base, layout: { ...base.layout, rotation: 5 } }), false);
  assert.equal(canAppendTo({ ...base, animate: { 'layout.x': {} } }), false);
  assert.equal(canAppendTo({ ...base, animate: { scale: {} } }), false);
  assert.equal(canAppendTo({ ...base, parent: 'p' }), false);
  assert.equal(canAppendTo({ ...base, animate: { opacity: {} } }), true);
});

test('Bút: kéo tay nắm đối xứng; sửa điểm: kéo neo dời cả tay nắm, kéo tay nắm (Alt = tự do)', () => {
  const a = dragHandles(corner({ x: 10, y: 10 }), { x: 20, y: 10 });
  assert.deepEqual([a.inX, a.inY, a.outX, a.outY], [0, 10, 20, 10]);
  const m = moveAnchor(a, 'anchor', { x: 15, y: 15 });
  assert.deepEqual([m.x, m.inX, m.outX, m.outY], [15, 5, 25, 15]);
  assert.deepEqual([moveAnchor(a, 'in', { x: 10, y: 0 }).outY], [20]);
  assert.deepEqual([moveAnchor(a, 'in', { x: 10, y: 0 }, true).outX], [20]);
  assert.match(svgPath({ anchors: [a, corner({ x: 50, y: 50 })], closed: true }), /^M10 10C20 10 50 50 50 50C50 50 0 10 10 10Z$/);
});

test('T-53 spectrumPathOf: đường của lớp Hình PATH → đường nền chuẩn hoá theo cả khung lớp, cùng vị trí trên khung hình; lớp không dùng được → null', () => {
  const L = look(6, 1), p1 = { anchors: [corner({ x: 100, y: 300 }), { x: 300, y: 120, inX: 250, inY: 140, outX: 350, outY: 100 }, corner({ x: 500, y: 260 })], closed: false };
  const f = fitPaths([p1], L)!, layout = { ...f.box, rotation: 15, anchor: { x: 0.5, y: 0.5 } };
  const w = { type: 'SHAPE', layout, properties: { ...L, paths: [{ d: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5], closed: false }, ...f.paths] } }; // đường một điểm bị bỏ qua
  const r = spectrumPathOf(w)!;
  assert.deepEqual(r.layout, layout); assert.notEqual(r.layout.anchor, layout.anchor);
  assert.equal(r.path.d.length, 18); assert.equal(r.path.closed, false);
  // điểm neo về lại đúng toạ độ thiết kế khi đặt vào cả khung (Phổ tần không thu vào)
  const back = (i: number) => [layout.x + r.path.d[i] * layout.width, layout.y + r.path.d[i + 1] * layout.height];
  for (const [i, a] of [[0, p1.anchors[0]], [6, p1.anchors[1]], [12, p1.anchors[2]]] as const) { const [x, y] = back(i); assert.ok(Math.abs(x - a.x) < 0.01 && Math.abs(y - a.y) < 0.01, `${x},${y}`); }
  assert.equal(spectrumPathOf({ ...w, properties: { ...L, kind: 'ELLIPSE', paths: f.paths } }), null);
  assert.equal(spectrumPathOf({ ...w, properties: { ...L, paths: [] } }), null);
  assert.equal(spectrumPathOf({ ...w, type: 'TEXT' }), null);
});

test('T-53 lệnh spectrumPathFromShape: chép đường + khung, bật hình Đường vẽ, một bước hoàn tác; sai loại thì không làm gì', () => {
  const L = look(0), f = fitPaths([{ anchors: [corner({ x: 100, y: 100 }), corner({ x: 400, y: 200 })], closed: false }], L)!;
  const shape = { id: 'sh', type: 'SHAPE', zIndex: 1, visible: true, layout: { ...f.box, rotation: 0, anchor: { x: 0.5, y: 0.5 } }, trackMappingMode: 'ALL', assignedTrackIndices: [], properties: { ...L, paths: f.paths } } as unknown as WidgetSpec;
  const sp = { id: 'sp', type: 'AUDIO_SPECTRUM', zIndex: 2, visible: true, layout: { x: 0, y: 0, width: 960, height: 240, rotation: 0, anchor: { x: 0.5, y: 0.5 } }, trackMappingMode: 'ALL', assignedTrackIndices: [], properties: widgetDefaults('AUDIO_SPECTRUM') } as unknown as WidgetSpec;
  const base = sceneForStyle('paper', { base: videoStyleBase('paper'), tracks: {} }, {});
  const d: C.Doc = { videoStyle: 'paper', scene: { ...base, widgets: [...base.widgets, shape, sp] }, brightness: { a: { ...DEFAULT_BRIGHTNESS } }, order: ['a'], hidden: [], solo: [] } as C.Doc;
  const cmd = C.spectrumPathFromShape(d, 'sp', 'sh')!;
  assert.ok(cmd); assert.equal(cmd.label, 'web.cmd.spectrumPath');
  const after = cmd.redo(d), w = after.scene.widgets.find((x) => x.id === 'sp')!, P = w.properties as Record<string, unknown>;
  assert.equal(P.shape, 'PATH'); assert.deepEqual(P.path, spectrumPathOf(shape)!.path); assert.deepEqual(w.layout, shape.layout);
  assert.deepEqual(cmd.undo(after).scene.widgets.find((x) => x.id === 'sp'), sp);
  assert.equal(C.spectrumPathFromShape(d, 'sh', 'sp'), null); assert.equal(C.spectrumPathFromShape(d, 'sp', 'nope'), null);
});
