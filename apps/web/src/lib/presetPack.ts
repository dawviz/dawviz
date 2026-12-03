// Gói preset để chia sẻ (T-24, REQ-STORAGE-06, CUSTOMIZATION §6.2–6.3): `.dawviz-preset.zip` gồm `preset.json` (vỏ chung + nội dung theo loại)
// và tài nguyên `assets/…` (ảnh, SVG, phông) kèm SHA-256, tuỳ chọn thêm `preview.png` (ảnh xem trước 320×180 dựng bằng Render Core, T-31; cũng có SHA-256 trong preset.json). Giấy phép SPDX bắt buộc, trong danh sách cho phép. Đọc lại: kiểm cỡ/số tệp/tỉ lệ nén,
// băm từng tài nguyên, đọc nội dung qua đúng bộ kiểm của loại (trường lạ bỏ, giá trị ngoài miền kẹp). Lược đồ: presets/schema/preset-pack.schema.json.
// Không DOM; test ở presetPack.test.ts. Preset mở từ gói luôn mang nhãn "chưa kiểm duyệt" (thư viện cộng đồng có kiểm duyệt là 1.1).
import { unzipSync, zipSync, strFromU8, strToU8 } from 'fflate';
import { DEFAULT_NOTE_STYLE, sanitizeCustomTransition, sanitizeScene, sanitizeStyle, sanitizeWidgetProps, silentSanitizer, type CustomNoteTransition, type NoteStyle, type Sanitizer, type SceneDocument, type SceneWarning } from '@dawviz/render-core';
import { clampBezier, type Bezier } from './easeCurve.ts';
import { ASSET_LIMITS, imageDimensions, missingAssets, packAssetName, sha256Id, sniff, svgProblems } from './sessionAssets.ts';

