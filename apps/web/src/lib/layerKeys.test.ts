// Keyframe nhiều lớp trên timeline lớp (T-23): dòng animate, tóm tắt, giữ loại mốc khi dời, dời/xoá/chọn khung/sao chép/dán xuyên lớp.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENE_SCHEMA_VERSION, keyTimeSec, sanitizeScene, type KeyAnimation, type WidgetSpec } from '@dawviz/render-core';
import { animLines, byLayer, copyLayerKeys, hasAnim, keysInRect, layerClipboard, layerKeyRef, liveRefs, parseLayerKeyRef, pasteLayerKeys, removeLayerKeys, shiftLayerKeys, summaryTimes } from './layerKeys.ts';
import { keyClipboard } from './timeline.ts';

const tm = [{ tick: 0, bpm: 120, timeSeconds: 0, timeSigNumerator: 4, timeSigDenominator: 4 }] as never;
const text = (id: string, extra: Partial<WidgetSpec> = {}): WidgetSpec => ({ ...sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id, type: 'TEXT' }] }).scene.widgets[0], ...extra });
const op = (...secs: number[]): KeyAnimation => ({ keys: secs.map((sec, i) => ({ at: { sec }, value: i })) });
const keys = (w: WidgetSpec, p: string) => (w.animate![p] as KeyAnimation).keys;

test('layerKeyRef/parseLayerKeyRef/byLayer: khoá xuyên lớp', () => {
  const r = layerKeyRef('w1', 'layout.x#2');
  assert.deepEqual(parseLayerKeyRef(r), { id: 'w1', ref: 'layout.x#2', path: 'layout.x', i: 2 });
  assert.equal(parseLayerKeyRef('nope'), null);
  assert.deepEqual([...byLayer([r, layerKeyRef('w2', 'opacity#0'), layerKeyRef('w1', 'opacity#1')])], [['w1', ['layout.x#2', 'opacity#1']], ['w2', ['opacity#0']]]);
});

test('animLines: chỉ dòng đang animate; Vị trí gộp x+y; binding và biểu thức thành thanh có nguồn', () => {
  const w = text('a', { animate: { 'layout.x': op(1, 2), 'layout.y': op(1), opacity: { bind: 'beat.phase', from: [0, 1], to: [0, 1] } as never, scale: { expr: 'value  *  2' } as never } });
  const ls = animLines(w, tm);
  assert.deepEqual(ls.map((l) => [l.row.id, l.mode]), [['position', 'keys'], ['scale', 'expr'], ['opacity', 'bind']], 'thứ tự như Timeline keyframe: Vị trí, Tỉ lệ, …, Độ đục');
  const pos = ls.find((l) => l.row.id === 'position')!;
  assert.deepEqual(pos.vkeys.map((v) => [v.t, v.refs.length]), [[1, 2], [2, 1]], 'x và y cùng 1 s là một hình thoi');
  assert.equal(ls.find((l) => l.mode === 'bind')!.source, 'beat.phase');
  assert.equal(ls.find((l) => l.mode === 'expr')!.source, 'value * 2');
  assert.deepEqual(animLines(text('b'), tm), []);
  assert.equal(hasAnim(text('b')), false); assert.equal(hasAnim(w), true);
});

test('summaryTimes: mọi thời điểm có keyframe, gộp trùng, đã sắp', () => {
  const w = text('a', { animate: { 'layout.x': op(3, 1), opacity: op(1, 2), 'layout.y': { keys: [{ at: { beat: 2 }, value: 0 }] } } });
  assert.deepEqual(summaryTimes(w, tm), [1, 2, 3]);
});

test('shiftLayerKeys: dời keyframe của nhiều lớp cùng lúc, kẹp chung, vùng chọn theo chỉ số mới', () => {
  const a = text('a', { animate: { opacity: op(1, 2) } }), b = text('b', { animate: { 'layout.x': op(0.5, 4) } });
  const refs = [layerKeyRef('a', 'opacity#0'), layerKeyRef('b', 'layout.x#0')];
  const r = shiftLayerKeys([a, b], refs, 1, 10, tm);
  assert.equal(r.dt, 1);
  assert.deepEqual(r.edits.a.opacity!.keys.map((k) => k.at), [{ sec: 2 }, { sec: 2 }]);
  assert.deepEqual(r.edits.b['layout.x']!.keys.map((k) => k.at), [{ sec: 1.5 }, { sec: 4 }]);
  assert.deepEqual(r.refs.sort(), refs.sort());
  assert.equal(shiftLayerKeys([a, b], refs, -3, 10, tm).dt, -0.5, 'keyframe sớm nhất (0,5 s ở lớp b) dừng ở 0');
  const jump = shiftLayerKeys([a, b], [layerKeyRef('a', 'opacity#0')], 1.5, 10, tm);
  assert.deepEqual(jump.refs, [layerKeyRef('a', 'opacity#1')], 'vượt keyframe kế: chỉ số đổi');
});

