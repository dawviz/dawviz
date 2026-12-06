// Nhân bản cả lớp và vệt (D-81 phần B, T-164, lược đồ 0.17.0): vị trí bản sao, stagger, vệt, trần, đọc preset, precomp, mặt nạ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeScene, layoutFrame, renderFrame, cloneInstances, staggerRanks, cloneCount, apply, DEFAULT_CLONE, DEFAULT_ECHO, MAX_EXTRA_RENDERS, MAX_CLONES, MAX_ECHOES, SCENE_SCHEMA_VERSION,
} from '../src/index.ts';
import type { SceneDocument, WidgetClone } from '../src/index.ts';
import { derivedOf, recCtx, synthAst } from './helpers.ts';

const shape = (id: string, extra: Record<string, unknown> = {}) => ({ id, type: 'SHAPE', layout: { x: 100, y: 100, width: 200, height: 100 }, properties: { kind: 'RECT', fill: { color: '#ffffff' } }, ...extra });
const read = (widgets: unknown[], comps?: unknown) => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: { designWidth: 1920, designHeight: 1080 }, widgets, ...(comps ? { comps } : {}) });
const scene = (widgets: unknown[], comps?: unknown): SceneDocument => read(widgets, comps).scene;
const ast = synthAst(), derived = derivedOf(ast);
const C = (o: Partial<WidgetClone>): WidgetClone => ({ ...DEFAULT_CLONE, ...o, stagger: { ...DEFAULT_CLONE.stagger, ...(o.stagger ?? {}) } });
const near = (a: readonly number[], b: readonly number[]) => a.every((x, i) => Math.abs(x - b[i]) < 1e-9);
const at = (m: readonly number[] | null, x: number, y: number) => (m ? apply(m as never, x, y) : [x, y]);

test('cloneInstances: GRID theo hàng (bước = cỡ lớp + khe), bản 0 không dời', () => {
  const L = cloneInstances(C({ mode: 'GRID', cols: 3, rows: 2, gapX: 10, gapY: 20 }), undefined, 200, 150, 200, 100);
  assert.equal(L.length, 6); assert.equal(L[0].m, null);
  assert.deepEqual(L.map((x) => at(x.m, 200, 150).map((v) => Math.round(v))), [[200, 150], [410, 150], [620, 150], [200, 270], [410, 270], [620, 270]]);
  assert.deepEqual(L.map((x) => [x.clone, x.count, x.echo, x.delay, x.alpha]), L.map((_, k) => [k, 6, 0, 0, 1]));
  assert.equal(cloneCount(C({ mode: 'GRID', cols: 20, rows: 20 })), MAX_CLONES);
});

test('cloneInstances: RADIAL trên vòng quanh điểm neo (0° = phía trên, chiều kim đồng hồ), orient xoay theo góc', () => {
  const L = cloneInstances(C({ mode: 'RADIAL', count: 4, radius: 100, startAngle: 0, orient: true }), undefined, 500, 500, 50, 50);
  assert.deepEqual(L.map((x) => at(x.m, 500, 500).map((v) => Math.round(v))), [[500, 400], [600, 500], [500, 600], [400, 500]]);
  assert.ok(near([L[1].m![0], L[1].m![1]], [0, 1]), 'bản 1 xoay 90°');
  const flat = cloneInstances(C({ mode: 'RADIAL', count: 4, radius: 100, orient: false }), undefined, 500, 500, 50, 50);
  assert.ok(near([flat[1].m![0], flat[1].m![1], flat[1].m![2], flat[1].m![3]], [1, 0, 0, 1]), 'không orient: không xoay');
});

