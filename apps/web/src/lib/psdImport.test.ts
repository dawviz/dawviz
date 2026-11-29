// Nạp PSD (D-79): đọc bằng ag-psd (tệp PSD tự sinh bằng writePsd của chính thư viện) và ánh xạ sang lớp/precomp.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writePsd } from 'ag-psd';
import { sanitizeScene, SCENE_SCHEMA_VERSION, type ImageProps } from '@dawviz/render-core';
import { checkHeader, readPsdDoc, to8bit, PsdError, type Encode, type PsdDoc } from './psdRead.ts';
import { blendOf, fitDoc, flatLayout, mapPsd, type MapCtx } from './psdModel.ts';

const px = (w: number, h: number, rgba: [number, number, number, number]) => ({ width: w, height: h, data: new Uint8ClampedArray(Array.from({ length: w * h }, () => rgba).flat()) });
/** Mã hoá giả: 4 byte cỡ + vài byte đầu, đủ để phân biệt ảnh; trong ứng dụng là PNG từ OffscreenCanvas. */
const encode: Encode = async (d, w, h) => new Uint8Array([w & 255, h & 255, d[0], d[3]]);

function samplePsd(): Uint8Array {
  const psd = {
    width: 400, height: 200,
    children: [
      { name: 'Nền', top: 0, left: 0, bottom: 200, right: 400, imageData: px(400, 200, [20, 20, 20, 255]) },
      { name: 'Đèn', top: 20, left: 50, bottom: 120, right: 150, blendMode: 'screen', opacity: 0.8, imageData: px(100, 100, [255, 200, 0, 255]),
        mask: { top: 20, left: 50, bottom: 70, right: 150, defaultColor: 0, imageData: px(100, 50, [255, 255, 255, 255]) } },
      { name: 'Bóng', top: 30, left: 60, bottom: 60, right: 90, clipping: true, imageData: px(30, 30, [0, 0, 255, 255]) },
      { name: 'Ẩn', hidden: true, top: 0, left: 0, bottom: 10, right: 10, blendMode: 'vivid light', imageData: px(10, 10, [1, 2, 3, 255]) },
      { name: 'Nhóm', opened: true, children: [{ name: 'Con', top: 100, left: 200, bottom: 150, right: 300, imageData: px(100, 50, [9, 9, 9, 255]) }] },
    ],
    imageData: px(400, 200, [20, 20, 20, 255]),
  };
  return new Uint8Array(writePsd(psd as never, { generateThumbnail: false }));
}
const ctx = (doc: PsdDoc, over: Partial<MapCtx> = {}): MapCtx => ({
  canvas: { width: 1920, height: 1080 }, assetOf: (i) => `sha256:${String(i).padStart(64, '0')}`, compIds: new Set(), compBudget: 32, depth: 3,
  maskName: (n) => `${n} · mask`, clipName: (n) => `${n} · clip`, ...over,
});

test('checkHeader: chữ ký 8BPS, PSB (phiên bản 2) bị từ chối có mã', () => {
  assert.throws(() => checkHeader(new Uint8Array(40)), (e: PsdError) => e.code === 'ERR_PSD_INVALID');
  const b = samplePsd(); checkHeader(b);
  const psb = b.slice(); psb[5] = 2;
  assert.throws(() => checkHeader(psb), (e: PsdError) => e.code === 'ERR_PSD_UNSUPPORTED');
});

test('to8bit: 16 bit và float về 8 bit', () => {
  assert.deepEqual([...to8bit({ width: 1, height: 1, data: new Uint16Array([65535, 0, 32768, 65535]) })], [255, 0, 128, 255]);
  assert.deepEqual([...to8bit({ width: 1, height: 1, data: new Float32Array([1, 0, 0.5, 2]) })], [255, 0, 128, 255]);
});

test('readPsdDoc: cây lớp, hộp, chế độ hoà trộn, độ đục, ẩn, clipping, mặt nạ trải theo hộp lớp, nhóm', async () => {
  const doc = await readPsdDoc(samplePsd(), 'layers', encode);
  assert.equal(doc.width, 400); assert.equal(doc.height, 200);
  assert.deepEqual(doc.nodes.map((n) => [n.name, n.kind]), [['Nền', 'pixel'], ['Đèn', 'pixel'], ['Bóng', 'pixel'], ['Ẩn', 'pixel'], ['Nhóm', 'group']]);
  const den = doc.nodes[1];
  assert.equal(den.blend, 'screen'); assert.ok(Math.abs(den.opacity - 0.8) < 0.01);
  assert.deepEqual(den.box, { left: 50, top: 20, right: 150, bottom: 120 });
  assert.ok(den.mask); assert.deepEqual(den.mask!.box, den.box);
  assert.deepEqual([...doc.images[den.mask!.image].bytes], [100, 100, 255, 255]); // cỡ mặt nạ = cỡ lớp, góc trên trái là phần mặt nạ trắng
  assert.equal(doc.nodes[2].clipping, true); assert.equal(doc.nodes[3].hidden, true);
  assert.equal(doc.nodes[4].children![0].name, 'Con');
  const flat = await readPsdDoc(samplePsd(), 'flat', encode);
  assert.equal(flat.nodes.length, 0); assert.equal(flat.composite, 0);
});