test('removeLayerKeys và liveRefs: xoá xuyên lớp; hết keyframe thì bỏ hoạt hình; vùng chọn bỏ keyframe đã mất và lớp khoá', () => {
  const a = text('a', { animate: { opacity: op(1, 2) } }), b = text('b', { animate: { 'layout.x': op(1) } });
  const e = removeLayerKeys([a, b], [layerKeyRef('a', 'opacity#1'), layerKeyRef('b', 'layout.x#0')]);
  assert.deepEqual(e.a.opacity!.keys.map((k) => k.at), [{ sec: 1 }]);
  assert.equal(e.b['layout.x'], null);
  const refs = [layerKeyRef('a', 'opacity#1'), layerKeyRef('a', 'opacity#5'), layerKeyRef('b', 'layout.x#0'), layerKeyRef('z', 'opacity#0')];
  assert.deepEqual(liveRefs([a, b], refs), [layerKeyRef('a', 'opacity#1'), layerKeyRef('b', 'layout.x#0')]);
  assert.deepEqual(liveRefs([a, b], refs, new Set(['b'])), [layerKeyRef('a', 'opacity#1')]);
});

test('keysInRect: khung kéo xuyên nhiều lớp theo toạ độ dọc và thời gian', () => {
  const lines = [
    { layer: 'a', top: 0, height: 24, vkeys: [{ t: 1, refs: ['opacity#0'] }, { t: 3, refs: ['opacity#1'] }] },
    { layer: 'b', top: 56, height: 24, vkeys: [{ t: 2, refs: ['layout.x#0', 'layout.y#0'] }] },
    { layer: 'c', top: 120, height: 24, vkeys: [{ t: 2, refs: ['scale#0'] }] },
  ];
  assert.deepEqual(keysInRect(lines, 10, 70, 0.5, 2.5), [layerKeyRef('a', 'opacity#0'), layerKeyRef('b', 'layout.x#0'), layerKeyRef('b', 'layout.y#0')]);
  assert.deepEqual(keysInRect(lines, 130, 100, 2.5, 1.5), [layerKeyRef('c', 'scale#0')], 'kéo ngược chiều vẫn đúng');
});

test('copyLayerKeys/pasteLayerKeys: nhiều lớp dán về đúng lớp nguồn giữ khoảng cách; một lớp dán vào lớp đang chọn; bỏ lớp khoá', () => {
  const a = text('a', { animate: { opacity: op(1, 2) } }), b = text('b', { animate: { 'layout.x': op(3) } }), c = text('c');
  const clip = copyLayerKeys([a, b, c], [layerKeyRef('a', 'opacity#0'), layerKeyRef('b', 'layout.x#0')], tm)!;
  assert.deepEqual(clip.groups.map((g) => [g.id, g.off]), [['a', 0], ['b', 2]]);
  assert.deepEqual(clip.merged.keys.map((k) => [k.path, k.dt]), [['opacity', 0], ['layout.x', 2]]);
  const r = pasteLayerKeys([a, b, c], clip, ['c'], 5, 10);
  assert.deepEqual(Object.keys(r.edits).sort(), ['a', 'b'], 'bản sao nhiều lớp về lớp nguồn');
  assert.deepEqual(r.edits.a.opacity!.keys.map((k) => k.at), [{ sec: 1 }, { sec: 2 }, { sec: 5 }]);
  assert.deepEqual(r.edits.b['layout.x']!.keys.map((k) => k.at), [{ sec: 3 }, { sec: 7 }]);
  assert.equal(r.refs.length, 2);
  const one = copyLayerKeys([a, b, c], [layerKeyRef('a', 'opacity#0'), layerKeyRef('a', 'opacity#1')], tm)!;
  const r2 = pasteLayerKeys([a, b, c], one, ['c', 'b'], 4, 10, new Set(['b']));
  assert.deepEqual(Object.keys(r2.edits), ['c'], 'một lớp: vào lớp đang chọn, lớp khoá bỏ qua');
  assert.deepEqual(r2.edits.c.opacity!.keys.map((k) => k.at), [{ sec: 4 }, { sec: 5 }]);
  assert.deepEqual(r2.refs, [layerKeyRef('c', 'opacity#0'), layerKeyRef('c', 'opacity#1')]);
});

test('layerClipboard: dùng chung với bản sao của tầng 2', () => {
  const a = text('a', { animate: { opacity: op(1, 2) } });
  const clip = copyLayerKeys([a], [layerKeyRef('a', 'opacity#0')], tm)!;
  layerClipboard.set(clip);
  assert.equal(layerClipboard.get(), clip);
  assert.equal(keyClipboard.get(), clip.merged, 'tầng 2 dán được bản gộp');
  const other = { kind: {}, keys: [] };
  keyClipboard.set(other);
  assert.equal(layerClipboard.get(), other, 'sao chép ở tầng 2 sau đó thì dùng bản của tầng 2');
  layerClipboard.set(null);
  assert.equal(layerClipboard.get(), null);
});
