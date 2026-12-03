// Kiểm preset cộng đồng (T-31, EXPRESSIONS §6.2, COMMUNITY-CONTENT §3): hàm thuần `checkPreset` + CLI. Không cần mạng, không có secret: chạy được trong CI
// của repo cộng đồng ở chế độ chỉ đọc. Kiểm JSON, cỡ tệp, tên tệp, giấy phép SPDX (danh sách cho phép), bộ đọc preset không cảnh báo, MỌI biểu thức
// hợp lệ (@dawviz/expr), không có URL ngoài, và dựng thử N khung bằng Render Core để đo ngân sách bước biểu thức và thời gian (cảnh báo, không chặn).
// Gói .dawviz-preset.zip (checkPresetPack) dùng đúng bộ đọc của ứng dụng: băm, giấy phép, cỡ, magic bytes, SVG không mã chủ động/liên kết ngoài, cạnh ảnh (T-31).
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { presetPayloadOf } from '../../apps/web/src/lib/presetPack.ts';
import { previewSampleAst, sanitizeScene, sanitizeStyle, DEFAULT_NOTE_STYLE, layoutFrame, buildIndex, buildSceneHud, compileExpr, animatablePaths, SceneError } from '../../packages/render-core/src/index.ts';

/** Giấy phép SPDX được nhận (COMMUNITY-CONTENT §3–4): phân phối lại được. */
export const ALLOWED_LICENSES = Object.freeze(['CC0-1.0', 'CC-BY-4.0', 'CC-BY-SA-4.0', 'MIT', 'Apache-2.0', 'OFL-1.1', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC']);
/** Loại preset nhỏ (một tệp JSON lẻ, ≤ 16 KB); mọi `kind` khác là scene. */
export const SMALL_KINDS = Object.freeze(['note-style', 'easing', 'particle', 'note-transition']);
export const LIMITS = Object.freeze({ noteStyleBytes: 16 * 1024, sceneBytes: 1024 * 1024, frames: 60, frameMsWarn: 50 });
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/;

/** AST tổng hợp (4 track, 16 s, có marker/lời/automation) để dựng thử khung: dùng chung với ảnh xem trước (Render Core: previewSampleAst). */
export const sampleAst = previewSampleAst;

/** Mọi URL trong chuỗi của tài liệu (preset không được trỏ ra ngoài). */
function urls(v, out = []) {
  if (typeof v === 'string') { if (/\b(?:https?|ftp|data|javascript):/i.test(v)) out.push(v.slice(0, 80)); }
  else if (Array.isArray(v)) v.forEach((x) => urls(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => urls(x, out));
  return out;
}

/**
 * Kiểm một tệp preset. `opts.community` = bắt buộc `license` (preset dựng sẵn của ứng dụng không cần). `opts.now` = đồng hồ (ms) để đo thời gian khung.
 * Trả `{ ok, kind, errors[], warnings[], stats }`; lỗi chặn merge, cảnh báo để người duyệt xem.
 */
export function checkPreset(name, bytes, opts = {}) {
  const errors = [], warnings = [], stats = {};
  const base = path.basename(name);
  if (opts.community && !SLUG.test(base)) errors.push(`tên tệp "${base}" phải là slug chữ thường a-z0-9- và đuôi .json`);
  let raw;
  try { raw = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); } catch (e) { return { ok: false, kind: 'unknown', errors: [`không phải JSON UTF-8 hợp lệ: ${e.message}`], warnings, stats }; }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, kind: 'unknown', errors: ['preset phải là đối tượng JSON'], warnings, stats };
  const kind = SMALL_KINDS.includes(raw.kind) ? raw.kind : 'scene';
  const max = kind === 'scene' ? LIMITS.sceneBytes : LIMITS.noteStyleBytes;
  if (bytes.length > max) errors.push(`tệp ${bytes.length} byte, vượt ${max}`);
  if (opts.community || raw.license !== undefined) {
    if (typeof raw.license !== 'string') errors.push('thiếu trường "license" (SPDX)');
    else if (!ALLOWED_LICENSES.includes(raw.license)) errors.push(`giấy phép "${raw.license}" không nằm trong danh sách cho phép: ${ALLOWED_LICENSES.join(', ')}`);
  }
  for (const u of urls(raw)) errors.push(`có URL ngoài: ${u}`);

  if (kind === 'note-style') {
    const style = raw.style && typeof raw.style === 'object' ? raw.style : null;
    if (!style) errors.push('thiếu "style"');
    else {
      const clean = sanitizeStyle({ ...DEFAULT_NOTE_STYLE, ...style });
      for (const [k, v] of Object.entries(style)) {
        if (!(k in DEFAULT_NOTE_STYLE)) warnings.push(`style.${k}: trường lạ, bị bỏ khi nạp`);
        else if (JSON.stringify(clean[k]) !== JSON.stringify(v)) warnings.push(`style.${k}: ${JSON.stringify(v)} ngoài miền, nạp thành ${JSON.stringify(clean[k])}`);
      }
    }
    return { ok: errors.length === 0, kind, errors, warnings, stats };
  }
  if (kind !== 'scene') {
    // Easing, hạt, chuyển động nốt (T-25): đúng bộ đọc của ứng dụng (presetPayloadOf), giá trị bị kẹp/thay là cảnh báo cho người duyệt.
    if (opts.community && (typeof raw.name !== 'string' || !raw.name.trim())) errors.push('thiếu "name"');
    const ws = [];
    try { presetPayloadOf(kind, raw, { name: String(raw.name ?? ''), license: String(raw.license ?? '') }, ws); }
    catch (e) { errors.push(`${e.code ?? 'ERR_PRESET_INVALID'}: ${e.message}`); }
    if (kind === 'easing' && Array.isArray(raw.bezier) && raw.bezier.length === 4 && (raw.bezier[0] < 0 || raw.bezier[0] > 1 || raw.bezier[2] < 0 || raw.bezier[2] > 1)) warnings.push('bezier: x1/x2 ngoài [0, 1], bị kẹp khi nạp');
    for (const w of ws) warnings.push(`${w.code} ${w.details?.path ?? ''}: ${w.message}`);
    return { ok: errors.length === 0, kind, errors, warnings, stats };
  }

  let scene;
  try { const r = sanitizeScene(raw); scene = r.scene; for (const w of r.warnings) (w.code === 'WARN_PRESET_UNSAFE_KEY' ? errors : warnings).push(`${w.code} ${w.details.path}: ${w.message}`); }
  catch (e) { return { ok: false, kind, errors: [...errors, e instanceof SceneError ? `${e.code}: ${e.message}` : String(e)], warnings, stats }; }
  // Biểu thức: bộ đọc preset đã bỏ biểu thức lỗi (kèm cảnh báo); ở đây biểu thức lỗi là LỖI chặn merge.
  let exprs = 0;
  (Array.isArray(raw.widgets) ? raw.widgets : []).forEach((w, i) => {
    if (!w || typeof w !== 'object' || !w.animate || typeof w.animate !== 'object') return;
    const kinds = animatablePaths(w.type);
    for (const [p, a] of Object.entries(w.animate)) {
      if (!a || typeof a.expr !== 'string') continue;
      exprs++;
      try { compileExpr(a.expr, kinds.get(p) ?? 'number'); } catch (e) { errors.push(`widgets[${i}].animate.${p}: biểu thức lỗi ${e.code ?? ''} ở ký tự ${e.pos ?? 0}: ${e.message}`); }
    }
  });
  stats.widgets = scene.widgets.length; stats.expressions = exprs;
  // Dựng thử khung: ngân sách bước biểu thức (tất định) và thời gian (chỉ cảnh báo, phụ thuộc máy CI).
  const ast = sampleAst(), index = buildIndex(ast.tracks, ast.meta.totalDurationSeconds);
  const issues = new Map();
  const derived = { index, brightness: {}, hud: buildSceneHud(scene, ast, index), fontsReady: true, onExprIssue: (x) => issues.set(`${x.widgetId}.${x.path}:${x.code}`, (issues.get(`${x.widgetId}.${x.path}:${x.code}`) ?? 0) + 1) };
  const now = opts.now, frames = opts.frames ?? LIMITS.frames;
  let worst = 0;
  for (let f = 0; f < frames; f++) {
    const t = (f / frames) * ast.meta.totalDurationSeconds, a = now ? now() : 0;
    try { layoutFrame(scene, derived, ast, t); } catch (e) { errors.push(`dựng khung t=${t.toFixed(2)} ném lỗi: ${e.message}`); break; }
    if (now) worst = Math.max(worst, now() - a);
  }
  for (const [k, n] of issues) (k.endsWith('ERR_EXPR_BUDGET') ? errors : warnings).push(`biểu thức ${k} (${n}/${frames} khung)`);
  if (now) { stats.worstFrameMs = Math.round(worst * 10) / 10; if (worst > LIMITS.frameMsWarn) warnings.push(`khung chậm nhất ${stats.worstFrameMs} ms (> ${LIMITS.frameMsWarn} ms trên máy CI)`); }
  return { ok: errors.length === 0, kind, errors, warnings, stats };
}

/**
 * Gói `.dawviz-preset.zip` (T-24): đọc bằng đúng bộ đọc của ứng dụng (băm, giấy phép, cỡ, đường dẫn), rồi kiểm nội dung như preset .json.
 * Bất đồng bộ vì băm SHA-256 dùng WebCrypto.
 */
export async function checkPresetPack(name, bytes, opts = {}) {
  const { readPresetPack } = await import('../../apps/web/src/lib/presetPack.ts');
  let r;
  try { r = await readPresetPack(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)); }
  catch (e) { return { ok: false, kind: 'pack', errors: [`${e.code ?? 'ERR_PRESET_INVALID'}: ${e.message}`], warnings: [], stats: {} }; }
  const base = path.basename(name).replace(/\.dawviz-preset\.zip$/i, '.json');
  const p = r.payload;
  const raw = p.kind === 'scene' ? { ...p.scene, license: r.info.license }
    : p.kind === 'note-style' ? { kind: 'note-style', license: r.info.license, style: p.style }
    : null;
  // Ảnh xem trước nhúng (T-31): bộ đọc của ứng dụng đã kiểm băm, định dạng PNG, cỡ tệp và cạnh (lỗi ném ở trên). Gói cộng đồng nên có ảnh: thiếu là cảnh báo cho người duyệt.
  const pv = r.preview ? { bytes: r.preview.length, sha256: crypto.createHash('sha256').update(r.preview).digest('hex') } : undefined;
  const noPv = opts.community && !pv ? ['gói không kèm ảnh xem trước (preview.png); dựng bằng --preview … --embed-preview'] : [];
  if (!raw) return { ok: true, kind: p.kind, errors: [], warnings: noPv, stats: { assets: r.assets.length, ...(pv ? { preview: pv } : {}) } };
  const res = checkPreset(base, new TextEncoder().encode(JSON.stringify(raw)), opts);
  res.warnings.push(...noPv);
  // Tài nguyên (T-31): bộ đọc của ứng dụng đã kiểm magic bytes, cỡ, SVG và cạnh ảnh (lỗi ném ở trên). Ở đây thêm: gói cộng đồng phải TỰ ĐỦ (ảnh scene dùng
  // mà gói không mang theo là lỗi chặn; ở chế độ thường chỉ cảnh báo), và tài nguyên thừa không ai dùng là cảnh báo cho người duyệt.
  const missing = r.missingAssets ?? [];
  if (missing.length) (opts.community ? res.errors : res.warnings).push(`ảnh được dùng nhưng không có trong gói (${missing.length}): ${missing.map((m) => m.slice(0, 19)).join(', ')}`);
  // Kiểm trùng băm tài nguyên (T-31): trùng nhau trong gói, và trùng với tài nguyên có sẵn (`opts.known` = Map băm → nhãn, xem knownAssetHashes): người duyệt nên bảo gói dùng lại bản có sẵn.
  const hashes = r.assets.map((a) => ({ name: a.name, sha256: crypto.createHash('sha256').update(a.bytes).digest('hex') }));
  const seen = new Map();
  for (const h of hashes) {
    if (seen.has(h.sha256)) res.warnings.push(`tài nguyên "${h.name}" trùng băm với "${seen.get(h.sha256)}" trong cùng gói (sha256:${h.sha256.slice(0, 12)}…)`);
    else seen.set(h.sha256, h.name);
    const known = opts.known?.get(h.sha256);
    if (known) res.warnings.push(`tài nguyên "${h.name}" trùng băm với tài nguyên có sẵn: ${known} (sha256:${h.sha256.slice(0, 12)}…); nên dùng lại bản có sẵn`);
  }
  res.ok = res.errors.length === 0;
  return { ...res, stats: { ...res.stats, assets: r.assets.length, assetHashes: hashes.map((h) => h.sha256), ...(pv ? { preview: pv } : {}) } };
}

/**
 * Băm SHA-256 của mọi tài nguyên có sẵn dưới thư mục `dir` (tệp lẻ, và tài nguyên bên trong các gói `.dawviz-preset.zip`) → Map băm hex → nhãn (đường dẫn tương đối).
 * Gói hỏng bị bỏ qua (chúng sẽ báo lỗi khi tự được kiểm). Thư mục không tồn tại → Map rỗng.
 */
export async function knownAssetHashes(dir) {
  const out = new Map();
  if (!fs.existsSync(dir)) return out;
  const { readPresetPack } = await import('../../apps/web/src/lib/presetPack.ts');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(dir)) {
    const rel = path.relative(dir, f).split(path.sep).join('/'), bytes = fs.readFileSync(f);
    if (/\.dawviz-preset\.zip$/i.test(f)) {
      try { for (const a of (await readPresetPack(new Uint8Array(bytes))).assets) { const h = crypto.createHash('sha256').update(a.bytes).digest('hex'); if (!out.has(h)) out.set(h, `${rel} › ${a.name}`); } } catch { /* gói hỏng */ }
    } else { const h = crypto.createHash('sha256').update(bytes).digest('hex'); if (!out.has(h)) out.set(h, rel); }
  }
  return out;
}
