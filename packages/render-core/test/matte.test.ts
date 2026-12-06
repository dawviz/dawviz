// Mặt nạ lớp (D-75, T-136): đọc preset, trải precomp, dựng khung (lớp mặt nạ tự ẩn) và vẽ bằng canvas phụ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeScene, flattenScene, layoutFrame, renderFrame, resolveMattes, matteCandidates, lumaToAlpha, featherFilter, MAX_MATTES, MAX_MATTE_FEATHER, SCENE_SCHEMA_VERSION } from '../src/index.ts';
import type { SceneDocument, WidgetSpec } from '../src/index.ts';
import { derivedOf, recCtx, synthAst } from './helpers.ts';

const shape = (id: string, extra: Record<string, unknown> = {}) => ({ id, type: 'SHAPE', layout: { x: 100, y: 100, width: 400, height: 300 }, properties: { kind: 'RECT', fill: { color: '#ffffff' } }, ...extra });
const scene = (widgets: unknown[], comps?: unknown): SceneDocument => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: { designWidth: 1920, designHeight: 1080 }, widgets, ...(comps ? { comps } : {}) }).scene;
const ast = synthAst(), derived = derivedOf(ast);

test('resolveMattes: hợp lệ, thiếu lớp, lồng, precomp; matteCandidates bỏ chính nó, lớp có mặt nạ, precomp và lớp đang làm mặt nạ', () => {
  const ws = [
    { id: 'a', type: 'SHAPE', matte: { layer: 'm', mode: 'ALPHA' } }, { id: 'm', type: 'SHAPE' },
    { id: 'b', type: 'SHAPE', matte: { layer: 'zz', mode: 'ALPHA' } }, { id: 'c', type: 'SHAPE', matte: { layer: 'a', mode: 'LUMA' } },
    { id: 'k', type: 'COMP', matte: { layer: 'm', mode: 'ALPHA' } },
  ] as unknown as WidgetSpec[];
  const r = resolveMattes(ws);
  assert.deepEqual([...r.mattes.keys()], ['a']); assert.deepEqual([...r.layers], ['m']);
  assert.deepEqual(r.problems, [{ id: 'b', reason: 'missing' }, { id: 'c', reason: 'nested' }, { id: 'k', reason: 'comp' }]);
  assert.deepEqual(matteCandidates(ws, 'm'), []); // đang làm mặt nạ cho a: không có mặt nạ riêng
  assert.deepEqual(matteCandidates(ws, 'b'), ['m']);
  assert.deepEqual(matteCandidates(ws, 'a'), []); // c đang dùng a làm mặt nạ
  assert.deepEqual(matteCandidates(ws, 'k'), []);
});

test('preset: matte hợp lệ giữ, mode lạ về ALPHA, lớp không có/lồng bị bỏ kèm WARN_MATTE_INVALID; hơn 8 lớp có mặt nạ báo WARN_MATTE_LIMIT', () => {
  const r = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [
    shape('a', { matte: { layer: 'm', mode: 'LUMA_INV' } }), shape('m'), shape('b', { matte: { layer: 'm', mode: 'X' } }),
    shape('c', { matte: { layer: 'none' } }), shape('d', { matte: 'm' }), shape('e', { matte: { layer: 'a' } }),
  ] });
  const w = Object.fromEntries(r.scene.widgets.map((x) => [x.id, x.matte]));
  assert.deepEqual(w.a, { layer: 'm', mode: 'LUMA_INV' }); assert.deepEqual(w.b, { layer: 'm', mode: 'ALPHA' });
  assert.equal(w.c, undefined); assert.equal(w.d, undefined); assert.equal(w.e, undefined);
  assert.deepEqual(r.warnings.filter((x) => x.code === 'WARN_MATTE_INVALID').map((x) => x.details.path).sort(), ['$.widgets[3].matte', '$.widgets[4].matte', '$.widgets[5].matte']);
  const many = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [shape('m'), ...Array.from({ length: MAX_MATTES + 1 }, (_, i) => shape('s' + i, { matte: { layer: 'm' } }))] });
  assert.ok(many.warnings.some((x) => x.code === 'WARN_MATTE_LIMIT'));
});

