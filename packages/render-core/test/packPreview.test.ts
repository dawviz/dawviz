import test from 'node:test';
import assert from 'node:assert/strict';
import { PACK_PREVIEW_BOX, drawImageIconPreview, packPreviewScene, packPreviewSize, renderPackPreview, renderWidgetPreview, defaultScene, previewSampleAst, DEFAULT_NOTE_STYLE } from '../src/index.ts';
import { recCtx } from './helpers.ts';

test('packPreviewSize: vừa khít khung 320×180, giữ tỉ lệ (dọc thì hẹp lại)', () => {
  assert.deepEqual(packPreviewSize(defaultScene('16:9')), { width: 320, height: 180 });
  const tall = packPreviewSize(defaultScene('9:16'));
  assert.equal(tall.height, PACK_PREVIEW_BOX.height); assert.ok(tall.width < 120);
  assert.deepEqual(packPreviewSize(null), { width: 320, height: 180 });
});

test('packPreviewScene: mỗi loại cho đúng scene, easing là null', () => {
  assert.equal(packPreviewScene('easing', [0.2, 0, 0.2, 1]), null);
  const ns = packPreviewScene('note-style', { ...DEFAULT_NOTE_STYLE, cornerRadius: 5 })!;
  assert.equal((ns.widgets[0].properties as any).noteStyle.base.cornerRadius, 5);
  const tr = packPreviewScene('note-transition', { name: 'x' })!;
  assert.equal((tr.widgets[0].properties as any).transition, 'custom');
  assert.equal(packPreviewScene('particle', { count: 3 })!.widgets[0].type, 'PARTICLES');
});

test('renderPackPreview: tất định cho mọi loại, đúng cỡ trả về', () => {
  const cases: [any, unknown][] = [['scene', defaultScene('16:9')], ['note-style', {}], ['particle', {}], ['note-transition', {}], ['easing', [0.4, 0, 0.2, 1]], ['easing', [0.3, -0.6, 0.7, 1.6]]];
  for (const [k, d] of cases) {
    const a = recCtx(), b = recCtx();
    const sa = renderPackPreview(k, d, { ctx: a.ctx }), sb = renderPackPreview(k, d, { ctx: b.ctx });
    assert.deepEqual(sa, { width: 320, height: 180 }); assert.deepEqual(sa, sb);
    assert.ok(a.log.length > 5, k); assert.deepEqual(a.log, b.log, k);
  }
});

test('renderPackPreview: scene dùng dữ liệu dự án khi được đưa vào, loại khác luôn dùng bài mẫu', () => {
  const ast = previewSampleAst(), derived = { index: { duration: 4 } } as any;
  // derived giả thiếu trường: nếu bị dùng cho loại khác note-style thì sẽ ném lỗi; không ném = đã dùng bài mẫu
  assert.doesNotThrow(() => renderPackPreview('note-style', {}, { ctx: recCtx().ctx }, { ast, derived }));
});

test('widget Ảnh: vẽ biểu tượng khung ảnh mẫu, tất định, không cần ảnh người dùng', () => {
  const a = recCtx(), b = recCtx();
  assert.deepEqual(renderWidgetPreview('IMAGE', { ctx: a.ctx }, 160), { width: 160, height: 90 });
  drawImageIconPreview(b.ctx, 160, 90);
  assert.deepEqual(a.log, b.log); assert.ok(a.log.length > 20);
});
