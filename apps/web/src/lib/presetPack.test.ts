import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { defaultScene, createWidget } from '@dawviz/render-core';
import { PRESET_PACK_LIMITS, PRESET_LICENSES, PresetPackError, buildCollectionPack, buildPresetPack, embedPreview, checkPreviewImage, PRESET_PREVIEW_LIMITS, presetFileName, readCollectionPack, readPresetPack, COLLECTION_MAX_PRESETS } from './presetPack.ts';
import { sha256Id } from './sessionAssets.ts';
import { ALLOWED_LICENSES } from '../../../../scripts/preset-check/check.mjs';

const info = { name: 'Neon dọc', author: 'An', license: 'CC-BY-4.0', description: 'Thử' };
/** PNG tối thiểu (chỉ chữ ký + IHDR): đủ để đọc cạnh ảnh, không cần giải mã. */
const pngOf = (w: number, h: number) => { const b = new Uint8Array(33); b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]); new DataView(b.buffer).setUint32(16, w); new DataView(b.buffer).setUint32(20, h); return b; };
const png = pngOf(16, 16);
const code = async (p: Promise<unknown>) => { try { await p; return 'ok'; } catch (e) { assert.ok(e instanceof PresetPackError, String(e)); return (e as PresetPackError).code; } };

test('tên tệp gói: slug không dấu + .dawviz-preset.zip', () => {
  assert.equal(presetFileName('Neon dọc: Đêm!'), 'neon-doc-dem.dawviz-preset.zip');
  assert.equal(presetFileName('***'), 'preset.dawviz-preset.zip');
});

test('scene: đóng gói kèm tài nguyên (băm), đọc lại đúng scene, tài nguyên và thông tin; nạp trùng tài nguyên chỉ một tệp', async () => {
  const sc = defaultScene('9:16'); sc.widgets.push({ ...createWidget(sc, 'TEXT') });
  const zip = await buildPresetPack(info, { kind: 'scene', scene: sc }, [{ name: 'logo.png', bytes: png }, { name: 'logo-copy.png', bytes: png }], new Date('2026-11-22T00:00:00Z'));
  const files = unzipSync(zip);
  assert.deepEqual(Object.keys(files).sort().map((f) => f.replace(/[0-9a-f]{16}/, 'H')), ['assets/asset-H-logo.png', 'preset.json']);
  const doc = JSON.parse(strFromU8(files['preset.json']));
  const schema = JSON.parse(fs.readFileSync(new URL('../../../../presets/schema/preset-pack.schema.json', import.meta.url), 'utf8'));
  for (const k of schema.required) assert.ok(k in doc, `thiếu ${k} theo preset-pack.schema.json`);
  assert.deepEqual(schema.properties.kind.enum, ['scene', 'note-style', 'easing', 'particle', 'note-transition', 'collection']);
  assert.deepEqual(schema.properties.license.enum, [...PRESET_LICENSES]);
  const r = await readPresetPack(zip);
  assert.equal(r.info.name, 'Neon dọc'); assert.equal(r.payload.kind, 'scene');
  assert.deepEqual(r.payload.kind === 'scene' && r.payload.scene.widgets.map((w) => w.type), sc.widgets.map((w) => w.type));
  assert.deepEqual(r.assets.map((a) => [a.name, [...a.bytes]]), [['logo.png', [...png]]]);
  assert.deepEqual(r.warnings, []);
});

test('loại khác: kiểu nốt (kẹp, bỏ trường lạ), easing (bezier), hạt (qua bộ kiểm widget Hạt)', async () => {
  const ns = await readPresetPack(await buildPresetPack(info, { kind: 'note-style', style: { glow: 5, nope: 1 } as never }));
  assert.deepEqual(ns.payload, { kind: 'note-style', style: { glow: 1 } });
  const ez = await readPresetPack(await buildPresetPack(info, { kind: 'easing', bezier: [2, 9, 0.5, 1] }));
  assert.deepEqual(ez.payload, { kind: 'easing', bezier: [1, 2, 0.5, 1] });
  const pt = await readPresetPack(await buildPresetPack(info, { kind: 'particle', properties: { perNote: 9999, shape: 'SQUARE' } }));
  assert.equal(pt.payload.kind, 'particle'); assert.equal((pt.payload as { properties: { shape: string } }).properties.shape, 'SQUARE');
});

