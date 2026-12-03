import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SEG_MAX, inlineSelectWidth, optionHintKey, optionMode, selectStacked } from './optionLayout.ts';

test('optionMode: hơn 4 lựa chọn luôn là ô thả xuống; không vừa bề ngang thì đổi; chưa đo được thì giữ nhóm nút', () => {
  assert.equal(SEG_MAX, 4);
  assert.equal(optionMode(5, 0, 0), 'select');
  assert.equal(optionMode(4, 0, 0), 'seg');
  assert.equal(optionMode(3, 180, 240), 'seg');
  assert.equal(optionMode(3, 241, 240), 'select');
  assert.equal(optionMode(2, 240.3, 240), 'seg'); // sai số đo dưới nửa px
});

test('selectStacked: nhãn lựa chọn dài hơn ô cạnh nhãn thì nhãn lên trên; ô cạnh nhãn tối đa 9,5 rem', () => {
  assert.equal(inlineSelectWidth(400), 152);
  assert.equal(inlineSelectWidth(200), 200 - 24 - 16 - 64);
  assert.equal(inlineSelectWidth(50), 0);
  assert.equal(selectStacked(100, 34, 400), false);
  assert.equal(selectStacked(130, 34, 400), true); // "None (notes just scroll)" kiểu cũ
  assert.equal(selectStacked(0, 34, 400), false);
  assert.equal(selectStacked(100, 34, 0), false);
});

test('optionHintKey: khoá giải thích tách riêng khỏi nhãn', () => {
  assert.equal(optionHintKey('web.ws.ptShape.', 'BOKEH'), 'web.ws.hint.ptShape.BOKEH');
  assert.equal(optionHintKey('web.ws.ntKey.', -2), 'web.ws.hint.ntKey.-2');
  assert.equal(optionHintKey('web.bg.fit.', 'cover'), 'web.bg.fit.hint.cover');
});