export const PRESET_FORMAT = 'dawviz-preset', PRESET_FORMAT_VERSION = 1;
export const PRESET_KINDS = ['scene', 'note-style', 'easing', 'particle', 'note-transition'] as const;
export type PresetKind = (typeof PRESET_KINDS)[number];
/** Giấy phép SPDX được nhận (cùng danh sách với scripts/preset-check, COMMUNITY-CONTENT §3–4). */
export const PRESET_LICENSES = Object.freeze(['CC0-1.0', 'CC-BY-4.0', 'CC-BY-SA-4.0', 'MIT', 'Apache-2.0', 'OFL-1.1', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC']);
export const PRESET_PACK_LIMITS = Object.freeze({ maxBytes: 60 * 1024 * 1024, maxUnzipped: 120 * 1024 * 1024, maxEntries: 65, maxJson: 2 * 1024 * 1024, maxRatio: 60 });
export const PRESET_EXT = '.dawviz-preset.zip';
/** Ảnh xem trước nhúng trong gói (T-31): tệp `preview.png` ở gốc gói, ghi trong preset.json (`preview: { file, sha256, size }`). Chỉ PNG, cỡ và cạnh bị chặn. */
export const PRESET_PREVIEW_FILE = 'preview.png';
export const PRESET_PREVIEW_LIMITS = Object.freeze({ maxBytes: 256 * 1024, maxEdge: 640 });

export type PresetPayload =
  | { kind: 'scene'; scene: SceneDocument }
  | { kind: 'note-style'; style: Partial<NoteStyle> }
  | { kind: 'easing'; bezier: Bezier }
  | { kind: 'particle'; properties: Record<string, unknown> }
  /** Chuyển động nốt tự dựng (T-18/T-24, 0.15.0): bốn pha, mỗi pha có độ dài, easing và sáu kênh số; tên/giấy phép lấy từ vỏ gói. */
  | { kind: 'note-transition'; transition: CustomNoteTransition };
export interface PresetInfo { name: string; author: string; license: string; description: string }
export interface PresetAsset { name: string; bytes: Uint8Array }
/** Mã của tài nguyên (ERR_ASSET_*, cùng chuỗi dịch với nạp tệp lẻ, T-21) dùng khi MỘT TÀI NGUYÊN trong gói bị từ chối (T-31, EXPRESSIONS §6.2). */
export type PresetPackErrorCode = 'ERR_PRESET_INVALID' | 'ERR_PRESET_TOO_LARGE' | 'ERR_PRESET_LICENSE' | 'ERR_PRESET_HASH' | 'ERR_ASSET_TOO_LARGE' | 'ERR_ASSET_UNSAFE' | 'ERR_ASSET_UNSUPPORTED' | 'ERR_ASSET_DECODE';
export class PresetPackError extends Error {
  code: PresetPackErrorCode; details?: Record<string, unknown>;
  constructor(code: PresetPackErrorCode, message: string, details?: Record<string, unknown>) { super(message); this.name = 'PresetPackError'; this.code = code; this.details = details; }
}

const clean = (s: unknown, max: number) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '');
/** Tên tệp gói: slug chữ thường a-z0-9- (bỏ dấu), thêm đuôi `.dawviz-preset.zip`. */
export function presetFileName(name: string): string {
  const slug = name.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'preset';
  return `${slug}${PRESET_EXT}`;
}

/** Đóng gói. Ném PresetPackError khi thiếu tên/tác giả hoặc giấy phép không nằm trong danh sách. */
/** `preview`: ảnh PNG xem trước (tuỳ chọn, xem PRESET_PREVIEW_LIMITS); ảnh sai định dạng hoặc quá cỡ → PresetPackError (không ghi gói thiếu ảnh thầm lặng). */
export async function buildPresetPack(info: PresetInfo, payload: PresetPayload, assets: readonly PresetAsset[] = [], now = new Date(), preview?: Uint8Array): Promise<Uint8Array> {
  const { kind, ...body } = payload;
  if (payload.kind === 'note-transition') (body as { transition: CustomNoteTransition }).transition = { ...payload.transition, name: clean(info.name, 60), license: info.license };
  return packDoc(info, kind, body, assets, now, preview);
}
/** Kiểm ảnh xem trước: PNG thật (magic bytes + IHDR), cỡ tệp và cạnh trong giới hạn. Ném PresetPackError. */
export function checkPreviewImage(data: Uint8Array, limits = PRESET_PREVIEW_LIMITS): { width: number; height: number } {
  if (data.length > limits.maxBytes) throw new PresetPackError('ERR_PRESET_TOO_LARGE', 'preview too large', { file: PRESET_PREVIEW_FILE, size: data.length, max: limits.maxBytes });
  const dim = sniff(data)?.ext === 'png' ? imageDimensions(data) : null;
  if (!dim) throw new PresetPackError('ERR_PRESET_INVALID', 'preview must be a PNG image', { file: PRESET_PREVIEW_FILE });
  if (Math.max(dim.width, dim.height) > limits.maxEdge) throw new PresetPackError('ERR_PRESET_TOO_LARGE', 'preview image too large', { file: PRESET_PREVIEW_FILE, width: dim.width, height: dim.height, max: limits.maxEdge });
  return dim;
}
async function packDoc(info: PresetInfo, kind: string, body: object, assets: readonly PresetAsset[], now: Date, preview?: Uint8Array): Promise<Uint8Array> {
  const name = clean(info.name, 60), author = clean(info.author, 60), description = clean(info.description, 500);
  if (!name || !author) throw new PresetPackError('ERR_PRESET_INVALID', 'name and author are required');
  if (!PRESET_LICENSES.includes(info.license)) throw new PresetPackError('ERR_PRESET_LICENSE', 'license not allowed', { license: info.license });
  const files: Record<string, Uint8Array> = {}, list: { file: string; sha256: string; size: number }[] = [];
  const seen = new Set<string>();
  for (const a of assets) {
    const id = await sha256Id(a.bytes), file = `assets/${packAssetName({ id, name: a.name })}`;
    if (seen.has(id)) continue; // cùng nội dung (dù khác tên) chỉ một tệp
    seen.add(id);
    files[file] = a.bytes; list.push({ file, sha256: id.slice(7), size: a.bytes.length });
  }
  let previewRef: { file: string; sha256: string; size: number } | undefined;
  if (preview) { checkPreviewImage(preview); files[PRESET_PREVIEW_FILE] = preview; previewRef = { file: PRESET_PREVIEW_FILE, sha256: (await sha256Id(preview)).slice(7), size: preview.length }; }
  const doc = { format: PRESET_FORMAT, formatVersion: PRESET_FORMAT_VERSION, kind, name, author, license: info.license, ...(description ? { description } : {}), createdAt: now.toISOString(), ...(previewRef ? { preview: previewRef } : {}), payload: body, assets: list };
  files['preset.json'] = strToU8(JSON.stringify(doc, null, 2));
  return zipSync(files, { level: 6, mtime: now });
}

/**
 * Kiểm trùng băm tài nguyên của gói với tài nguyên có sẵn trong phiên (T-31): cùng băm → dùng lại bản có sẵn (không thêm bản thứ hai);
 * cùng tên nhưng khác nội dung → vẫn thêm (băm là danh tính) nhưng báo để người dùng biết có hai bản.
 */
export async function planPackAssets(have: readonly { id: string; name: string }[], assets: readonly PresetAsset[]): Promise<{ fresh: PresetAsset[]; reused: { name: string; id: string }[]; sameName: string[] }> {
  const fresh: PresetAsset[] = [], reused: { name: string; id: string }[] = [], sameName: string[] = [], seen = new Set<string>();
  for (const a of assets) {
    const id = await sha256Id(a.bytes);
    if (seen.has(id)) continue; // trùng trong chính gói: chỉ tính một
    seen.add(id);
    if (have.some((h) => h.id === id)) reused.push({ name: a.name, id });
    else { fresh.push(a); if (have.some((h) => h.name === a.name)) sameName.push(a.name); }
  }
  return { fresh, reused, sameName };
}

/** Bộ kiểm giá trị kẹp về miền hợp lệ và GHI cảnh báo `WARN_PRESET_VALUE` vào `out` (dùng cho nội dung gói chưa có bộ đọc riêng ghi cảnh báo). */
function collectingSanitizer(out: SceneWarning[]): Sanitizer {
  const base = silentSanitizer(), warn = (path: string, value: unknown, message: string) => { out.push({ code: 'WARN_PRESET_VALUE', message, details: { path, value } }); };
  return {
    warn,
    num: (v, d, lo, hi, path) => { const r = base.num(v, d, lo, hi, path); if (v !== undefined && r !== v) warn(path, v, `ngoài [${lo}, ${hi}] hoặc không phải số; dùng ${r}`); return r; },
    str: (v, d, path, ok) => { const r = base.str(v, d, path, ok); if (v !== undefined && r !== v) warn(path, v, 'giá trị không hợp lệ; dùng mặc định'); return r; },
    bool: (v, d, path) => { const r = base.bool(v, d, path); if (v !== undefined && r !== v) warn(path, v, 'không phải true/false; dùng mặc định'); return r; },
    oneOf: (v, list, d, path) => { const r = base.oneOf(v, list, d, path); if (v !== undefined && r !== v) warn(path, v, `không thuộc ${list.join('/')}; dùng ${d}`); return r; },
  };
}

export interface ReadPreset { info: PresetInfo; payload: PresetPayload; assets: PresetAsset[]; /** Ảnh PNG xem trước nhúng trong gói (đã kiểm băm, cỡ, định dạng), hoặc undefined khi gói không có. */ preview?: Uint8Array; warnings: SceneWarning[]; /** Ảnh mà scene dùng nhưng gói không mang theo (id `sha256:…`): preset chỉ đủ hình khi người dùng có sẵn ảnh đó. */ missingAssets: string[] }
/** Mở gói và kiểm phần chung: cỡ, số tệp, tỉ lệ nén, đường dẫn, băm tài nguyên, giấy phép. `kinds` = các loại được nhận; loại khác → ERR_PRESET_INVALID. */
async function openPack(bytes: Uint8Array, limits: typeof PRESET_PACK_LIMITS, kinds: readonly string[]): Promise<{ kind: string; info: PresetInfo; assets: PresetAsset[]; preview?: Uint8Array; ids: Set<string>; body: Record<string, unknown> }> {
  if (bytes.length > limits.maxBytes) throw new PresetPackError('ERR_PRESET_TOO_LARGE', 'pack too large', { size: bytes.length });
  if (!(bytes[0] === 0x50 && bytes[1] === 0x4b)) throw new PresetPackError('ERR_PRESET_INVALID', 'not a zip file');
  let count = 0, total = 0, files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes, { filter: (f) => {
      count++; total += f.originalSize;
      if (count > limits.maxEntries || total > limits.maxUnzipped || (f.size > 0 && f.originalSize / f.size > limits.maxRatio)) throw new PresetPackError('ERR_PRESET_TOO_LARGE', 'pack expands too much', { entries: count, bytes: total });
      if (f.name.includes('..') || f.name.startsWith('/') || f.name.includes('\\')) throw new PresetPackError('ERR_PRESET_INVALID', 'bad path', { path: f.name });
      return f.name === 'preset.json' || f.name === PRESET_PREVIEW_FILE || f.name.startsWith('assets/');
    } });
  } catch (e) { if (e instanceof PresetPackError) throw e; throw new PresetPackError('ERR_PRESET_INVALID', 'cannot unzip', { reason: String(e) }); }
  const pj = files['preset.json'];
  if (!pj) throw new PresetPackError('ERR_PRESET_INVALID', 'missing preset.json');
  if (pj.length > limits.maxJson) throw new PresetPackError('ERR_PRESET_TOO_LARGE', 'preset.json too large');
  let doc: Record<string, unknown>;
  try { doc = JSON.parse(strFromU8(pj)); } catch { throw new PresetPackError('ERR_PRESET_INVALID', 'preset.json is not JSON'); }
  if (!doc || typeof doc !== 'object' || doc.format !== PRESET_FORMAT) throw new PresetPackError('ERR_PRESET_INVALID', 'not a dawviz preset');
  if (typeof doc.formatVersion !== 'number' || doc.formatVersion > PRESET_FORMAT_VERSION) throw new PresetPackError('ERR_PRESET_INVALID', 'preset made by a newer app', { formatVersion: doc.formatVersion });
  const kind = String(doc.kind);
  if (!kinds.includes(kind)) throw new PresetPackError('ERR_PRESET_INVALID', 'unknown preset kind', { kind });
  const info: PresetInfo = { name: clean(doc.name, 60), author: clean(doc.author, 60), license: String(doc.license ?? ''), description: clean(doc.description, 500) };
  if (!info.name) throw new PresetPackError('ERR_PRESET_INVALID', 'missing name');
  if (!PRESET_LICENSES.includes(info.license)) throw new PresetPackError('ERR_PRESET_LICENSE', 'license not allowed', { license: info.license });
  // tài nguyên: mọi tệp liệt kê phải có, đúng băm, nhận dạng được; tệp thừa không liệt kê thì bỏ
  const assets: PresetAsset[] = [], ids = new Set<string>();
  let assetBytes = 0;
  for (const a of Array.isArray(doc.assets) ? doc.assets : []) {
    const f = a as { file?: unknown; sha256?: unknown }, file = typeof f.file === 'string' ? f.file : '', data = files[file];
    if (!data) throw new PresetPackError('ERR_PRESET_INVALID', 'listed asset missing', { file });
    if ((await sha256Id(data)).slice(7) !== f.sha256) throw new PresetPackError('ERR_PRESET_HASH', 'asset hash mismatch', { file });
    // Kiểm từng tài nguyên NGAY khi nạp gói (T-31, EXPRESSIONS §6.2): cỡ tệp, tổng cỡ, loại theo magic bytes, SVG không mã chủ động/liên kết ngoài, cạnh ảnh.
    if (data.length > ASSET_LIMITS.maxBytes) throw new PresetPackError('ERR_ASSET_TOO_LARGE', 'asset too large', { file, size: data.length, max: ASSET_LIMITS.maxBytes });
    assetBytes += data.length;
    if (assetBytes > ASSET_LIMITS.maxSessionBytes) throw new PresetPackError('ERR_ASSET_TOO_LARGE', 'assets too large in total', { file, size: assetBytes, max: ASSET_LIMITS.maxSessionBytes });
    const kindOf = sniff(data);
    if (!kindOf) throw new PresetPackError('ERR_ASSET_UNSUPPORTED', 'unknown asset type', { file });
    if (kindOf.kind === 'svg') { const pr = svgProblems(new TextDecoder().decode(data)); if (pr.length) throw new PresetPackError('ERR_ASSET_UNSAFE', 'unsafe SVG', { file, problems: pr }); }
    if (kindOf.kind === 'image') {
      const dim = imageDimensions(data);
      if (!dim) throw new PresetPackError('ERR_ASSET_DECODE', 'image header unreadable', { file });
      if (Math.max(dim.width, dim.height) > ASSET_LIMITS.maxEdge) throw new PresetPackError('ERR_ASSET_TOO_LARGE', 'image too large', { file, width: dim.width, height: dim.height, max: ASSET_LIMITS.maxEdge });
    }
    ids.add(`sha256:${f.sha256}`);
    assets.push({ name: file.replace(/^assets\/asset-[0-9a-f]{16}-/, ''), bytes: data });
  }
  // Ảnh xem trước (tuỳ chọn): có ghi trong preset.json thì tệp phải có, đúng băm, là PNG trong giới hạn. Tệp preview.png không được ghi thì bỏ như tệp thừa.
  let preview: Uint8Array | undefined;
  const pv = doc.preview as { file?: unknown; sha256?: unknown } | undefined;
  if (pv && typeof pv === 'object') {
    const data = pv.file === PRESET_PREVIEW_FILE ? files[PRESET_PREVIEW_FILE] : undefined;
    if (!data) throw new PresetPackError('ERR_PRESET_INVALID', 'listed preview missing', { file: pv.file });
    if ((await sha256Id(data)).slice(7) !== pv.sha256) throw new PresetPackError('ERR_PRESET_HASH', 'preview hash mismatch', { file: PRESET_PREVIEW_FILE });
    checkPreviewImage(data); preview = data;
  }
  const body = (doc.payload && typeof doc.payload === 'object' ? doc.payload : {}) as Record<string, unknown>;
  return { kind, info, assets, preview, ids, body };
}