test('mapPsd: Ảnh đặt vừa khung và căn giữa; độ đục là keyframe tĩnh; blend; mặt nạ LUMA; clipping dùng bản sao lớp nền làm khuôn; nhóm thành precomp', async () => {
  const doc = await readPsdDoc(samplePsd(), 'layers', encode);
  const r = mapPsd(doc, ctx(doc));
  const by = Object.fromEntries(r.widgets.map((w) => [w.name, w]));
  const { k, ox } = fitDoc(doc, { width: 1920, height: 1080 });
  assert.equal(k, 1920 / 400 < 1080 / 200 ? 1920 / 400 : 1080 / 200);
  assert.deepEqual([by['Nền'].layout.x, by['Nền'].layout.width], [ox, 400 * k]);
  assert.equal(by['Đèn'].blend, 'screen');
  assert.deepEqual(by['Đèn'].animate?.opacity, { keys: [{ at: { sec: 0 }, value: 0.8 }] });
  assert.equal(by['Đèn'].matte?.mode, 'LUMA'); assert.equal(by['Đèn · mask'].id, by['Đèn'].matte?.layer);
  assert.equal(by['Bóng'].matte?.mode, 'ALPHA');
  const clip = r.widgets.find((w) => w.id === by['Bóng'].matte?.layer)!;
  assert.equal(clip.name, 'Đèn · clip'); assert.equal((clip.properties as ImageProps).asset, (by['Đèn'].properties as ImageProps).asset); assert.equal(clip.matte, undefined);
  assert.equal(by['Ẩn'].visible, false); assert.equal(by['Ẩn'].blend, 'hard-light');
  assert.ok(r.warnings.some((w) => w.code === 'WARN_PSD_BLEND' && w.details?.mode === 'vivid light'));
  assert.equal(by['Nhóm'].type, 'COMP'); const cid = (by['Nhóm'].properties as { comp: string }).comp;
  assert.equal(r.comps[cid].widgets[0].name, 'Con');
  // Qua bộ đọc preset: không cảnh báo mặt nạ (mặt nạ cùng cấp, không lồng).
  const sc = sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: { designWidth: 1920, designHeight: 1080 }, widgets: [{ id: 'psd', type: 'COMP', layout: { x: 0, y: 0, width: 1920, height: 1080 }, properties: { comp: 'root', start: 0 } }], comps: { root: { name: 'f', widgets: r.widgets }, ...r.comps } });
  assert.deepEqual(sc.warnings.filter((w) => w.code.startsWith('WARN_MATTE')), []);
});

test('mapPsd: hết cấp lồng thì làm phẳng nhóm (WARN_PSD_FLATTENED), mặt nạ trong nhóm vẫn trỏ đúng; lớp điều chỉnh/thiếu ảnh bị bỏ có cảnh báo', async () => {
  const doc: PsdDoc = { width: 100, height: 100, images: [], warnings: [], nodes: [
    { name: 'G', kind: 'group', hidden: false, opacity: 0.5, blend: 'pass through', clipping: false, effects: [], text: false, children: [
      { name: 'A', kind: 'pixel', box: { left: 0, top: 0, right: 10, bottom: 10 }, image: 0, mask: { image: 1, box: { left: 0, top: 0, right: 10, bottom: 10 } }, hidden: false, opacity: 1, blend: 'normal', clipping: false, effects: ['dropShadow'], text: false },
    ] },
    { name: 'Adj', kind: 'adjustment', hidden: false, opacity: 1, blend: 'normal', clipping: false, effects: [], text: false },
    { name: 'Big', kind: 'pixel', box: { left: 0, top: 0, right: 10, bottom: 10 }, image: 2, hidden: false, opacity: 1, blend: 'normal', clipping: false, effects: [], text: false },
  ] };
  const r = mapPsd(doc, ctx(doc, { depth: 0, assetOf: (i) => (i === 2 ? undefined : `sha256:${String(i).padStart(64, '0')}`) }));
  const codes = r.warnings.map((w) => w.code);
  for (const c of ['WARN_PSD_FLATTENED', 'WARN_PSD_EFFECTS', 'WARN_PSD_ADJUSTMENT', 'WARN_PSD_LAYER_SKIPPED']) assert.ok(codes.includes(c), c);
  const a = r.widgets.find((w) => w.name === 'A')!;
  assert.ok(r.widgets.some((w) => w.id === a.matte?.layer));
  assert.deepEqual(a.animate?.opacity, { keys: [{ at: { sec: 0 }, value: 0.5 }] }); // độ đục của nhóm nhân vào
  assert.deepEqual(Object.keys(r.comps), []);
});

test('blendOf và flatLayout', () => {
  assert.deepEqual(blendOf('linear dodge'), { blend: 'add', exact: true });
  assert.deepEqual(blendOf('dissolve'), { blend: 'normal', exact: false });
  assert.deepEqual(flatLayout({ width: 1000, height: 1000 }, { width: 1920, height: 1080 }), { x: 420, y: 0, width: 1080, height: 1080, rotation: 0, anchor: { x: 0.5, y: 0.5 } });
});
