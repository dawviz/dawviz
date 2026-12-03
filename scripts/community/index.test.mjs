// Test của build-index.mjs (T-16): preset hiện có hợp lệ, băm đúng; tài nguyên sai quy tắc bị báo.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { buildIndex } from './build-index.mjs';
import { stageCatalog, catalogFiles } from './stage-catalog.mjs';

const repoRoot = path.join(import.meta.dirname, '..', '..');

test('repo hiện tại: mọi preset hợp lệ, có băm đúng', () => {
  const { index, errors } = buildIndex(repoRoot);
  assert.deepEqual(errors, []);
  assert.ok(index.entries.length >= 5);
  const e = index.entries.find((x) => x.path === 'presets/note-style/neon.json');
  assert.equal(e.sha256, crypto.createHash('sha256').update(fs.readFileSync(path.join(repoRoot, e.path))).digest('hex'));
  assert.equal(e.license, 'Apache-2.0');
});

test('revoked.json: đánh dấu theo băm hoặc đường dẫn, vẫn giữ mục; sai định dạng bị báo; không khớp chỉ cảnh báo', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dvz-rev-'));
  fs.mkdirSync(path.join(d, 'presets/note-style'), { recursive: true });
  for (const n of ['flat', 'neon']) fs.copyFileSync(path.join(repoRoot, 'presets/note-style', n + '.json'), path.join(d, 'presets/note-style', n + '.json'));
  const neon = buildIndex(d).index.entries.find((e) => e.path.endsWith('neon.json'));
  fs.writeFileSync(path.join(d, 'revoked.json'), JSON.stringify([
    { sha256: neon.sha256, reason: 'Giấy phép sai', date: '2026-12-01' },
    { path: 'presets/note-style/flat.json', reason: 'Báo cáo vi phạm', date: '2026-12-02' },
    { path: 'presets/note-style/da-xoa.json', reason: 'Cũ', date: '2026-11-01' },
  ]));
  const r = buildIndex(d);
  assert.deepEqual(r.errors, []);
  assert.equal(r.index.entries.length, 2);
  assert.deepEqual(r.index.entries.find((e) => e.path.endsWith('neon.json')).revoked, { reason: 'Giấy phép sai', date: '2026-12-01' });
  assert.deepEqual(r.index.entries.find((e) => e.path.endsWith('flat.json')).revoked, { reason: 'Báo cáo vi phạm', date: '2026-12-02' });
  assert.equal(r.warnings.length, 1);
  fs.writeFileSync(path.join(d, 'revoked.json'), JSON.stringify([{ reason: 'x', date: '2026-12-01' }, { path: 'a', date: 'hôm qua', reason: 'x' }, { path: 'a', reason: '', date: '2026-12-01' }]));
  assert.equal(buildIndex(d).errors.length, 3);
  fs.writeFileSync(path.join(d, 'revoked.json'), '{');
  assert.ok(buildIndex(d).errors[0].includes('JSON hỏng'));
});

test('repo hiện tại không có mục bị thu hồi', () => {
  assert.ok(!buildIndex(repoRoot).index.entries.some((e) => e.revoked));
});

test('tài nguyên thiếu meta.json, giấy phép lạ, tên không phải slug đều bị báo', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dvz-'));
  const mk = (p, c) => { fs.mkdirSync(path.dirname(path.join(d, p)), { recursive: true }); fs.writeFileSync(path.join(d, p), c); };
  mk('assets/fonts/ok-font/meta.json', JSON.stringify({ name: 'Ok', author: 'A', source: 'https://x', license: 'OFL-1.1' }));
  mk('assets/fonts/ok-font/a.woff2', 'x');
  mk('assets/fonts/no-meta/a.woff2', 'x');
  mk('assets/backgrounds/Bad_Name/meta.json', JSON.stringify({ author: 'A', source: 's', license: 'All-Rights-Reserved' }));
  mk('assets/backgrounds/Bad_Name/a.png', 'x');
  const { index, errors } = buildIndex(d);
  assert.equal(index.entries.filter((e) => e.path.includes('ok-font')).length, 1);
  assert.ok(errors.some((e) => e.includes('no-meta') && e.includes('meta.json')));
  assert.ok(errors.some((e) => e.includes('All-Rights-Reserved')));
  assert.ok(errors.some((e) => e.includes('Bad_Name') && e.includes('slug')));
});