test('layoutFrame: lớp mặt nạ không tự vẽ (kể cả khi mắt tắt vẫn dùng được), lớp dùng mặt nạ mang bản dựng của mặt nạ', () => {
  const s = scene([shape('a', { matte: { layer: 'm' } }), shape('m', { visible: false }), shape('z')]);
  const out = layoutFrame(s, derived, ast, 1);
  assert.deepEqual(out.map((e) => e.widget.id), ['a', 'z']);
  assert.equal(out[0].matte?.entry.widget.id, 'm'); assert.equal(out[0].matte?.mode, 'ALPHA');
  assert.ok(out[0].matte!.entry.prims.length > 0);
});

test('layoutFrame: mặt nạ ngoài khoảng hiện thì thường = ẩn lớp, đảo = vẽ lớp không mặt nạ; quá MAX_MATTES lớp thì phần sau vẽ thường', () => {
  const vis = { ranges: [{ from: 5, to: 6 }], fadeIn: 0, fadeOut: 0 };
  const s1 = scene([shape('a', { matte: { layer: 'm' } }), shape('b', { matte: { layer: 'm', mode: 'ALPHA_INV' } }), shape('m', { visibility: vis })]);
  const out = layoutFrame(s1, derived, ast, 1);
  assert.deepEqual(out.map((e) => [e.widget.id, !!e.matte]), [['b', false]]);
  const s2 = scene([shape('m'), ...Array.from({ length: MAX_MATTES + 2 }, (_, i) => shape('s' + i, { matte: { layer: 'm' } }))]);
  const o2 = layoutFrame(s2, derived, ast, 1);
  assert.equal(o2.length, MAX_MATTES + 2); assert.equal(o2.filter((e) => e.matte).length, MAX_MATTES);
});

test('precomp: mặt nạ trong comp trỏ tới lớp cùng comp (id có tiền tố); không trỏ ra ngoài comp', () => {
  const s = scene([{ id: 'L', type: 'COMP', layout: { x: 0, y: 0, width: 1920, height: 1080 }, properties: { comp: 'k', start: 0 } }, shape('outer')],
    { k: { name: 'K', widgets: [shape('a', { matte: { layer: 'm' } }), shape('m'), shape('x', { matte: { layer: 'outer' } })] } });
  const flat = flattenScene(s).widgets;
  assert.deepEqual(flat.find((w) => w.id === 'L/a')?.matte, { layer: 'L/m', mode: 'ALPHA' });
  assert.equal(flat.find((w) => w.id === 'L/x')?.matte, undefined); // đã bị bỏ khi đọc preset (không cùng cấp)
  assert.deepEqual(layoutFrame(s, derived, ast, 1).map((e) => e.widget.id), ['L/a', 'L/x', 'outer']); // L/m là mặt nạ nên không tự vẽ
});

function scratchPair() {
  const made: Record<number, ReturnType<typeof recCtx> & { canvas: { id: string } }> = {};
  const scratch = (slot: 0 | 1) => (made[slot] ??= Object.assign(recCtx(), { canvas: { id: 'scratch' + slot, toString: () => 'scratch' + slot } }));
  return { made, scratch };
}

test('renderFrame: lớp có mặt nạ vẽ vào canvas phụ, giữ phần trong mặt nạ (destination-in; đảo: destination-out), rồi ghép lên khung với blend của lớp', () => {
  for (const [mode, op] of [['ALPHA', 'destination-in'], ['ALPHA_INV', 'destination-out']] as const) {
    const s = scene([shape('a', { matte: { layer: 'm', mode }, blend: 'screen' }), shape('m')]);
    const main = recCtx(), { made, scratch } = scratchPair();
    renderFrame(s, derived, ast, 1, { ctx: main.ctx, width: 960, height: 540, scratch }, 0.5);
    assert.ok(made[0].log.includes(`globalCompositeOperation=${op}`), mode);
    assert.ok(made[0].log.some((l) => l.startsWith('drawImage(scratch1,0,0,960,540')), 'mặt nạ áp lên nội dung');
    assert.ok(main.log.some((l) => l.startsWith('drawImage(scratch0,0,0,960,540')), 'ghép lên khung');
    assert.ok(main.log.includes('globalCompositeOperation=screen'));
    assert.equal(made[0].log.includes('globalCompositeOperation=screen'), false, 'blend không áp trong canvas phụ');
    assert.ok(made[1].log.some((l) => l.startsWith('fill')), 'mặt nạ được vẽ vào canvas phụ 1');
  }
});