/**
 * Nội dung một preset KHÔNG phải scene từ thân JSON (`style` / `bezier` / `properties` / `transition`), qua đúng bộ kiểm của loại.
 * Dùng chung cho gói .dawviz-preset.zip, Thư viện cộng đồng (tệp JSON lẻ, T-25) và preset:check. Cảnh báo (giá trị bị kẹp, trường lạ) ghi vào `warnings`.
 * Ném PresetPackError('ERR_PRESET_INVALID') khi thiếu phần bắt buộc.
 */
export function presetPayloadOf(kind: Exclude<PresetKind, 'scene'>, body: Record<string, unknown>, info: { name: string; license: string }, warnings: SceneWarning[] = []): PresetPayload {
  if (kind === 'note-style') {
    const raw = (body.style && typeof body.style === 'object' ? body.style : {}) as Record<string, unknown>, full = sanitizeStyle({ ...DEFAULT_NOTE_STYLE, ...raw } as NoteStyle);
    return { kind, style: Object.fromEntries(Object.keys(raw).filter((k) => k in DEFAULT_NOTE_STYLE).map((k) => [k, (full as unknown as Record<string, unknown>)[k]])) as Partial<NoteStyle> };
  }
  if (kind === 'easing') {
    const b = body.bezier;
    if (!Array.isArray(b) || b.length !== 4 || !b.every((x) => typeof x === 'number' && Number.isFinite(x))) throw new PresetPackError('ERR_PRESET_INVALID', 'easing needs bezier [x1, y1, x2, y2]');
    return { kind, bezier: clampBezier(b) };
  }
  if (kind === 'note-transition') {
    if (!body.transition || typeof body.transition !== 'object') throw new PresetPackError('ERR_PRESET_INVALID', 'note-transition needs "transition"');
    const t = sanitizeCustomTransition(collectingSanitizer(warnings), body.transition, 'transition');
    return { kind, transition: { ...t, name: info.name, license: info.license } };
  }
  if (!body.properties || typeof body.properties !== 'object') throw new PresetPackError('ERR_PRESET_INVALID', 'particle needs "properties"');
  return { kind, properties: sanitizeWidgetProps('PARTICLES', body.properties, silentSanitizer()) ?? {} };
}