test('stage-catalog: chép index.json và đúng các tệp index trỏ tới; đổi nguồn chỉ là đổi --src', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'dvz-stage-'));
  const idx = stageCatalog(repoRoot, path.join(out, 'community'));
  const written = JSON.parse(fs.readFileSync(path.join(out, 'community/index.json'), 'utf8'));
  assert.deepEqual(written, idx);
  for (const e of idx.entries) {
    const b = fs.readFileSync(path.join(out, 'community', ...e.path.split('/')));
    assert.equal(crypto.createHash('sha256').update(b).digest('hex'), e.sha256);
  }
  assert.ok(!fs.existsSync(path.join(out, 'community/presets/index.json')), 'không chép index.json của nguồn thành mục');
  assert.equal(catalogFiles(repoRoot).files.size, idx.entries.length);
  const bad = fs.mkdtempSync(path.join(os.tmpdir(), 'dvz-stage-bad-'));
  fs.mkdirSync(path.join(bad, 'assets/fonts/x'), { recursive: true }); fs.writeFileSync(path.join(bad, 'assets/fonts/x/a.woff2'), 'x');
  assert.throws(() => stageCatalog(bad, path.join(out, 'bad')), /không hợp lệ/);
});

// ───── T-25 phần thêm (2026-12-03): loại mới, phông/ảnh nền, mức tin cậy, tỉ lệ khung, ảnh xem trước ─────
const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));
const put = (d, p, c) => { fs.mkdirSync(path.dirname(path.join(d, p)), { recursive: true }); fs.writeFileSync(path.join(d, p), c); };
/** PNG tối thiểu đủ để đọc cạnh từ IHDR (không giải mã). */
const pngOf = (w, h) => { const b = Buffer.alloc(33); Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b); b.writeUInt32BE(13, 8); b.write('IHDR', 12); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); return b; };
const TRANSITION = { enter: { ms: 320, ease: 'linear', scaleX: 0.5, scaleY: 0.5, dx: 0, dy: 0, opacity: 0, rotate: 0, ripple: 0.4, glow: 0 } };
const meta = (license, extra = {}) => JSON.stringify({ name: 'X', author: 'A', source: 'https://example.test', license, ...extra });

test('loại easing / particle / note-transition: kiểm bằng bộ đọc của ứng dụng, sai thư mục hoặc thiếu nội dung là lỗi', () => {
  const d = tmp('dvz-kinds-');
  put(d, 'presets/easing/soft-out.json', JSON.stringify({ kind: 'easing', name: 'Soft out', author: 'A', license: 'CC0-1.0', bezier: [0.2, 0, 0.2, 1] }));
  put(d, 'presets/particle/dust.json', JSON.stringify({ kind: 'particle', name: 'Dust', author: 'A', license: 'CC0-1.0', properties: { count: 40 } }));
  put(d, 'presets/note-transition/pop.json', JSON.stringify({ kind: 'note-transition', name: 'Pop', author: 'A', license: 'CC0-1.0', transition: TRANSITION }));
  const ok = buildIndex(d);
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(ok.index.entries.map((e) => e.kind).sort(), ['easing', 'note-transition', 'particle']);
  put(d, 'presets/easing/bad.json', JSON.stringify({ kind: 'easing', name: 'Bad', author: 'A', license: 'CC0-1.0', bezier: [1, 2] }));
  put(d, 'presets/note-style/lost.json', JSON.stringify({ kind: 'particle', name: 'Lost', author: 'A', license: 'CC0-1.0', properties: {} }));
  put(d, 'presets/note-transition/empty.json', JSON.stringify({ kind: 'note-transition', name: 'E', author: 'A', license: 'CC0-1.0' }));
  const bad = buildIndex(d).errors;
  assert.ok(bad.some((e) => e.includes('bad.json') && e.includes('bezier')));
  assert.ok(bad.some((e) => e.includes('lost.json') && e.includes('presets/particle/')));
  assert.ok(bad.some((e) => e.includes('empty.json') && e.includes('transition')));
});

