import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carriesPreset, parsePresetPayload, presetPayload } from './presetDrag.ts';

test('presetDrag: payload đi và về; payload sai bị bỏ; dragover chỉ nhận đúng MIME', () => {
  assert.deepEqual(parsePresetPayload(presetPayload('user', 'u:1')), { kind: 'user', id: 'u:1' });
  assert.deepEqual(parsePresetPayload('style:neon'), { kind: 'style', id: 'neon' });
  assert.equal(parsePresetPayload('x:1'), null); assert.equal(parsePresetPayload('style:'), null); assert.equal(parsePresetPayload(''), null);
  assert.equal(carriesPreset({ dataTransfer: { types: ['text/x-dawviz-preset'] } }), true);
  assert.equal(carriesPreset({ dataTransfer: { types: ['Files'] } }), false);
  assert.equal(carriesPreset({ dataTransfer: null }), false);
});