test('cloneInstances: LINEAR tích luỹ (T^k quanh điểm neo), opacityEnd/scaleEnd nội suy, includeOriginal=false bỏ bản 0', () => {
  const L = cloneInstances(C({ mode: 'LINEAR', count: 4, offsetX: 50, offsetY: 0, rotate: 0, scale: 100, opacityEnd: 0.25 }), undefined, 0, 0, 10, 10);
  assert.deepEqual(L.map((x) => Math.round(at(x.m, 0, 0)[0])), [0, 50, 100, 150]);
  assert.deepEqual(L.map((x) => x.alpha), [1, 0.75, 0.5, 0.25]);
  const sp = cloneInstances(C({ mode: 'LINEAR', count: 3, offsetX: 100, rotate: 90 }), undefined, 0, 0, 10, 10);
  assert.deepEqual(sp.map((x) => at(x.m, 0, 0).map((v) => Math.round(v))), [[0, 0], [100, 0], [100, 100]], 'xoắn: dời sau khi xoay tích luỹ');
  const sc = cloneInstances(C({ mode: 'LINEAR', count: 3, offsetX: 0, scale: 50, scaleEnd: 2 }), undefined, 0, 0, 10, 10);
  assert.ok(Math.abs(sc[2].m![0] - 0.25 * 2) < 1e-12, 'scale tích luỹ × scaleEnd');
  const noOrig = cloneInstances(C({ mode: 'LINEAR', count: 3, offsetX: 10, includeOriginal: false }), undefined, 0, 0, 10, 10);
  assert.deepEqual(noOrig.map((x) => x.clone), [1, 2]);
});

test('stagger: INDEX, REVERSE, CENTER, RANDOM tất định (cùng seed cùng thứ tự, là hoán vị)', () => {
  assert.deepEqual(staggerRanks('INDEX', 5, 1), [0, 1, 2, 3, 4]);
  assert.deepEqual(staggerRanks('REVERSE', 5, 1), [4, 3, 2, 1, 0]);
  assert.deepEqual(staggerRanks('CENTER', 5, 1), [2, 1, 0, 1, 2]);
  assert.deepEqual(staggerRanks('CENTER', 4, 1), [1, 0, 0, 1]);
  const r1 = staggerRanks('RANDOM', 16, 7), r2 = staggerRanks('RANDOM', 16, 7), r3 = staggerRanks('RANDOM', 16, 8);
  assert.deepEqual(r1, r2); assert.notDeepEqual(r1, r3);
  assert.deepEqual([...r1].sort((a, b) => a - b), Array.from({ length: 16 }, (_, i) => i));
  const L = cloneInstances(C({ mode: 'LINEAR', count: 3, stagger: { sec: 0.5, order: 'REVERSE', seed: 1 } }), undefined, 0, 0, 1, 1);
  assert.deepEqual(L.map((x) => x.delay), [1, 0.5, 0]);
});

test('echo: độ đục decay^k, vẽ sau lớp (xa → gần) hoặc trước; bản quá mờ bị bỏ', () => {
  const L = cloneInstances(undefined, { count: 3, interval: 0.1, decay: 0.5, front: false }, 0, 0, 1, 1);
  assert.deepEqual(L.map((x) => [x.echo, x.alpha]), [[3, 0.125], [2, 0.25], [1, 0.5], [0, 1]]);
  assert.ok(L.every((x) => Math.abs(x.delay - x.echo * 0.1) < 1e-12));
  const F = cloneInstances(undefined, { count: 2, interval: 0.1, decay: 0.5, front: true }, 0, 0, 1, 1);
  assert.deepEqual(F.map((x) => x.echo), [0, 2, 1]);
  assert.equal(cloneInstances(undefined, { count: 16, interval: 0.1, decay: 0, front: false }, 0, 0, 1, 1).length, 1);
});

test('layoutFrame: bản sao dựng lại lớp ở t − delay (keyframe theo thời điểm lệch) và mang ma trận khung', () => {
  const fade = { opacity: { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 2 }, value: 1 }] } };
  const s = scene([shape('a', { animate: fade, clone: { mode: 'LINEAR', count: 3, offsetX: 300, stagger: { sec: 0.5 } } })]);
  const out = layoutFrame(s, derived, ast, 2);
  assert.equal(out.length, 3);
  assert.deepEqual(out.map((e) => e.prims[0].alpha), [1, 0.75, 0.5]);
  assert.equal(out[0].pm, undefined);
  assert.deepEqual(out.slice(1).map((e) => e.pm![4]), [300, 600]);
});