test('phông chỉ nhận giấy phép phông mở; tài nguyên kiểm magic bytes và cạnh ảnh; nhiều tệp trong một thư mục có tên riêng', () => {
  const d = tmp('dvz-assets-');
  put(d, 'assets/fonts/ok/meta.json', meta('OFL-1.1', { name: 'Ok Sans' }));
  put(d, 'assets/fonts/ok/ok-regular.woff2', Buffer.from('wOF2rest'));
  put(d, 'assets/fonts/ok/ok-bold.woff2', Buffer.from('wOF2more'));
  put(d, 'assets/fonts/ccby/meta.json', meta('CC-BY-4.0'));
  put(d, 'assets/fonts/ccby/a.woff2', Buffer.from('wOF2x'));
  put(d, 'assets/fonts/fake/meta.json', meta('OFL-1.1'));
  put(d, 'assets/fonts/fake/a.woff2', Buffer.from('not a font'));
  put(d, 'assets/backgrounds/sky/meta.json', meta('CC0-1.0', { name: 'Sky' }));
  put(d, 'assets/backgrounds/sky/sky.png', pngOf(1920, 1080));
  put(d, 'assets/backgrounds/huge/meta.json', meta('CC0-1.0'));
  put(d, 'assets/backgrounds/huge/a.png', pngOf(9000, 100));
  const { index, errors } = buildIndex(d);
  assert.ok(errors.some((e) => e.includes('ccby') && e.includes('phông chỉ nhận')));
  assert.ok(errors.some((e) => e.includes('fake/a.woff2') && e.includes('không phải tệp phông')));
  assert.ok(errors.some((e) => e.includes('huge/a.png') && e.includes('9000')));
  assert.ok(!errors.some((e) => e.includes('/ok/') || e.includes('sky')));
  assert.deepEqual(index.entries.filter((e) => e.path.includes('/ok/')).map((e) => e.name).sort(), ['Ok Sans ok-bold', 'Ok Sans ok-regular']);
  assert.equal(index.entries.find((e) => e.path.endsWith('sky.png')).name, 'Sky');
});

test('giới hạn dung lượng: phông ≤ 10 MiB (CJK, OI-13), ảnh nền ≤ 2 MiB', () => {
  const d = tmp('dvz-size-');
  const pad = (head, n) => Buffer.concat([Buffer.from(head), Buffer.alloc(n - head.length)]);
  put(d, 'assets/fonts/cjk/meta.json', meta('OFL-1.1', { name: 'CJK' }));
  put(d, 'assets/fonts/cjk/cjk.otf', pad('OTTO', 8 * 1024 * 1024));
  put(d, 'assets/fonts/too-big/meta.json', meta('OFL-1.1'));
  put(d, 'assets/fonts/too-big/a.otf', pad('OTTO', 10 * 1024 * 1024 + 1));
  put(d, 'assets/backgrounds/big/meta.json', meta('CC0-1.0'));
  put(d, 'assets/backgrounds/big/a.png', Buffer.concat([pngOf(100, 100), Buffer.alloc(2 * 1024 * 1024)]));
  const { errors } = buildIndex(d);
  assert.ok(!errors.some((e) => e.includes('cjk')));
  assert.ok(errors.some((e) => e.includes('too-big/a.otf') && e.includes('vượt')));
  assert.ok(errors.some((e) => e.includes('big/a.png') && e.includes('vượt')));
});