/** Đọc gói một preset: nội dung qua đúng bộ kiểm của loại. Lỗi → PresetPackError có mã. Gói `collection` bị từ chối ở đây (dùng readCollectionPack). */
export async function readPresetPack(bytes: Uint8Array, limits = PRESET_PACK_LIMITS): Promise<ReadPreset> {
  const { kind: k, info, assets, preview, ids, body } = await openPack(bytes, limits, PRESET_KINDS);
  const kind = k as PresetKind;
  let payload: PresetPayload, warnings: SceneWarning[] = [], missing: string[] = [];
  if (kind === 'scene') { const r = sanitizeScene(body.scene); payload = { kind, scene: r.scene }; warnings = r.warnings; missing = missingAssets(r.scene, ids); }
  else payload = presetPayloadOf(kind, body, info, warnings);
  return { info, payload, assets, ...(preview ? { preview } : {}), warnings, missingAssets: missing };
}

/**
 * Ghi (hoặc thay) ảnh xem trước vào một gói đã có mà không đổi nội dung khác (preset:check --embed-preview). Kiểm ảnh như lúc đóng gói;
 * gói phải đọc được (qua readPresetPack hoặc bộ đọc bộ preset). Giữ nguyên createdAt và mọi tệp; ghi lại preset.json với mục `preview` mới.
 */