test('từ chối: giấy phép ngoài danh sách, thiếu tên/tác giả, sai băm, thiếu tài nguyên, không phải zip, loại lạ, bản mới hơn, đường dẫn ..', async () => {
  assert.equal(await code(buildPresetPack({ ...info, license: 'GPL-3.0' }, { kind: 'easing', bezier: [0, 0, 1, 1] })), 'ERR_PRESET_LICENSE');
  assert.equal(await code(buildPresetPack({ ...info, author: ' ' }, { kind: 'easing', bezier: [0, 0, 1, 1] })), 'ERR_PRESET_INVALID');
  const good = unzipSync(await buildPresetPack(info, { kind: 'scene', scene: defaultScene() }, [{ name: 'a.png', bytes: png }]));
  const asset = Object.keys(good).find((f) => f.startsWith('assets/'))!;
  assert.equal(await code(readPresetPack(zipSync({ ...good, [asset]: new Uint8Array([...png, 9]) }))), 'ERR_PRESET_HASH');
  const { [asset]: _gone, ...noAsset } = good;
  assert.equal(await code(readPresetPack(zipSync(noAsset))), 'ERR_PRESET_INVALID');
  assert.equal(await code(readPresetPack(strToU8('{}'))), 'ERR_PRESET_INVALID');
  const mk = (patch: object) => zipSync({ 'preset.json': strToU8(JSON.stringify({ ...JSON.parse(strFromU8(good['preset.json'])), ...patch })) });
  assert.equal(await code(readPresetPack(mk({ kind: 'virus', assets: [] }))), 'ERR_PRESET_INVALID');
  assert.equal(await code(readPresetPack(mk({ formatVersion: 99, assets: [] }))), 'ERR_PRESET_INVALID');
  assert.equal(await code(readPresetPack(mk({ license: 'Proprietary', assets: [] }))), 'ERR_PRESET_LICENSE');
  assert.equal(await code(readPresetPack(zipSync({ ...good, '../evil.txt': strToU8('x') }))), 'ERR_PRESET_INVALID');
  assert.equal(await code(readPresetPack(new Uint8Array(70 * 1024 * 1024))), 'ERR_PRESET_TOO_LARGE');
});

test('danh sách giấy phép trùng với script kiểm preset cộng đồng', () => {
  assert.deepEqual([...PRESET_LICENSES], [...ALLOWED_LICENSES]);
});

test('bộ preset (T-111, D-66 A): nhiều scene, không mốc thời gian; tài nguyên dùng chung khử trùng; đọc lại đúng từng scene', async () => {
  const a = defaultScene('16:9'), b = defaultScene('16:9'); b.widgets.push({ ...createWidget(b, 'TEXT') });
  const zip = await buildCollectionPack(info, [{ name: 'Mở đầu', description: 'đoạn mở, nền tối', scene: a }, { name: 'Điệp khúc', description: '', scene: b }], [{ name: 'logo.png', bytes: png }, { name: 'copy.png', bytes: png }]);
  const files = unzipSync(zip), doc = JSON.parse(strFromU8(files['preset.json']));
  assert.equal(doc.kind, 'collection'); assert.equal(Object.keys(files).filter((f) => f.startsWith('assets/')).length, 1);
  assert.ok(!('sequence' in doc.payload) && !('cues' in doc.payload)); // không kèm kịch bản thời gian
  const schema = JSON.parse(fs.readFileSync(new URL('../../../../presets/schema/preset-pack.schema.json', import.meta.url), 'utf8'));
  assert.ok(schema.properties.kind.enum.includes('collection') && schema.properties.payload.properties.presets);
  const r = await readCollectionPack(zip);
  assert.deepEqual(r.items.map((i) => [i.name, i.description]), [['Mở đầu', 'đoạn mở, nền tối'], ['Điệp khúc', '']]);
  assert.equal(r.items[1].scene.widgets.length, b.widgets.length); assert.equal(r.assets.length, 1); assert.equal(r.info.name, info.name);
});

test('bộ preset: gói lẻ và bộ không đọc nhầm nhau; rỗng, trùng tên, quá trần, sai giấy phép đều bị từ chối bằng mã', async () => {
  const sc = defaultScene('16:9');
  const one = await buildPresetPack(info, { kind: 'scene', scene: sc }), many = await buildCollectionPack(info, [{ name: 'A', description: '', scene: sc }]);
  assert.equal(await code(readCollectionPack(one)), 'ERR_PRESET_INVALID');
  assert.equal(await code(readPresetPack(many)), 'ERR_PRESET_INVALID'); // bản cũ/đọc lẻ: từ chối rõ, không bỏ qua thầm lặng
  assert.equal(await code(buildCollectionPack(info, [])), 'ERR_PRESET_INVALID');
  assert.equal(await code(buildCollectionPack(info, [{ name: 'A', description: '', scene: sc }, { name: 'A', description: '', scene: sc }])), 'ERR_PRESET_INVALID');
  assert.equal(await code(buildCollectionPack(info, Array.from({ length: COLLECTION_MAX_PRESETS + 1 }, (_, i) => ({ name: `P${i}`, description: '', scene: sc })))), 'ERR_PRESET_TOO_LARGE');
  assert.equal(await code(buildCollectionPack({ ...info, license: 'GPL-3.0' }, [{ name: 'A', description: '', scene: sc }])), 'ERR_PRESET_LICENSE');
  const bad = unzipSync(many), d = JSON.parse(strFromU8(bad['preset.json'])); d.payload.presets[0].kind = 'easing';
  assert.equal(await code(readCollectionPack(zipSync({ 'preset.json': strToU8(JSON.stringify(d)) }))), 'ERR_PRESET_INVALID');
});