test('trust.json: mức chính thức / đã duyệt theo tệp hoặc tiền tố (cụ thể nhất thắng), mặc định cộng đồng; sai định dạng bị báo', () => {
  const d = tmp('dvz-trust-');
  for (const n of ['flat', 'neon', 'outline']) fs.cpSync(path.join(repoRoot, 'presets/note-style', n + '.json'), path.join(d, 'presets/note-style', n + '.json'));
  assert.ok(buildIndex(d).index.entries.every((e) => e.trust === 'community' && !e.reviewedBy));
  put(d, 'trust.json', JSON.stringify([
    { path: 'presets/note-style/', level: 'official' },
    { path: 'presets/note-style/neon.json', level: 'reviewed', reviewedBy: ['alice', 'bob'] },
    { path: 'presets/scene/', level: 'official' },
  ]));
  const r = buildIndex(d), by = (n) => r.index.entries.find((e) => e.path.endsWith(n));
  assert.deepEqual(r.errors, []);
  assert.equal(by('flat.json').trust, 'official'); assert.equal(by('outline.json').trust, 'official');
  assert.equal(by('neon.json').trust, 'reviewed'); assert.deepEqual(by('neon.json').reviewedBy, ['alice', 'bob']);
  assert.equal(r.warnings.length, 1, 'quy tắc không khớp gì chỉ là cảnh báo');
  put(d, 'trust.json', JSON.stringify([{ path: 'presets/x.json', level: 'vip' }, { path: '../x', level: 'official' }, { path: 'presets/x.json', level: 'reviewed' }, { path: 'presets/x.json', level: 'reviewed', reviewedBy: ['có dấu'] }]));
  assert.equal(buildIndex(d).errors.length, 4);
  put(d, 'trust.json', '[');
  assert.ok(buildIndex(d).errors[0].includes('trust.json'));
});

test('scene có aspect; ảnh <slug>.preview.png kèm vào mục (kiểm PNG, cỡ, cạnh) và stage-catalog chép theo', () => {
  const d = tmp('dvz-pv-');
  fs.cpSync(path.join(repoRoot, 'presets/scene/paper-1x1.json'), path.join(d, 'presets/scene/paper-1x1.json'));
  fs.cpSync(path.join(repoRoot, 'presets/scene/paper-16x9.json'), path.join(d, 'presets/scene/paper-16x9.json'));
  put(d, 'presets/scene/paper-1x1.preview.png', pngOf(320, 320));
  put(d, 'presets/scene/orphan.preview.png', pngOf(10, 10));
  const r = buildIndex(d), sq = r.index.entries.find((e) => e.path.endsWith('paper-1x1.json'));
  assert.deepEqual(r.errors, []);
  assert.equal(sq.aspect, '1:1'); assert.equal(r.index.entries.find((e) => e.path.endsWith('paper-16x9.json')).aspect, '16:9');
  assert.equal(sq.preview.path, 'presets/scene/paper-1x1.preview.png');
  assert.equal(sq.preview.sha256, crypto.createHash('sha256').update(pngOf(320, 320)).digest('hex'));
  assert.ok(r.warnings.some((w) => w.includes('orphan')));
  assert.equal(r.index.entries.length, 2, 'ảnh xem trước không thành mục riêng');
  const out = tmp('dvz-pv-out-');
  stageCatalog(d, out);
  assert.ok(fs.existsSync(path.join(out, 'presets/scene/paper-1x1.preview.png')));
  put(d, 'presets/scene/paper-16x9.preview.png', pngOf(1280, 720));
  assert.ok(buildIndex(d).errors.some((e) => e.includes('paper-16x9.preview.png') && e.includes('1280')));
  put(d, 'presets/scene/paper-16x9.preview.png', 'GIF89a');
  assert.ok(buildIndex(d).errors.some((e) => e.includes('phải là PNG')));
});
