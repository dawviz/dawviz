// Tuỳ chọn bố cục (usePref.ts): giá trị mặc định và đọc lại dữ liệu cũ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_UI, sanitizeUi } from './usePref.ts';

test('holdStage: mặc định bật, dữ liệu lưu trước đó (không có trường) vẫn bật, chỉ tắt khi là false', () => {
  assert.equal(DEFAULT_UI.holdStage, true);
  assert.equal(sanitizeUi({ mode: 'advanced' }).holdStage, true);
  assert.equal(sanitizeUi({ holdStage: false }).holdStage, false);
  assert.equal(sanitizeUi({ holdStage: 'no' as unknown as boolean }).holdStage, true);
});