// ───── T-31: kiểm tài nguyên khi nạp gói (EXPRESSIONS §6.2) ─────
const svgOk = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect width="4" height="4"/></svg>');
const sceneOf = () => defaultScene('9:16');

test('T-31: SVG có script / on*= / liên kết ngoài trong gói bị từ chối bằng ERR_ASSET_UNSAFE; SVG sạch đi qua', async () => {
  const bad = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
  const ext = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><image href="https://evil.example/x.png"/></svg>');
  for (const b of [bad, ext]) {
    const zip = await buildPresetPack(info, { kind: 'scene', scene: sceneOf() }, [{ name: 'x.svg', bytes: b }]);
    assert.equal(await code(readPresetPack(zip)), 'ERR_ASSET_UNSAFE');
  }
  const r = await readPresetPack(await buildPresetPack(info, { kind: 'scene', scene: sceneOf() }, [{ name: 'ok.svg', bytes: svgOk }]));
  assert.equal(r.assets.length, 1);
});

test('T-31: ảnh quá 8192 px một cạnh hoặc header đọc không ra bị từ chối trước khi giải mã; tài nguyên quá 20 MB bị từ chối', async () => {
  const mk = (b: Uint8Array) => buildPresetPack(info, { kind: 'scene', scene: sceneOf() }, [{ name: 'a.png', bytes: b }]);
  assert.equal(await code(readPresetPack(await mk(pngOf(9000, 10)))), 'ERR_ASSET_TOO_LARGE');
  assert.equal(await code(readPresetPack(await mk(pngOf(8192, 8192)))), 'ok');
  assert.equal(await code(readPresetPack(await mk(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])))), 'ERR_ASSET_DECODE');
  const big = new Uint8Array(21 * 1024 * 1024); big.set(pngOf(8, 8));
  assert.equal(await code(readPresetPack(await mk(big), { ...PRESET_PACK_LIMITS, maxRatio: 1e9 })), 'ERR_ASSET_TOO_LARGE'); // (không nới tỉ lệ nén thì chặn ở lớp giải nén: ERR_PRESET_TOO_LARGE)
  assert.equal(await code(readPresetPack(await mk(big))), 'ERR_PRESET_TOO_LARGE');
});

test('T-31: ảnh mà scene dùng nhưng gói không mang theo được báo ở missingAssets (gói tự đủ thì rỗng)', async () => {
  const sc = sceneOf(), w = createWidget(sc, 'IMAGE');
  const id = await sha256Id(png);
  (w.properties as { asset: string }).asset = id; sc.widgets.push(w);
  const without = await readPresetPack(await buildPresetPack(info, { kind: 'scene', scene: sc }));
  assert.deepEqual(without.missingAssets, [id]);
  const withIt = await readPresetPack(await buildPresetPack(info, { kind: 'scene', scene: sc }, [{ name: 'logo.png', bytes: png }]));
  assert.deepEqual(withIt.missingAssets, []);
});

test('note-transition: đóng gói và đọc lại đúng, tên/giấy phép lấy từ vỏ gói, giá trị ngoài miền được kẹp kèm cảnh báo', async () => {
  const { DEFAULT_CUSTOM_TRANSITION } = await import('@dawviz/render-core');
  const tr = { ...DEFAULT_CUSTOM_TRANSITION, hit: { ...DEFAULT_CUSTOM_TRANSITION.hit, ms: 321, rotate: 30 } };
  const zip = await buildPresetPack(info, { kind: 'note-transition', transition: tr });
  const rd = await readPresetPack(zip);
  assert.equal(rd.payload.kind, 'note-transition'); assert.deepEqual(rd.warnings, []);
  const got = (rd.payload as { transition: typeof tr }).transition;
  assert.equal(got.hit.ms, 321); assert.equal(got.hit.rotate, 30); assert.equal(got.name, info.name); assert.equal(got.license, info.license);
  const files = unzipSync(zip), doc = JSON.parse(strFromU8(files['preset.json']));
  assert.equal(doc.kind, 'note-transition'); assert.equal(doc.payload.transition.name, info.name);
  doc.payload.transition.enter.ms = 1e9; doc.payload.transition.exit.ease = 'khong-co'; doc.payload.transition.zzz = 1;
  const bad = await readPresetPack(zipSync({ ...files, 'preset.json': strToU8(JSON.stringify(doc)) }));
  const t2 = (bad.payload as { transition: typeof tr & { zzz?: number } }).transition;
  assert.equal(t2.enter.ms, 3000); assert.equal(t2.exit.ease, DEFAULT_CUSTOM_TRANSITION.exit.ease); assert.ok(!('zzz' in t2));
  assert.ok(bad.warnings.length >= 2 && bad.warnings.every((w) => w.code === 'WARN_PRESET_VALUE'));
  assert.equal(await code(buildPresetPack({ ...info, license: 'GPL' }, { kind: 'note-transition', transition: tr })), 'ERR_PRESET_LICENSE');
});

