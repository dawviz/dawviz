// T-16: sinh `index.json` (danh mục có băm SHA-256) cho presets/ và assets/, kiểm từng preset bằng preset-check (--community).
// T-25 (2026-12-03): thêm loại easing / particle / note-transition (presets/<loại>/), phông (chỉ giấy phép phông cho phép) và ảnh nền (kiểm magic bytes,
// cạnh ảnh), mức tin cậy `trust` từ `trust.json`, tỉ lệ khung `aspect` của scene, ảnh xem trước `preview` từ tệp `<slug>.preview.png` cạnh preset.
// Dùng: node scripts/community/build-index.mjs [--root <thư mục gốc>] [--out <tệp>] [--check]
//   (không có --out: in ra stdout; --check: thoát mã 1 nếu --out không khớp nội dung sinh ra)
// Cùng script này chạy trong repo `dawviz-community` sau khi tách (root = gốc repo đó).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkPreset, ALLOWED_LICENSES } from '../preset-check/check.mjs';
import { imageDimensions, sniff } from '../../apps/web/src/lib/sessionAssets.ts';

const MAX_ASSET_BYTES = 2 * 1024 * 1024;
/** Phông được nặng hơn ảnh nền: phông CJK (Noto Sans SC ~8 MB) không cắt nhỏ được mà không mất chữ (OI-13). Ứng dụng vẫn chặn mỗi mục ở 20 MB (library.ts). */
const MAX_FONT_BYTES = 10 * 1024 * 1024;
const ASSET_EXT = /\.(woff2|woff|ttf|otf|png|jpe?g|webp|svg)$/i;
/** Phông chỉ nhận giấy phép phông mở (COMMUNITY-CONTENT §4): OFL và các giấy phép rộng tương đương; CC-BY/CC-BY-SA không dùng cho phông. */
export const FONT_LICENSES = Object.freeze(['OFL-1.1', 'Apache-2.0', 'MIT', 'CC0-1.0']);
/** Mức tin cậy trong index (AD-15, EXPRESSIONS §6.1); thiếu = 'community' (thấp nhất). */
export const TRUST_LEVELS = Object.freeze(['official', 'reviewed', 'community']);
/** Thư mục theo loại trong presets/: tệp nằm sai thư mục là lỗi (tránh scene giả dạng kiểu nốt và ngược lại). */
const KIND_DIRS = Object.freeze({ scene: 'scene', 'note-style': 'note-style', easing: 'easing', particle: 'particle', 'note-transition': 'note-transition' });
export const PREVIEW_LIMITS = Object.freeze({ maxBytes: 256 * 1024, maxEdge: 640 });
const MAX_EDGE = 8192;
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const slug = /^[a-z0-9][a-z0-9-]*$/;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

/**
 * Thu hồi (AD-15 §6.3): `revoked.json` ở gốc là mảng `[{ sha256 | path, reason, date }]`. Mục khớp (theo băm hoặc đường dẫn) vẫn nằm trong index,
 * thêm `revoked: { reason, date }` để ứng dụng biết ẩn khỏi danh sách và cảnh báo người đã cài. Băm/đường dẫn không còn khớp tệp nào chỉ là cảnh báo
 * (tệp đã xoá khỏi repo thì mục thu hồi cũ không được chặn CI).
 */
