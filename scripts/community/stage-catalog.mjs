// T-25: chép danh mục đã duyệt vào thư mục phục vụ CÙNG ORIGIN với ứng dụng (CSP connect-src 'self', AD-15 §6.2).
// Dùng: node scripts/community/stage-catalog.mjs --out <thư mục đích> [--src <gốc danh mục>]
//   --src mặc định là gốc repo này (presets/ + assets/); sau T-16 chỉ cần trỏ --src tới bản clone dawviz/dawviz-community.
// Đích có index.json (sinh mới bằng buildIndex, kèm revoked) và đúng các tệp mà index trỏ tới, giữ nguyên đường dẫn tương đối.
// `catalogFiles` dùng chung cho plugin Vite của dev server (apps/web/vite.config.ts) để dev và bản demo cùng một nguồn.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildIndex } from './build-index.mjs';

/** @returns {{ index: object, errors: string[], files: Map<string, string> }} files: đường dẫn tương đối trong index (mục và ảnh xem trước `preview.path`) → đường dẫn tuyệt đối trên đĩa. */
export function catalogFiles(root) {
  const { index, errors } = buildIndex(root);
  const files = new Map(index.entries.flatMap((e) => [e.path, ...(e.preview ? [e.preview.path] : [])]).map((p) => [p, path.join(root, ...p.split('/'))]));
  return { index, errors, files };
}

export function stageCatalog(root, out) {
  const { index, errors, files } = catalogFiles(root);
  if (errors.length) throw new Error('Danh mục không hợp lệ:\n' + errors.join('\n'));
  fs.rmSync(out, { recursive: true, force: true });
  for (const [rel, abs] of files) { const to = path.join(out, ...rel.split('/')); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(abs, to); }
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 2) + '\n');
  return index;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), val = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : undefined);
  const out = val('--out');
  if (!out) { console.error('Thiếu --out <thư mục đích>'); process.exit(2); }
  const src = path.resolve(val('--src') ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
  try { const idx = stageCatalog(src, path.resolve(out)); console.log('Đã chép danh mục (' + idx.entries.length + ' mục) từ ' + src + ' vào ' + out); }
  catch (e) { console.error(e.message); process.exit(1); }
}
