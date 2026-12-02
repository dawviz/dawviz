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
