// Test ảnh xem trước của preset:check (T-31): nguồn vẽ, kiểm trùng băm tài nguyên và ảnh; dựng thật cần Chromium của Playwright (không có thì bỏ qua).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { zipSync, strToU8 } from 'fflate';
import { sanitizeScene, widgetPreviewScene } from '../../packages/render-core/src/index.ts';
import { buildPresetPack, readPresetPack } from '../../apps/web/src/lib/presetPack.ts';
import { execFileSync } from 'node:child_process';
import { checkPresetPack, knownAssetHashes } from './check.mjs';
import { encodePng } from './png.mjs';
import { previewSceneOf, previewSourceOf, findDuplicatePreviews, openRenderer, makePreview, makeEasingPreview } from './preview.mjs';

const paper = JSON.parse(fs.readFileSync(new URL('../../presets/scene/paper-16x9.json', import.meta.url), 'utf8'));
const png = new Uint8Array(encodePng(new Uint8Array(4 * 4 * 4).fill(200), 4, 4)); // Uint8Array thật: Buffer.slice() dùng chung vùng nhớ nên sha256Id của ứng dụng sẽ băm sai
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const info = { name: 'Gói thử', author: 'Tester', license: 'CC0-1.0', description: '' };

test('previewSceneOf: scene, kiểu nốt, hạt có scene; easing không có', () => {
  assert.equal(previewSceneOf('scene', paper, sanitizeScene).widgets.length, 7);
  const ns = previewSceneOf('note-style', { cornerRadius: 3 }, sanitizeScene);
  assert.equal(ns.widgets[0].type, 'PIANO_ROLL');
  const pa = previewSceneOf('particle', { count: 7 }, sanitizeScene);
  assert.equal(pa.widgets[0].type, 'PARTICLES');
  assert.equal(previewSceneOf('easing', {}, sanitizeScene), null);
  assert.equal(previewSceneOf('note-transition', {}, sanitizeScene).widgets[0].properties.transition, 'custom');
  assert.equal(JSON.stringify(previewSceneOf('particle', {}, sanitizeScene)).includes('preview-PARTICLES'), true);
});

test('previewSourceOf: đọc .json (scene / note-style), JSON hỏng và gói', async () => {
  assert.equal((await previewSourceOf('a.json', Buffer.from(JSON.stringify(paper)))).kind, 'scene');
  assert.deepEqual(await previewSourceOf('a.json', Buffer.from(JSON.stringify({ kind: 'note-style', style: { x: 1 } }))), { kind: 'note-style', data: { x: 1 } });
  assert.equal(await previewSourceOf('a.json', Buffer.from('{')), null);
  const pack = await buildPresetPack(info, { kind: 'scene', scene: sanitizeScene(paper).scene });
  assert.equal((await previewSourceOf('a.dawviz-preset.zip', pack)).kind, 'scene');
  assert.equal(await previewSourceOf('a.dawviz-preset.zip', Buffer.from('rác')), null);
});

test('findDuplicatePreviews: giống hệt (băm tệp), gần trùng (băm trung bình), khác', () => {
  const d = findDuplicatePreviews([
    { name: 'a', sha256: 'x1', ahash: '0123456789abcdef' },
    { name: 'b', sha256: 'x1', ahash: 'ffffffffffffffff' },
    { name: 'c', sha256: 'x2', ahash: '0123456789abcdee' },
    { name: 'd', sha256: 'x3', ahash: 'fedcba9876543210' },
  ]);
  assert.deepEqual(d.map((x) => [x.a, x.b, x.kind]), [['a', 'b', 'identical'], ['a', 'c', 'near']]);
});

