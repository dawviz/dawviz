import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CUSTOM_TRANSITION, type CustomNoteTransition } from '@dawviz/render-core';
import { previewFrame, previewLoop, setPhaseEase, setPhaseNumber } from './noteTransitionEdit.ts';

const base = DEFAULT_CUSTOM_TRANSITION as CustomNoteTransition;
test('setPhaseNumber kẹp theo miền, bỏ giá trị không hữu hạn và không sửa bản vào', () => {
  assert.equal(setPhaseNumber(base, 'enter', 'ms', 99999).enter.ms, 3000);
  assert.equal(setPhaseNumber(base, 'hit', 'scaleY', -2).hit.scaleY, 0);
  assert.equal(setPhaseNumber(base, 'exit', 'rotate', 1000).exit.rotate, 720);
  assert.equal(setPhaseNumber(base, 'exit', 'opacity', NaN), base);
  assert.equal(base.hit.scaleY, 1.3);
  assert.equal(setPhaseEase(base, 'hit', 'linear').hit.ease, 'linear');
});
test('previewFrame: thuần, lặp theo chu kỳ, trung tính ở cuối pha chạm và có xoay khi pha hit xoay', () => {
  const c = setPhaseNumber(base, 'hit', 'rotate', 60), loop = previewLoop(c);
  assert.deepEqual(previewFrame(c, 0.7), previewFrame(c, 0.7)); assert.deepEqual(previewFrame(c, 0.7), previewFrame(c, 0.7 + loop));
  const start = 0.15 + c.enter.ms / 1000, f = previewFrame(c, start + 0.001);
  assert.ok(Math.abs(f.rotation - 60) < 2); assert.ok(f.h > 0.24 && f.opacity === 1);
  assert.ok(Math.abs(previewFrame(c, 0.15 + c.enter.ms / 1000 + 0.3).h - 0.24) < 1e-9);
  const mid = previewFrame(c, start + 0.3); assert.equal(mid.rotation, 0); assert.ok(Math.abs(mid.h - 0.24) < 1e-9);
  assert.ok(previewFrame(c, 0).opacity < 0.01, 'đầu chu kỳ: nốt còn ẩn (pha enter opacity 0)');
});
test('previewFrame: có quầng sáng và vòng gợn khi pha hit đặt glow/ripple; easing đường cong riêng không làm hỏng', () => {
  let c = setPhaseNumber(setPhaseNumber(setPhaseNumber(base, 'hit', 'glow', 1), 'hit', 'ripple', 1), 'hit', 'ms', 300);
  c = setPhaseEase(c, 'hit', { cubicBezier: [0.2, 0.8, 0.4, 1] });
  const start = 0.15 + c.enter.ms / 1000, f = previewFrame(c, start + 0.05);
  assert.ok(previewFrame(c, start + 0.001).glow > 0.9); assert.equal(f.rings.length, 1); assert.ok(f.rings[0].r > 0.12);
  assert.equal(previewFrame(c, start + 0.31).rings.length, 0);
  assert.equal(previewFrame(base, start + 0.05).glow, 0);
});