function applyRevoked(root, entries, errors, warnings) {
  const file = path.join(root, 'revoked.json');
  if (!fs.existsSync(file)) return;
  let list; try { list = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { errors.push('revoked.json: JSON hỏng'); return; }
  if (!Array.isArray(list)) { errors.push('revoked.json: phải là mảng'); return; }
  list.forEach((r, i) => {
    const at = 'revoked.json[' + i + ']';
    if (!r || typeof r !== 'object') { errors.push(at + ': phải là đối tượng'); return; }
    const hasSha = typeof r.sha256 === 'string' && /^[0-9a-f]{64}$/.test(r.sha256), hasPath = typeof r.path === 'string' && r.path !== '';
    if (!hasSha && !hasPath) { errors.push(at + ': cần "sha256" (64 hex thường) hoặc "path"'); return; }
    if (typeof r.reason !== 'string' || !r.reason.trim()) { errors.push(at + ': thiếu "reason"'); return; }
    if (typeof r.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) { errors.push(at + ': "date" phải dạng YYYY-MM-DD'); return; }
    const hit = entries.filter((e) => (hasSha && e.sha256 === r.sha256) || (hasPath && e.path === r.path));
    if (!hit.length) warnings.push(at + ': không khớp mục nào trong danh mục (bỏ qua)');
    for (const e of hit) e.revoked = { reason: r.reason.trim(), date: r.date };
  });
}

/** Tỉ lệ khung của preset scene: `canvas.aspectRatio` (vd "16:9") nếu hợp lệ, không thì rút gọn designWidth:designHeight. */
export function sceneAspect(json) {
  const c = json && typeof json === 'object' ? json.canvas : null;
  if (!c || typeof c !== 'object') return null;
  if (typeof c.aspectRatio === 'string' && /^\d{1,3}:\d{1,3}$/.test(c.aspectRatio)) return c.aspectRatio;
  const w = Math.round(Number(c.designWidth)), h = Math.round(Number(c.designHeight));
  if (!(w > 0 && h > 0)) return null;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), g = gcd(w, h);
  return w / g + ':' + h / g;
}
/** Ảnh xem trước cạnh preset: PNG thật, ≤ 256 KiB, cạnh ≤ 640 px (cùng giới hạn `preview.png` trong gói, T-31). Trả lý do lỗi hoặc null. */
export function previewProblem(b) {
  if (sniff(b)?.ext !== 'png') return 'ảnh xem trước phải là PNG';
  if (b.length > PREVIEW_LIMITS.maxBytes) return 'ảnh xem trước vượt ' + PREVIEW_LIMITS.maxBytes + ' byte';
  const d = imageDimensions(b);
  if (!d) return 'không đọc được cỡ ảnh xem trước';
  if (Math.max(d.width, d.height) > PREVIEW_LIMITS.maxEdge) return 'ảnh xem trước cạnh ' + Math.max(d.width, d.height) + ' px, vượt ' + PREVIEW_LIMITS.maxEdge;
  return null;
}
/** Tài nguyên: loại theo magic bytes (không tin đuôi tệp), phông là WOFF2/WOFF/TTF/OTF, ảnh nền là PNG/JPEG/WebP có cạnh ≤ 8192 px đọc từ header. */
function assetProblem(group, b) {
  const s = sniff(b);
  if (group === 'fonts') return s?.kind === 'font' ? null : 'không phải tệp phông (WOFF2/WOFF/TTF/OTF)';
  if (!s || s.kind !== 'image' || s.ext === 'gif') return 'ảnh nền phải là PNG, JPEG hoặc WebP';
  const d = imageDimensions(b);
  if (!d) return 'không đọc được cỡ ảnh';
  if (Math.max(d.width, d.height) > MAX_EDGE) return 'cạnh ảnh ' + Math.max(d.width, d.height) + ' px, vượt ' + MAX_EDGE;
  return null;
}

/**
 * Mức tin cậy (AD-15, EXPRESSIONS §6.1): `trust.json` ở gốc (người duy trì giữ, CODEOWNERS) là mảng `[{ path, level, reviewedBy? }]`.
 * `path` là đường dẫn một tệp hoặc tiền tố thư mục kết thúc bằng "/"; `level` là "official" (ví dụ chính thức của dự án) hoặc "reviewed"
 * (đã duyệt, cần `reviewedBy`: 1–5 tên GitHub). Khớp cụ thể nhất thắng (tệp > tiền tố dài hơn). Mục không khớp gì = "community" (mức thấp nhất).
 * Ảnh xem trước của mục không có mức riêng.
 */