test('gói: tài nguyên trùng băm với tài nguyên có sẵn và trùng trong cùng gói đều là cảnh báo', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'known-'));
  try {
    fs.mkdirSync(path.join(dir, 'assets/backgrounds/x'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'assets/backgrounds/x/bg.png'), png);
    const known = await knownAssetHashes(dir);
    assert.equal(known.get(sha(png)), 'assets/backgrounds/x/bg.png');
    assert.equal((await knownAssetHashes(path.join(dir, 'khong-co'))).size, 0);
    const pack = await buildPresetPack(info, { kind: 'scene', scene: sanitizeScene(paper).scene }, [{ name: 'a.png', bytes: png }]);
    const r = await checkPresetPack('p.dawviz-preset.zip', pack, { known });
    assert.ok(r.warnings.some((w) => w.includes('trùng băm với tài nguyên có sẵn') && w.includes('bg.png')), r.warnings.join('|'));
    assert.deepEqual(r.stats.assetHashes, [sha(png)]);
    // gói nằm trong thư mục "có sẵn" cũng được tính
    fs.writeFileSync(path.join(dir, 'cu.dawviz-preset.zip'), pack);
    assert.ok([...(await knownAssetHashes(dir)).values()].some((v) => v.startsWith('assets/') || v.includes('cu.dawviz-preset.zip')));
    // không có known: không cảnh báo trùng
    assert.ok(!(await checkPresetPack('p.dawviz-preset.zip', pack, {})).warnings.some((w) => w.includes('trùng băm')));
    // cùng một tệp liệt kê hai lần trong gói
    const id = sha(png), file = `assets/asset-${id.slice(0, 16)}-a.png`;
    const doc = { format: 'dawviz-preset', formatVersion: 1, kind: 'scene', ...info, payload: { scene: paper }, assets: [{ file, sha256: id, size: png.length }, { file, sha256: id, size: png.length }] };
    const dup = zipSync({ 'preset.json': strToU8(JSON.stringify(doc)), [file]: png });
    const r2 = await checkPresetPack('d.dawviz-preset.zip', dup, {});
    assert.ok(r2.warnings.some((w) => w.includes('trùng băm') && w.includes('cùng gói')), r2.warnings.join('|'));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

// Dựng thật cần Chromium của Playwright (npx playwright install chromium): máy không có thì bỏ qua, không tính là hỏng.
let renderer = null, skip = false;
try { renderer = await openRenderer(); } catch (e) { skip = e.code === 'PREVIEW_NO_BROWSER' ? 'không có Chromium của Playwright' : false; if (!skip) throw e; }
test('makePreview: PNG đúng cỡ và tất định theo điểm ảnh; GIF 24 khung; hai preset khác nhau cho băm khác', { skip }, async () => {
  const a = await makePreview(renderer, paper), b = await makePreview(renderer, paper);
  assert.equal(a.sha256, b.sha256); assert.equal(a.ahash, b.ahash);
  assert.deepEqual([a.width, a.height, a.frames], [320, 180, 1]);
  assert.equal(a.bytes.subarray(1, 4).toString(), 'PNG');
  const c = await makePreview(renderer, previewSceneOf('note-style', { cornerRadius: 3 }, sanitizeScene));
  assert.notEqual(a.sha256, c.sha256);
  const g = await makePreview(renderer, paper, { format: 'gif', width: 160 });
  assert.equal(g.bytes.subarray(0, 6).toString(), 'GIF89a'); assert.equal(g.frames, 24); assert.deepEqual([g.width, g.height], [160, 90]);
  const w = await renderer.widgets(['PIANO_ROLL', 'TRACK_INFO'], 160, 2);
  assert.equal(w.out.length, 2); assert.equal(w.out[0].rgba.length, 160 * 90 * 4);
  assert.ok(w.out[0].rgba.some((v, i) => i % 4 === 0 && v !== w.out[0].rgba[0]), 'ảnh không phẳng');
  assert.ok(widgetPreviewScene('PIANO_ROLL'));
});

// ───── Ảnh xem trước nhúng trong gói (T-31): đọc cùng định dạng với ứng dụng ─────
test('gói có preview.png: preset:check đọc được, ghi vào kết quả; gói cộng đồng thiếu ảnh bị cảnh báo', async () => {
  const pv = new Uint8Array(encodePng(new Uint8Array(320 * 180 * 4).fill(90), 320, 180));
  const withPv = await buildPresetPack(info, { kind: 'easing', bezier: [0.2, 0, 0.2, 1] }, [], new Date('2026-12-01T00:00:00Z'), pv);
  const without = await buildPresetPack(info, { kind: 'easing', bezier: [0.2, 0, 0.2, 1] }, [], new Date('2026-12-01T00:00:00Z'));
  const a = await checkPresetPack('e.dawviz-preset.zip', withPv, { community: true }), b = await checkPresetPack('e.dawviz-preset.zip', without, { community: true });
  assert.ok(a.ok && b.ok);
  assert.equal(a.stats.preview.sha256, sha(pv)); assert.deepEqual(a.warnings, []);
  assert.equal(b.stats.preview, undefined); assert.ok(b.warnings.some((w) => w.includes('preview.png')));
  assert.equal((await previewSourceOf('e.dawviz-preset.zip', withPv)).kind, 'easing');
  assert.equal((await previewSourceOf('t.dawviz-preset.zip', await buildPresetPack(info, { kind: 'note-transition', transition: { name: 'x', license: 'CC0-1.0' } }))).kind, 'note-transition');
  // gói sai băm ảnh bị từ chối ngay ở bộ đọc
  const bad = zipSync({ ...(await import('fflate')).unzipSync(withPv), 'preview.png': new Uint8Array(encodePng(new Uint8Array(16 * 16 * 4).fill(1), 16, 16)) });
  assert.equal((await checkPresetPack('e.dawviz-preset.zip', bad, {})).ok, false);
});

test('CLI --embed-preview: dựng ảnh bằng Render Core rồi ghi vào gói tại chỗ; ứng dụng đọc lại được; gói đọc sai cờ thì báo', { skip: skip || false }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'embed-'));
  try {
    const f = path.join(dir, 'ease.dawviz-preset.zip'), out = path.join(dir, 'out');
    fs.writeFileSync(f, await buildPresetPack(info, { kind: 'easing', bezier: [0.3, -0.4, 0.7, 1.4] }, [], new Date('2026-12-01T00:00:00Z')));
    execFileSync(process.execPath, ['scripts/preset-check/cli.mjs', '--preview', out, '--embed-preview', f], { cwd: new URL('../..', import.meta.url), stdio: 'pipe' });
    const r = await readPresetPack(new Uint8Array(fs.readFileSync(f)));
    assert.equal(r.payload.kind, 'easing'); assert.deepEqual(r.preview, new Uint8Array(fs.readFileSync(path.join(out, 'ease.png'))));
    assert.equal(Buffer.from(r.preview.subarray(1, 4)).toString(), 'PNG');
    assert.throws(() => execFileSync(process.execPath, ['scripts/preset-check/cli.mjs', '--embed-preview', f], { cwd: new URL('../..', import.meta.url), stdio: 'pipe' }), /./);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('makeEasingPreview: PNG 320×180 tất định, hai đường cong khác nhau cho băm khác', { skip }, async () => {
  const a = await makeEasingPreview(renderer, [0.3, 0, 0.2, 1]), b = await makeEasingPreview(renderer, [0.3, 0, 0.2, 1]), c = await makeEasingPreview(renderer, [0.8, -0.5, 0.1, 1.5]);
  assert.deepEqual([a.width, a.height], [320, 180]); assert.equal(a.sha256, b.sha256); assert.notEqual(a.sha256, c.sha256);
});
test.after(async () => { await renderer?.close(); });