export async function embedPreview(bytes: Uint8Array, preview: Uint8Array, limits = PRESET_PACK_LIMITS): Promise<Uint8Array> {
  checkPreviewImage(preview);
  await openPack(bytes, limits, [...PRESET_KINDS, 'collection']); // kiểm gói hợp lệ trước khi sửa
  const files = unzipSync(bytes), doc = JSON.parse(strFromU8(files['preset.json']));
  doc.preview = { file: PRESET_PREVIEW_FILE, sha256: (await sha256Id(preview)).slice(7), size: preview.length };
  files['preset.json'] = strToU8(JSON.stringify(doc, null, 2)); files[PRESET_PREVIEW_FILE] = new Uint8Array(preview);
  const t = new Date(typeof doc.createdAt === 'string' && !Number.isNaN(Date.parse(doc.createdAt)) ? doc.createdAt : '2026-01-01T00:00:00Z');
  return zipSync(files, { level: 6, mtime: t });
}


// ───── Bộ preset (T-111, D-66 kiểu A): nhiều scene trong một gói, KHÔNG kèm mốc thời gian và KHÔNG kèm tệp DAW ─────
/** Số scene tối đa trong một bộ (cùng trần số tệp của gói: tài nguyên dùng chung nên số scene có thể nhiều hơn số tệp). */
export const COLLECTION_MAX_PRESETS = 32;
export interface CollectionItem { name: string; description: string; scene: SceneDocument }
export interface ReadCollection { info: PresetInfo; items: CollectionItem[]; assets: PresetAsset[]; warnings: SceneWarning[]; missingAssets: string[] }