test('biểu thức đọc clone.index, clone.count, echo.index; ngoài bản sao = 0, 1, 0', () => {
  const expr = { 'layout.y': { expr: 'value + clone.index * 10 + clone.count * 100 + echo.index * 1000' } };
  const s = scene([shape('a', { animate: expr, clone: { mode: 'LINEAR', count: 2, offsetX: 0 }, echo: { count: 1, interval: 0.1, decay: 0.5, front: true } }), shape('b', { animate: expr })]);
  const out = layoutFrame(s, derived, ast, 1);
  assert.deepEqual(out.map((e) => [e.widget.id, e.widget.layout.y]), [['a', 300], ['a', 1300], ['a', 310], ['a', 1310], ['b', 200]]);
});

test('không clone/echo (hoặc nhân bản 1 bản, hoặc vệt mờ hẳn): primitive và chuỗi lệnh vẽ y hệt lớp thường', () => {
  const base = shape('a', { animate: { 'layout.x': { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 2 }, value: 400 }] } }, motion: { loop: { effect: 'pulse', amount: 0.3, every: 1, unit: 'BEATS' } } });
  const plain = scene([base, shape('z')]);
  for (const extra of [{ clone: { mode: 'GRID', cols: 1, rows: 1 } }, { echo: { count: 4, decay: 0 } }]) {
    const s = scene([{ ...base, ...extra }, shape('z')]);
    const strip = (o: ReturnType<typeof layoutFrame>) => o.map(({ widget: { clone: _c, echo: _e, ...w }, ...e }) => ({ ...e, widget: w }));
    assert.deepEqual(strip(layoutFrame(s, derived, ast, 1.3)), strip(layoutFrame(plain, derived, ast, 1.3)));
    const r1 = recCtx(), r2 = recCtx();
    renderFrame(s, derived, ast, 1.3, { ctx: r1.ctx, width: 960, height: 540 }, 0.5);
    renderFrame(plain, derived, ast, 1.3, { ctx: r2.ctx, width: 960, height: 540 }, 0.5);
    assert.deepEqual(r1.log, r2.log);
  }
});

test('trần: tổng dựng thêm mỗi khung ≤ MAX_EXTRA_RENDERS, bỏ phần thừa theo thứ tự vẽ (lớp sau mất trước), tất định', () => {
  const big = { clone: { mode: 'GRID', cols: 8, rows: 8, gapX: -190, gapY: -90 }, echo: { count: 16, interval: 0.01, decay: 0.99 } };
  const s = scene([shape('a', big), shape('b', big)]);
  const out = layoutFrame(s, derived, ast, 1);
  assert.equal(out.filter((e) => e.widget.id === 'a').length, 1 + MAX_EXTRA_RENDERS);
  assert.equal(out.filter((e) => e.widget.id === 'b').length, 1);
  assert.deepEqual(layoutFrame(s, derived, ast, 1).map((e) => e.pm), out.map((e) => e.pm));
  assert.equal(out.filter((e) => e.widget.id === 'a' && !e.pm).length >= 1, true);
});

test('preset cực đoan: kẹp, mặc định kèm cảnh báo; hạt theo nốt bỏ clone/echo (WARN_CLONE_UNSUPPORTED); ước lượng vượt trần báo WARN_CLONE_LIMIT', () => {
  const r = read([
    shape('a', { clone: { mode: 'SPIRAL', count: 9999, cols: 'x', radius: -5, stagger: { sec: 99, order: 'BOGUS', seed: -1 }, opacityEnd: 3, includeOriginal: 'no' }, echo: { count: 99, interval: 0, decay: 2, front: 1 } }),
    shape('b', { clone: 5, echo: [] }),
    { id: 'p', type: 'PARTICLES', layout: { x: 0, y: 0, width: 100, height: 100 }, properties: { originX: 'NOTE' }, clone: { mode: 'GRID' }, echo: { count: 2 } },
    shape('c', { clone: { mode: 'GRID', cols: 8, rows: 8 }, echo: { count: 16 } }),
  ]);
  const a = r.scene.widgets[0];
  assert.deepEqual(a.clone, { ...DEFAULT_CLONE, mode: 'GRID', count: MAX_CLONES, radius: 0, stagger: { sec: 10, order: 'INDEX', seed: 0 }, opacityEnd: 1 });
  assert.deepEqual(a.echo, { count: MAX_ECHOES, interval: 0.01, decay: 1, front: false });
  const paths = r.warnings.map((w) => w.details.path);
  for (const p of ['clone.mode', 'clone.count', 'clone.cols', 'clone.radius', 'clone.stagger.sec', 'clone.stagger.order', 'clone.opacityEnd', 'clone.includeOriginal', 'echo.count', 'echo.interval', 'echo.decay', 'echo.front']) assert.ok(paths.includes('$.widgets[0].' + p), p);
  assert.equal(r.scene.widgets[1].clone, undefined); assert.equal(r.scene.widgets[1].echo, undefined);
  assert.equal(r.scene.widgets[2].clone, undefined); assert.equal(r.scene.widgets[2].echo, undefined);
  assert.ok(r.warnings.some((w) => w.code === 'WARN_CLONE_UNSUPPORTED' && w.details.path === '$.widgets[2]'));
  assert.ok(r.warnings.some((w) => w.code === 'WARN_CLONE_LIMIT'));
  assert.equal(read([shape('a', { clone: { mode: 'GRID', cols: 3, rows: 3 } })]).warnings.length, 0);
  assert.deepEqual(read([shape('a', { echo: {} })]).scene.widgets[0].echo, DEFAULT_ECHO);
});