function applyTrust(root, entries, errors, warnings) {
  for (const e of entries) e.trust = 'community';
  const file = path.join(root, 'trust.json');
  if (!fs.existsSync(file)) return;
  let list; try { list = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { errors.push('trust.json: JSON hỏng'); return; }
  if (!Array.isArray(list)) { errors.push('trust.json: phải là mảng'); return; }
  const rules = [];
  list.forEach((r, i) => {
    const at = 'trust.json[' + i + ']';
    if (!r || typeof r !== 'object') { errors.push(at + ': phải là đối tượng'); return; }
    if (typeof r.path !== 'string' || !/^(presets|assets)\//.test(r.path) || r.path.includes('..')) { errors.push(at + ': "path" phải bắt đầu bằng presets/ hoặc assets/'); return; }
    if (r.level !== 'official' && r.level !== 'reviewed') { errors.push(at + ': "level" phải là "official" hoặc "reviewed"'); return; }
    const by = r.reviewedBy;
    if (by !== undefined && (!Array.isArray(by) || by.length < 1 || by.length > 5 || !by.every((x) => typeof x === 'string' && /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(x)))) { errors.push(at + ': "reviewedBy" phải là 1–5 tên GitHub'); return; }
    if (r.level === 'reviewed' && !by) { errors.push(at + ': mức "reviewed" cần "reviewedBy"'); return; }
    rules.push({ ...r, at });
  });
  const hits = new Set();
  for (const e of entries) {
    let best = null;
    for (const r of rules) {
      const ok = r.path.endsWith('/') ? e.path.startsWith(r.path) : e.path === r.path;
      if (ok && (!best || (!r.path.endsWith('/') && best.path.endsWith('/')) || (r.path.endsWith('/') === best.path.endsWith('/') && r.path.length > best.path.length))) best = r;
    }
    if (!best) continue;
    hits.add(best.at); e.trust = best.level;
    if (best.reviewedBy) e.reviewedBy = [...best.reviewedBy];
  }
  for (const r of rules) if (!hits.has(r.at)) warnings.push(r.at + ': không khớp mục nào trong danh mục (bỏ qua)');
}

/** @returns {{ index: object, errors: string[], warnings: string[] }} Hàm thuần theo hệ tệp: không ghi gì. */
export function buildIndex(root) {
  const errors = [], warnings = [], entries = [];
  const rel = (f) => path.relative(root, f).split(path.sep).join('/');
  const all = walk(path.join(root, 'presets')).sort();
  const previews = new Set(all.filter((f) => f.endsWith('.preview.png')));
  for (const f of all) {
    if (!f.endsWith('.json') || rel(f).startsWith('presets/schema/') || rel(f).startsWith('presets/examples/') || rel(f) === 'presets/index.json') continue;
    const bytes = fs.readFileSync(f);
    const name = path.basename(f, '.json');
    if (!slug.test(name)) errors.push(rel(f) + ': tên tệp phải là slug a-z0-9-');
    const r = checkPreset(rel(f), bytes, { community: true });
    if (!r.ok) errors.push(...r.errors.map((e) => rel(f) + ': ' + e));
    const dir = rel(f).split('/')[1];
    if (Object.values(KIND_DIRS).includes(dir) && KIND_DIRS[r.kind] && KIND_DIRS[r.kind] !== dir) errors.push(rel(f) + ': preset loại "' + r.kind + '" phải nằm trong presets/' + KIND_DIRS[r.kind] + '/');
    let json = {}; try { json = JSON.parse(bytes.toString('utf8')); } catch { /* đã báo ở checkPreset */ }
    const entry = { path: rel(f), kind: r.kind, name: json.name ?? json.presetName ?? name, author: json.author ?? null, license: json.license ?? null, bytes: bytes.length, sha256: sha256(bytes) };
    if (r.kind === 'scene') { const a = sceneAspect(json); if (a) entry.aspect = a; }
    const pv = f.slice(0, -'.json'.length) + '.preview.png';
    if (previews.has(pv)) {
      previews.delete(pv);
      const b = fs.readFileSync(pv), p = previewProblem(b);
      if (p) errors.push(rel(pv) + ': ' + p);
      else entry.preview = { path: rel(pv), bytes: b.length, sha256: sha256(b) };
    }
    entries.push(entry);
  }
  for (const pv of previews) warnings.push(rel(pv) + ': ảnh xem trước không có preset cùng tên (bỏ qua)');
  // Tài nguyên: mỗi thư mục assets/<fonts|backgrounds>/<slug>/ có meta.json (license SPDX) và tệp dữ liệu.
  for (const group of ['fonts', 'backgrounds']) {
    const dir = path.join(root, 'assets', group);
    if (!fs.existsSync(dir)) continue;
    for (const d of fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
      const base = path.join(dir, d.name);
      const metaFile = path.join(base, 'meta.json');
      if (!slug.test(d.name)) errors.push(rel(base) + ': tên thư mục phải là slug a-z0-9-');
      if (!fs.existsSync(metaFile)) { errors.push(rel(base) + ': thiếu meta.json'); continue; }
      let meta = {}; try { meta = JSON.parse(fs.readFileSync(metaFile, 'utf8')); } catch { errors.push(rel(metaFile) + ': JSON hỏng'); continue; }
      if (!ALLOWED_LICENSES.includes(meta.license)) errors.push(rel(metaFile) + ': giấy phép "' + meta.license + '" không nằm trong danh sách cho phép');
      else if (group === 'fonts' && !FONT_LICENSES.includes(meta.license)) errors.push(rel(metaFile) + ': phông chỉ nhận giấy phép ' + FONT_LICENSES.join(', ') + ' (không nhận "' + meta.license + '")');
      if (!meta.author || !meta.source) errors.push(rel(metaFile) + ': cần "author" và "source"');
      if (!fs.existsSync(path.join(base, 'LICENSE')) && !meta.license) errors.push(rel(base) + ': thiếu LICENSE');
      const files = walk(base).filter((f) => ASSET_EXT.test(f));
      if (!files.length) errors.push(rel(base) + ': không có tệp dữ liệu');
      for (const f of files.sort()) {
        const bytes = fs.readFileSync(f);
        const maxBytes = group === 'fonts' ? MAX_FONT_BYTES : MAX_ASSET_BYTES;
        if (bytes.length > maxBytes) errors.push(rel(f) + ': vượt ' + maxBytes + ' byte');
        const p = assetProblem(group, bytes);
        if (p) errors.push(rel(f) + ': ' + p);
        // Nhiều tệp trong một thư mục (vd. Regular + Bold): tên mục kèm tên tệp để phân biệt (và họ phông khi cài không trùng nhau).
        const base = meta.name ?? d.name, nm = files.length > 1 ? base + ' ' + path.basename(f).replace(/\.[^.]+$/, '') : base;
        entries.push({ path: rel(f), kind: group === 'fonts' ? 'font' : 'background', name: nm, author: meta.author ?? null, license: meta.license ?? null, credit: meta.credit ?? null, bytes: bytes.length, sha256: sha256(bytes) });
      }
    }
  }
  applyRevoked(root, entries, errors, warnings);
  applyTrust(root, entries, errors, warnings);
  return { index: { format: 'dawviz-community-index', formatVersion: 1, entries }, errors, warnings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), val = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : undefined);
  const root = path.resolve(val('--root') ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
  const out = val('--out');
  const { index, errors, warnings } = buildIndex(root);
  for (const w of warnings) console.error('cảnh báo: ' + w);
  if (errors.length) { for (const e of errors) console.error('lỗi: ' + e); process.exit(1); }
  const text = JSON.stringify(index, null, 2) + '\n';
  if (a.includes('--check')) {
    if (!out || !fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== text) { console.error('index.json cũ hoặc thiếu: chạy lại build-index.mjs --out ' + (out ?? '<tệp>')); process.exit(1); }
    console.log('index.json khớp (' + index.entries.length + ' mục).');
  } else if (out) { fs.writeFileSync(out, text); console.log('Đã ghi ' + out + ' (' + index.entries.length + ' mục).'); }
  else process.stdout.write(text);
}
