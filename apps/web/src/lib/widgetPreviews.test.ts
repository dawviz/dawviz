import test from 'node:test';
import assert from 'node:assert/strict';
import { queueWidgetPreviews } from './widgetPreviews.ts';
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