test('animate clone.* và echo.* (kẹp); lớp không có clone thì animate bỏ qua', () => {
  const k = { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 2 }, value: 9000 }] };
  const s = scene([shape('a', { clone: { mode: 'LINEAR', count: 2, offsetX: 0 }, animate: { 'clone.offsetX': k } }), shape('b', { animate: { 'clone.offsetX': k, 'echo.decay': k } })]);
  const out = layoutFrame(s, derived, ast, 1);
  assert.equal(out[1].pm![4], 4000, 'kẹp 4000');
  assert.deepEqual(out.filter((e) => e.widget.id === 'b').map((e) => [e.widget.clone, e.widget.echo]), [[undefined, undefined]]);
});

test('lớp làm mặt nạ bỏ qua clone/echo; lớp nhân bản có mặt nạ: mọi bản dùng mặt nạ ở t; MAX_MATTES đếm theo lớp', () => {
  const s = scene([shape('a', { matte: { layer: 'm' }, clone: { mode: 'LINEAR', count: 3, offsetX: 10 } }), shape('m', { clone: { mode: 'LINEAR', count: 5 } })]);
  const out = layoutFrame(s, derived, ast, 1);
  assert.deepEqual(out.map((e) => e.widget.id), ['a', 'a', 'a']);
  assert.ok(out.every((e) => e.matte && e.matte.entry === out[0].matte!.entry && !e.matte.entry.pm));
});

test('precomp nhân bản: mọi lớp con theo từng bản (bản 0 hết rồi tới bản 1), mặt nạ trong comp theo đúng bản', () => {
  const s = scene([{ id: 'L', type: 'COMP', layout: { x: 0, y: 0, width: 1920, height: 1080 }, properties: { comp: 'k', start: 0 }, clone: { mode: 'LINEAR', count: 3, offsetX: 100 } }],
    { k: { name: 'K', widgets: [shape('a', { matte: { layer: 'm' } }), shape('m'), shape('b')] } });
  const out = layoutFrame(s, derived, ast, 1);
  assert.deepEqual(out.map((e) => [e.widget.id, e.pm ? e.pm[4] : 0]), [['L/a', 0], ['L/b', 0], ['L/a', 100], ['L/b', 100], ['L/a', 200], ['L/b', 200]]);
  assert.deepEqual(out.filter((e) => e.widget.id === 'L/a').map((e) => e.matte!.entry.pm ? e.matte!.entry.pm[4] : 0), [0, 100, 200]);
});

test('renderFrame: bản sao hưởng hoà trộn và bộ lọc của lớp (mỗi bản ghép từ canvas phụ với cùng blend/filter)', () => {
  const s = scene([shape('a', { blend: 'screen', effects: { blur: 4 }, clone: { mode: 'LINEAR', count: 2, offsetX: 300 } })]);
  const main = recCtx(), sc = Object.assign(recCtx(), { canvas: { id: 's0', toString: () => 's0' } });
  renderFrame(s, derived, ast, 1, { ctx: main.ctx, width: 960, height: 540, scratch: () => sc }, 0.5);
  assert.equal(main.log.filter((l) => l === 'globalCompositeOperation=screen').length, 2);
  assert.equal(main.log.filter((l) => l.startsWith('filter=blur(')).length, 2);
});
