// npm run preset:check -- [--community] [--preview <ra.png|ra.gif|thư mục>] [--embed-preview] [--preview-format png|gif] [--preview-width N] [--known <thư mục>] [--json <tệp>] <tệp.json | tệp.dawviz-preset.zip…>
// Thoát mã 1 nếu có lỗi; in cảnh báo để người duyệt xem.
//   --preview   : sinh ảnh xem trước bằng Render Core trong Chromium của Playwright (T-31). Giá trị đuôi .png/.gif + đúng một tệp vào → ghi đúng tệp đó;
//                 giá trị khác → thư mục, mỗi tệp vào ra `<tên>.png` (hoặc .gif theo --preview-format, mặc định png). GIF = 2,4 s, 10 khung/giây.
//                 Ghi băm SHA-256 của tệp ảnh và băm trung bình 64 bit vào kết quả; ảnh trùng hoặc gần trùng giữa các tệp trong cùng lần chạy là cảnh báo.
//   --embed-preview : (cần --preview, định dạng png, đầu vào là gói .dawviz-preset.zip) ghi luôn ảnh vừa dựng vào gói thành `preview.png` (kèm băm SHA-256 trong preset.json), tại chỗ;
//                 ảnh nhúng cỡ ≤ 256 KiB, cạnh ≤ 640 px. Gói vẫn đọc được bằng ứng dụng; gói cộng đồng thiếu ảnh nhúng bị cảnh báo.
//   --known DIR : thư mục tài nguyên có sẵn (tệp lẻ và gói .dawviz-preset.zip): tài nguyên của gói trùng băm với chúng là cảnh báo.
//   --json FILE : ghi kết quả đầy đủ (kể cả băm ảnh) thành JSON.
import fs from 'node:fs';
import path from 'node:path';
import { checkPreset, checkPresetPack, knownAssetHashes } from './check.mjs';

const argv = process.argv.slice(2), flags = new Set(['--community']), withValue = new Set(['--preview', '--preview-format', '--preview-width', '--known', '--json']);
flags.add('--embed-preview');
const opt = {}, files = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (withValue.has(a)) opt[a] = argv[++i];
  else if (flags.has(a)) opt[a] = true;
  else if (a.startsWith('--')) { console.error(`tuỳ chọn lạ: ${a}`); process.exit(2); }
  else files.push(a);
}
const community = !!opt['--community'];
if (!files.length) { console.error('cần ít nhất một tệp preset .json hoặc .dawviz-preset.zip'); process.exit(2); }
const previewOut = opt['--preview'], single = previewOut && /\.(png|gif)$/i.test(previewOut);
if (single && files.length !== 1) { console.error('--preview <tệp.png|gif> chỉ dùng với đúng một tệp vào; nhiều tệp thì đưa thư mục'); process.exit(2); }
const format = single ? previewOut.slice(-3).toLowerCase() : (opt['--preview-format'] ?? 'png');
if (opt['--embed-preview'] && (!previewOut || format !== 'png')) { console.error('--embed-preview cần --preview với định dạng png'); process.exit(2); }
if (previewOut && !['png', 'gif'].includes(format)) { console.error('--preview-format phải là png hoặc gif'); process.exit(2); }
const known = opt['--known'] ? await knownAssetHashes(opt['--known']) : undefined;

let renderer, preview;
if (previewOut) {
  preview = await import('./preview.mjs');
  try { renderer = await preview.openRenderer(); }
  catch (e) { console.error(`không dựng được ảnh xem trước: ${e.message}`); process.exit(2); }
}
let bad = 0;
const results = [], previews = [];
try {
  for (const f of files) {
    const bytes = fs.readFileSync(f), opts = { community, known, now: () => performance.now() };
    const r = /\.zip$/i.test(f) ? await checkPresetPack(f, bytes, opts) : checkPreset(f, bytes, opts);
    if (previewOut && r.ok) {
      const src = await preview.previewSourceOf(f, bytes), { sanitizeScene } = await import('../../packages/render-core/src/index.ts');
      const scene = src && preview.previewSceneOf(src.kind, src.data, sanitizeScene), isEase = src?.kind === 'easing' && format === 'png';
      if (!scene && !isEase) r.warnings.push(`loại "${r.kind}" không có ảnh xem trước`);
      else {
        const out = single ? previewOut : path.join(previewOut, `${path.basename(f).replace(/(\.dawviz-preset\.zip|\.json)$/i, '')}.${format}`);
        const t0 = performance.now(), width = Number(opt['--preview-width']) || undefined;
        const pr = isEase ? await preview.makeEasingPreview(renderer, src.data, { width }) : await preview.makePreview(renderer, scene, { format, width });
        fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, pr.bytes);
        if (opt['--embed-preview'] && /\.zip$/i.test(f)) {
          try { const { embedPreview } = await import('../../apps/web/src/lib/presetPack.ts'); fs.writeFileSync(f, await embedPreview(new Uint8Array(bytes), new Uint8Array(pr.bytes))); r.embedded = true; }
          catch (e) { r.errors.push(`không ghi được ảnh vào gói: ${e.code ?? ''} ${e.message}`); r.ok = false; }
        }
        r.preview = { file: out, format, width: pr.width, height: pr.height, frames: pr.frames, bytes: pr.bytes.length, sha256: pr.sha256, ahash: pr.ahash, totalMs: Math.round(performance.now() - t0) };
        previews.push({ name: f, sha256: pr.sha256, ahash: pr.ahash });
      }
    }
    results.push({ file: f, ...r });
    console.log(`${r.ok ? '✓' : '✗'} ${f} (${r.kind}${r.stats.widgets !== undefined ? `, ${r.stats.widgets} widget, ${r.stats.expressions} biểu thức, khung chậm nhất ${r.stats.worstFrameMs} ms` : ''})`);
    for (const e of r.errors) console.log(`  lỗi: ${e}`);
    for (const w of r.warnings) console.log(`  cảnh báo: ${w}`);
    if (r.preview) console.log(`  xem trước: ${r.preview.file} (${r.preview.width}×${r.preview.height}, ${r.preview.frames} khung, ${r.preview.bytes} byte, sha256 ${r.preview.sha256.slice(0, 16)}…, ahash ${r.preview.ahash}, ${r.preview.totalMs} ms)`);
    if (!r.ok) bad++;
  }
  if (previews.length > 1) {
    for (const d of preview.findDuplicatePreviews(previews)) {
      console.log(`  cảnh báo: ảnh xem trước ${d.kind === 'identical' ? 'GIỐNG HỆT' : `gần trùng (cách ${d.distance}/64 bit)`}: ${d.a} và ${d.b}`);
      const r = results.find((x) => x.file === d.b); r?.warnings.push(`ảnh xem trước ${d.kind === 'identical' ? 'giống hệt' : 'gần trùng'} ${d.a}`);
    }
  }
} finally { await renderer?.close(); }
if (opt['--json']) fs.writeFileSync(opt['--json'], JSON.stringify(results, null, 2) + '\n');
process.exit(bad ? 1 : 0);