/**
 * Đóng gói nhiều scene thành một tệp `.dawviz-preset.zip` loại `collection`. Tài nguyên dùng chung được khử trùng theo SHA-256.
 * Chọn đúng một scene thì dùng `buildPresetPack` (gói lẻ như trước). Ném PresetPackError khi rỗng, quá trần, thiếu tên hoặc trùng tên trong bộ.
 */
export async function buildCollectionPack(info: PresetInfo, items: readonly CollectionItem[], assets: readonly PresetAsset[] = [], now = new Date()): Promise<Uint8Array> {
  if (!items.length) throw new PresetPackError('ERR_PRESET_INVALID', 'collection is empty');
  if (items.length > COLLECTION_MAX_PRESETS) throw new PresetPackError('ERR_PRESET_TOO_LARGE', 'too many presets', { count: items.length, max: COLLECTION_MAX_PRESETS });
  const names = new Set<string>();
  const presets = items.map((it) => {
    const name = clean(it.name, 60);
    if (!name) throw new PresetPackError('ERR_PRESET_INVALID', 'preset name is required');
    if (names.has(name)) throw new PresetPackError('ERR_PRESET_INVALID', 'duplicate preset name in collection', { name });
    names.add(name);
    return { kind: 'scene', name, ...(clean(it.description, 500) ? { description: clean(it.description, 500) } : {}), scene: it.scene };
  });
  return packDoc(info, 'collection', { presets }, assets, now);
}

/** Đọc bộ preset: kiểm như gói lẻ (cỡ, băm, giấy phép), mỗi scene qua `sanitizeScene`. Gói loại khác → ERR_PRESET_INVALID. */
export async function readCollectionPack(bytes: Uint8Array, limits = PRESET_PACK_LIMITS): Promise<ReadCollection> {
  const { info, assets, ids, body } = await openPack(bytes, limits, ['collection']);
  const list = Array.isArray(body.presets) ? body.presets : [];
  if (!list.length) throw new PresetPackError('ERR_PRESET_INVALID', 'collection is empty');
  if (list.length > COLLECTION_MAX_PRESETS) throw new PresetPackError('ERR_PRESET_TOO_LARGE', 'too many presets', { count: list.length, max: COLLECTION_MAX_PRESETS });
  const items: CollectionItem[] = [], warnings: SceneWarning[] = [], names = new Set<string>();
  for (const raw of list) {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    if (r.kind !== 'scene') throw new PresetPackError('ERR_PRESET_INVALID', 'collection items must be scenes', { kind: r.kind });
    const name = clean(r.name, 60);
    if (!name || names.has(name)) throw new PresetPackError('ERR_PRESET_INVALID', 'missing or duplicate preset name', { name });
    names.add(name);
    const s = sanitizeScene(r.scene);
    items.push({ name, description: clean(r.description, 500), scene: s.scene }); warnings.push(...s.warnings);
  }
  return { info, items, assets, warnings, missingAssets: [...new Set(items.flatMap((it) => missingAssets(it.scene, ids)))] };
}
