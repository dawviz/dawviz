import test from 'node:test';
import assert from 'node:assert/strict';
import { planPackAssets } from './presetPack.ts';
import { sha256Id } from './sessionAssets.ts';

const A = new Uint8Array([1, 2, 3]), B = new Uint8Array([4, 5, 6]);
test('planPackAssets: trùng băm → dùng lại; cùng tên khác nội dung → thêm và báo; trùng trong gói chỉ tính một', async () => {
  const idA = await sha256Id(A);
  const r = await planPackAssets([{ id: idA, name: 'bg.png' }, { id: 'sha256:zz', name: 'logo.png' }], [{ name: 'copy.png', bytes: A }, { name: 'logo.png', bytes: B }, { name: 'logo2.png', bytes: B }]);
  assert.deepEqual(r.reused, [{ name: 'copy.png', id: idA }]);
  assert.deepEqual(r.fresh.map((a) => a.name), ['logo.png']);
  assert.deepEqual(r.sameName, ['logo.png']);
});
test('planPackAssets: phiên rỗng → tất cả là mới', async () => {
  const r = await planPackAssets([], [{ name: 'a', bytes: A }]);
  assert.equal(r.fresh.length, 1); assert.equal(r.reused.length, 0); assert.equal(r.sameName.length, 0);
});
