import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isUnsupportedDevice } from './device.ts';

const desktop = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/158.0 Safari/537.36 Edg/158.0', maxTouchPoints: 0, coarsePointer: false, width: 1440 };
test('máy tính: không báo', () => {
  assert.equal(isUnsupportedDevice(desktop), false);
  assert.equal(isUnsupportedDevice({ ...desktop, maxTouchPoints: 10, width: 1920 }), false, 'màn hình cảm ứng lớn của máy tính');
});
test('điện thoại và máy tính bảng theo UA', () => {
  assert.equal(isUnsupportedDevice({ ...desktop, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/604.1' }), true);
  assert.equal(isUnsupportedDevice({ ...desktop, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/120 Mobile Safari/537.36' }), true);
  assert.equal(isUnsupportedDevice({ ...desktop, userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1', maxTouchPoints: 5 }), true, 'iPadOS giả Mac');
  assert.equal(isUnsupportedDevice({ ...desktop, userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1' }), false, 'Mac thật');
});
test('cảm ứng và hẹp (trình mô phỏng chỉ đổi cỡ) thì báo; hẹp mà chuột thì không', () => {
  assert.equal(isUnsupportedDevice({ ...desktop, coarsePointer: true, width: 420 }), true);
  assert.equal(isUnsupportedDevice({ ...desktop, coarsePointer: false, width: 420 }), false);
});