// ───── Ảnh xem trước nhúng trong gói (T-31) ─────
test('ảnh xem trước: ghi preview.png + băm vào preset.json, đọc lại đúng từng byte, mọi loại', async () => {
  const pv = pngOf(320, 180), now = new Date('2026-12-01T00:00:00Z');
  const zip = await buildPresetPack(info, { kind: 'easing', bezier: [0.2, 0, 0.2, 1] }, [], now, pv);
  const files = unzipSync(zip), doc = JSON.parse(strFromU8(files['preset.json']));
  assert.deepEqual(Object.keys(files).sort(), ['preset.json', 'preview.png']);
  assert.deepEqual(doc.preview, { file: 'preview.png', sha256: (await sha256Id(pv)).slice(7), size: pv.length });
  const schema = JSON.parse(fs.readFileSync(new URL('../../../../presets/schema/preset-pack.schema.json', import.meta.url), 'utf8'));
  assert.ok(schema.properties.preview, 'lược đồ có mục preview');
  assert.deepEqual([...(await readPresetPack(zip)).preview!], [...pv]);
  assert.equal((await readPresetPack(await buildPresetPack(info, { kind: 'easing', bezier: [0.2, 0, 0.2, 1] }))).preview, undefined, 'không có ảnh thì không có trường');
});

test('ảnh xem trước: sai băm, thiếu tệp, không phải PNG, quá cỡ → lỗi có mã', async () => {
  const pv = pngOf(320, 180), zip = await buildPresetPack(info, { kind: 'easing', bezier: [0.2, 0, 0.2, 1] }, [], new Date('2026-12-01T00:00:00Z'), pv);
  const tamper = (fn: (f: Record<string, Uint8Array>, d: any) => void) => { const f = unzipSync(zip), d = JSON.parse(strFromU8(f['preset.json'])); fn(f, d); f['preset.json'] = strToU8(JSON.stringify(d)); return zipSync(f); };
  assert.equal(await code(readPresetPack(tamper((f) => { f['preview.png'] = pngOf(320, 181); }))), 'ERR_PRESET_HASH');
  assert.equal(await code(readPresetPack(tamper((f) => { delete f['preview.png']; }))), 'ERR_PRESET_INVALID');
  assert.equal(await code(buildPresetPack(info, { kind: 'easing', bezier: [0, 0, 1, 1] }, [], new Date('2026-12-01T00:00:00Z'), strToU8('not a png'))), 'ERR_PRESET_INVALID');
  assert.equal(await code(buildPresetPack(info, { kind: 'easing', bezier: [0, 0, 1, 1] }, [], new Date('2026-12-01T00:00:00Z'), pngOf(2000, 1000))), 'ERR_PRESET_TOO_LARGE');
  const big = new Uint8Array(PRESET_PREVIEW_LIMITS.maxBytes + 1); big.set(pngOf(10, 10));
  assert.throws(() => checkPreviewImage(big), (e: PresetPackError) => e.code === 'ERR_PRESET_TOO_LARGE');
  // preview.png không khai trong preset.json: bỏ như tệp thừa
  assert.equal((await readPresetPack(tamper((_f, d) => { delete d.preview; }))).preview, undefined);
});

test('embedPreview: thêm ảnh vào gói có sẵn mà không đổi nội dung khác; thay được ảnh cũ', async () => {
  const base = await buildPresetPack(info, { kind: 'note-style', style: { glow: 0.3 } }, [], new Date('2026-12-01T00:00:00Z'));
  const a = await embedPreview(base, pngOf(320, 180)), r = await readPresetPack(a), b = await readPresetPack(await embedPreview(a, pngOf(300, 170)));
  assert.deepEqual(r.payload, (await readPresetPack(base)).payload); assert.equal(r.info.name, info.name);
  assert.equal(r.preview!.length, 33); assert.deepEqual([...b.preview!.slice(16, 24)], [0, 0, 1, 44, 0, 0, 0, 170]);
  assert.equal(JSON.parse(strFromU8(unzipSync(a)['preset.json'])).createdAt, '2026-12-01T00:00:00.000Z');
  assert.equal(await code(embedPreview(base, strToU8('x'))), 'ERR_PRESET_INVALID');
});
