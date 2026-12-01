// Tuỳ chọn bố cục (usePref.ts): giá trị mặc định và đọc lại dữ liệu cũ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_UI, sanitizeUi } from './usePref.ts';

test('holdStageTimeline: mặc định tắt (khung co nhỏ như trước), chỉ bật khi đúng là true', () => {
  assert.equal(DEFAULT_UI.holdStageTimeline, false);
  assert.equal(sanitizeUi({ mode: 'advanced' }).holdStageTimeline, false);
  assert.equal(sanitizeUi({ holdStageTimeline: true }).holdStageTimeline, true);
  assert.equal(sanitizeUi({ holdStageTimeline: 'yes' as unknown as boolean }).holdStageTimeline, false);
});

test('holdStage: mặc định bật, dữ liệu lưu trước đó (không có trường) vẫn bật, chỉ tắt khi là false', () => {
  assert.equal(DEFAULT_UI.holdStage, true);
  assert.equal(sanitizeUi({ mode: 'advanced' }).holdStage, true);
  assert.equal(sanitizeUi({ holdStage: false }).holdStage, false);
  assert.equal(sanitizeUi({ holdStage: 'no' as unknown as boolean }).holdStage, true);
});
