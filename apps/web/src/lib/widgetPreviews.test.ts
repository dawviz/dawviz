import test from 'node:test';
import assert from 'node:assert/strict';
import { queueWidgetPreviews, notationPreviewRequest, ensureNotationPreview } from './widgetPreviews.ts';
import type { WidgetType } from '@dawviz/render-core';

const manual = () => { const q: (() => void)[] = []; return { schedule: (fn: () => void) => { q.push(fn); }, run: () => q.shift()?.(), pending: () => q.length }; };

test('queueWidgetPreviews: mỗi lượt một ảnh, không chạy đồng bộ, đúng thứ tự', () => {
  const m = manual(), got: string[] = [], built: string[] = [];
  queueWidgetPreviews(['PIANO_ROLL', 'TRACK_INFO', 'SHAPE'] as WidgetType[], (t) => got.push(t), { schedule: m.schedule, build: (t) => { built.push(t); return `url:${t}`; } });
  assert.deepEqual(built, [], 'chưa dựng gì khi chưa tới lượt (mở menu không bị chặn)');
  m.run(); assert.deepEqual(got, ['PIANO_ROLL']);
  m.run(); m.run(); assert.deepEqual(got, ['PIANO_ROLL', 'TRACK_INFO', 'SHAPE']);
  m.run(); assert.equal(m.pending(), 0, 'hết việc thì không lên lịch nữa');
});

test('queueWidgetPreviews: huỷ giữa chừng dừng ngay; loại không dựng được bị bỏ qua nhưng hàng đợi vẫn đi tiếp', () => {
  const m = manual(), got: string[] = [];
  const stop = queueWidgetPreviews(['PIANO_ROLL', 'TRACK_INFO', 'SHAPE'] as WidgetType[], (t) => got.push(t), { schedule: m.schedule, build: (t) => (t === 'PIANO_ROLL' ? undefined : `u:${t}`) });
  m.run(); assert.deepEqual(got, []); m.run(); assert.deepEqual(got, ['TRACK_INFO']);
  stop(); m.run(); assert.deepEqual(got, ['TRACK_INFO']);
});

test('queueWidgetPreviews: không có canvas (Node) → mặc định không dựng được, không ném lỗi', () => {
  const m = manual(), got: string[] = [];
  queueWidgetPreviews(['PIANO_ROLL'] as WidgetType[], (t) => got.push(t), { schedule: m.schedule });
  m.run(); assert.deepEqual(got, []);
});

test('queueWidgetPreviews: bản dựng bất đồng bộ (Bản nhạc) được chờ rồi mới tới loại kế; lỗi/không có ảnh vẫn đi tiếp', async () => {
  const m = manual(), got: string[] = [];
  queueWidgetPreviews(['NOTATION', 'PIANO_ROLL', 'SHAPE'] as WidgetType[], (t) => got.push(t), { schedule: m.schedule, build: (t) => (t === 'NOTATION' ? new Promise((ok) => setTimeout(() => ok('u:N'), 5)) : t === 'PIANO_ROLL' ? Promise.reject(new Error('x')) : 'u:S') });
  m.run(); assert.deepEqual(got, [], 'chưa xong thì chưa có ảnh, và chưa sang loại kế');
  assert.equal(m.pending(), 0);
  await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual(got, ['NOTATION']); assert.equal(m.pending(), 1);
  m.run(); await new Promise((r) => setTimeout(r, 5)); m.run();
  assert.deepEqual(got, ['NOTATION', 'SHAPE']);
});

test('notationPreviewRequest: vài ô nhịp mẫu tất định; dựng ra bản nhạc có nốt (Bản nhạc có ảnh xem trước)', async () => {
  const a = notationPreviewRequest(), b = notationPreviewRequest();
  assert.deepEqual(a, b);
  assert.ok(a.req.notes.length >= 8 && a.req.notes.length <= 40, 'ít nốt mẫu');
  assert.equal(new Set(a.req.notes.map((n) => n.id)).size, a.req.notes.length);
  const { buildNotation } = await import('./notation/buildNotation.ts'), lay = buildNotation(a.req);
  assert.ok(lay.pages.flatMap((p) => p.items).length > 20, 'có khuông, khoá, nốt');
  // vẽ thật qua Render Core với bản dựng giả: widget Bản nhạc ra nhiều lệnh vẽ hơn khi không có bản dựng (trống)
  const { renderWidgetPreview } = await import('@dawviz/render-core');
  const count = (extra: object) => { let n = 0; const st: Record<string, unknown> = {}; const ctx = new Proxy({}, { get: (_, k: string) => (k in st ? st[k] : () => { n++; return { addColorStop() {} }; }), set: (_, k: string, v) => { st[k] = v; return true; } }); renderWidgetPreview('NOTATION', { ctx: ctx as never }, 160, undefined, extra); return n; };
  assert.ok(count({ notation: new Map([[a.widgetId, lay]]) }) > count({}) + 20, 'có bản dựng thì vẽ nhiều hơn hẳn');
  await ensureNotationPreview(); // không ném lỗi, gọi lại dùng lại kết quả
  assert.equal(ensureNotationPreview(), ensureNotationPreview());
});