test('renderFrame: đích không có canvas phụ thì lớp vẽ như không có mặt nạ và lớp mặt nạ vẫn ẩn; scene không có mặt nạ giữ nguyên chuỗi lệnh', () => {
  const withM = scene([shape('a', { matte: { layer: 'm' } }), shape('m', { properties: { kind: 'ELLIPSE', fill: { color: '#ff0000' } } })]);
  const plain = scene([shape('a')]);
  const r1 = recCtx(), r2 = recCtx();
  renderFrame(withM, derived, ast, 1, { ctx: r1.ctx, width: 960, height: 540 }, 0.5);
  renderFrame(plain, derived, ast, 1, { ctx: r2.ctx, width: 960, height: 540, scratch: () => null }, 0.5);
  assert.deepEqual(r1.log, r2.log);
});

test('lumaToAlpha: alpha = độ sáng Rec. 709 × alpha; điểm trong suốt giữ 0', () => {
  const d = [255, 255, 255, 255, 0, 0, 0, 255, 255, 0, 0, 128, 10, 20, 30, 0];
  lumaToAlpha(d);
  assert.deepEqual([d[3], d[7], d[11], d[15]], [255, 0, Math.round(0.2126 * 255 * 128 / 255), 0]);
});

test('mềm viền (0.16.0): đọc preset kẹp 0…200, 0 thì bỏ; animate matte.feather; renderFrame làm mờ mặt nạ khi áp (filter=blur theo điểm ảnh đích) rồi trả về none', () => {
  const r = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: { designWidth: 1920, designHeight: 1080 }, widgets: [shape('a', { matte: { layer: 'm', feather: 999 } }), shape('m'), shape('b', { matte: { layer: 'm', feather: 0 } }), shape('c', { matte: { layer: 'm', feather: 'x' } })] });
  assert.equal(r.scene.widgets[0].matte?.feather, MAX_MATTE_FEATHER);
  assert.deepEqual(r.scene.widgets[2].matte, { layer: 'm', mode: 'ALPHA' }); assert.deepEqual(r.scene.widgets[3].matte, { layer: 'm', mode: 'ALPHA' });
  assert.ok(r.warnings.some((w) => w.details.path.endsWith('matte.feather')));
  assert.equal(featherFilter(8, 0.5), 'blur(4px)'); assert.equal(featherFilter(0, 1), '');
  const s = scene([shape('a', { matte: { layer: 'm', feather: 8 }, animate: { 'matte.feather': { keys: [{ at: { sec: 0 }, value: 0 }, { at: { sec: 2 }, value: 40 }] } } }), shape('m')]);
  assert.equal(layoutFrame(s, derived, ast, 1).find((e) => e.widget.id === 'a')?.matte?.feather, 20);
  assert.equal(layoutFrame(s, derived, ast, 0).find((e) => e.widget.id === 'a')?.matte?.feather, undefined, 'mềm 0 = cứng');
  const main = recCtx(), { made, scratch } = scratchPair();
  renderFrame(s, derived, ast, 1, { ctx: main.ctx, width: 960, height: 540, scratch }, 0.5);
  const i = made[0].log.indexOf('filter=blur(10px)'), j = made[0].log.findIndex((l) => l.startsWith('drawImage(scratch1'));
  assert.ok(i >= 0 && j > i && made[0].log.indexOf('filter=none', j) > j, 'làm mờ đúng lúc áp mặt nạ');
  const hard = recCtx(), p2 = scratchPair();
  renderFrame(scene([shape('a', { matte: { layer: 'm' } }), shape('m')]), derived, ast, 1, { ctx: hard.ctx, width: 960, height: 540, scratch: p2.scratch }, 0.5);
  assert.equal(p2.made[0].log.some((l) => l.startsWith('filter=blur')), false, 'không mềm viền: không đặt bộ lọc');
  // Lớp không có mặt nạ mà animate matte.feather: bỏ qua, không sinh mặt nạ.
  const none = scene([shape('a', { animate: { 'matte.feather': { keys: [{ at: { sec: 0 }, value: 30 }] } } })]);
  assert.equal(layoutFrame(none, derived, ast, 1)[0].matte, undefined); assert.equal(layoutFrame(none, derived, ast, 1)[0].widget.matte, undefined);
});
