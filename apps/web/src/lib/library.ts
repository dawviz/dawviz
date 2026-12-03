// Tầng dữ liệu của màn Thư viện cộng đồng (T-25, AD-15). KHÔNG có giao diện (giao diện: components/LibraryPanel.tsx).
// Luồng: tải `community/index.json` CÙNG ORIGIN (CSP connect-src 'self') → kiểm từng mục → tải tệp → kiểm cỡ + SHA-256 → đệm bản đã kiểm → cài.
// Mọi phụ thuộc (fetch, crypto, đệm, kho prefs) được truyền vào để test không cần trình duyệt. Chi tiết: TECHNICAL-DESIGN §8, COMMUNITY-CONTENT §6.
import type { NoteStyle } from '@dawviz/render-core';
import { EASE_LIBRARY_KEY, addSavedEase, parseEaseLibrary, type SavedEase } from './graphEditor.ts';
import { parsePresetText } from './presetFile.ts';
import { PresetPackError, presetPayloadOf, type PresetPayload } from './presetPack.ts';
import { loadPref, savePref } from './prefs.ts';
import { addUserPreset, cleanPresetName, loadUserPresets, saveUserPresets, uniquePresetName, type UserPreset } from './userPresets.ts';

export const LIBRARY_INDEX_FORMAT = 'dawviz-community-index', LIBRARY_INDEX_VERSION = 1;
/** Tên Cache API có phiên bản: đổi định dạng đệm thì tăng số, bản cũ bị xoá bằng `purgeOldLibraryCaches`. */
export const LIBRARY_CACHE_NAME = 'dawviz-library-v1';
export const LIBRARY_KINDS = ['scene', 'note-style', 'easing', 'particle', 'note-transition', 'font', 'background'] as const;
export type LibraryKind = (typeof LIBRARY_KINDS)[number];
/**
 * Loại `installLibraryEntry` cài được (scene → Phong cách video, easing → thư viện easing, kiểu nốt chỉ nhớ style).
 * Phông và ảnh nền cài vào TÀI NGUYÊN PHIÊN ở giao diện (App.addAsset, cùng đường với "Thêm phông"/ảnh): trạng thái đọc từ danh sách tài nguyên phiên.
 * Kiểu nốt, hạt, chuyển động nốt: áp thẳng vào dự án đang mở (APPLY_KINDS), như khi mở gói .dawviz-preset.zip.
 */
export const INSTALLABLE_KINDS: readonly LibraryKind[] = ['scene', 'note-style', 'easing'];
export const APPLY_KINDS: readonly LibraryKind[] = ['note-style', 'particle', 'note-transition'];
export const SESSION_ASSET_KINDS: readonly LibraryKind[] = ['font', 'background'];
/** Mức tin cậy (AD-15, EXPRESSIONS §6.1) trong index: ví dụ chính thức / đã duyệt (có người duyệt) / cộng đồng. Thiếu hoặc lạ = 'community' (thấp nhất). */
export const TRUST_LEVELS = ['official', 'reviewed', 'community'] as const;
export type TrustLevel = (typeof TRUST_LEVELS)[number];
/** Ảnh xem trước cạnh preset (`<slug>.preview.png`, build-index): PNG ≤ 256 KiB như preview.png trong gói (T-31). */
export const LIBRARY_PREVIEW_MAX_BYTES = 256 * 1024;
export const LIBRARY_LIMITS = Object.freeze({ maxIndexBytes: 4 * 1024 * 1024, maxEntries: 5000, maxEntryBytes: 20 * 1024 * 1024, maxInstalled: 500 });

export interface LibraryEntry {
  path: string; kind: LibraryKind; name: string; author: string | null; license: string | null; credit: string | null;
  bytes: number; sha256: string; revoked?: { reason: string; date: string };
  trust: TrustLevel; reviewedBy: string[] | null;
  /** Tỉ lệ khung của preset scene ("16:9"…), null với loại khác hoặc index cũ. */
  aspect: string | null;
  /** Ảnh PNG xem trước do repo cộng đồng dựng sẵn; tải và kiểm băm như mục (fetchLibraryEntry(previewEntry(e))). */
  preview?: { path: string; bytes: number; sha256: string };
}
/** Cảnh báo/lỗi có mã; giao diện dịch theo `warn.<code>` / `errors.<code>` kèm `details`. */
export interface LibraryProblem { code: string; details?: Record<string, unknown> }
export class LibraryError extends Error {
  code: string; details?: Record<string, unknown>;
  constructor(code: string, message: string, details?: Record<string, unknown>) { super(message); this.name = 'LibraryError'; this.code = code; this.details = details; }
}

// ───── Kiểm index ─────
const SHA = /^[0-9a-f]{64}$/;
/** Đường dẫn an toàn: tương đối, chỉ dưới presets/ hoặc assets/, không "..", ".", gạch ngược, ký tự điều khiển, ổ đĩa, URL, % . */
export function isSafeLibraryPath(p: unknown): p is string {
  if (typeof p !== 'string' || p.length === 0 || p.length > 300) return false;
  if (!/^(presets|assets)\//.test(p) || p.includes('\\') || p.includes(':') || p.includes('?') || p.includes('#') || p.includes('%')) return false;
  if ([...p].some((ch) => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127)) return false;
  return p.split('/').every((s) => s !== '' && s !== '.' && s !== '..');
}
const str = (v: unknown, max: number): string | null => (typeof v === 'string' && v.length <= max ? v : null);

/** Trả mục hợp lệ + cảnh báo `WARN_LIBRARY_*` cho từng mục bị bỏ; ném `LibraryError` (ERR_LIBRARY_*) khi cả tệp hỏng. */
export function parseLibraryIndex(json: unknown): { entries: LibraryEntry[]; warnings: LibraryProblem[] } {
  if (!json || typeof json !== 'object' || Array.isArray(json)) throw new LibraryError('ERR_LIBRARY_INDEX_INVALID', 'index không phải đối tượng JSON');
  const o = json as Record<string, unknown>;
  if (o.format !== LIBRARY_INDEX_FORMAT) throw new LibraryError('ERR_LIBRARY_INDEX_INVALID', 'sai trường format', { format: String(o.format) });
  if (typeof o.formatVersion !== 'number' || !Number.isInteger(o.formatVersion) || o.formatVersion < 1) throw new LibraryError('ERR_LIBRARY_INDEX_INVALID', 'formatVersion không hợp lệ');
  if (o.formatVersion > LIBRARY_INDEX_VERSION) throw new LibraryError('ERR_LIBRARY_INDEX_VERSION', 'index do bản mới hơn tạo ra', { version: o.formatVersion, supported: LIBRARY_INDEX_VERSION });
  if (!Array.isArray(o.entries)) throw new LibraryError('ERR_LIBRARY_INDEX_INVALID', 'thiếu mảng entries');
  const warnings: LibraryProblem[] = [], entries: LibraryEntry[] = [], seen = new Set<string>();
  const bad = (index: number, field: string) => void warnings.push({ code: 'WARN_LIBRARY_ENTRY_INVALID', details: { index, field } });
  o.entries.slice(0, LIBRARY_LIMITS.maxEntries).forEach((raw, index) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return bad(index, '$');
    const e = raw as Record<string, unknown>;
    if (!isSafeLibraryPath(e.path)) return void warnings.push({ code: 'WARN_LIBRARY_PATH_UNSAFE', details: { index, path: String(e.path).slice(0, 120) } });
    if (!LIBRARY_KINDS.includes(e.kind as LibraryKind)) return void warnings.push({ code: 'WARN_LIBRARY_KIND_UNKNOWN', details: { index, kind: String(e.kind).slice(0, 40) } });
    if (typeof e.sha256 !== 'string' || !SHA.test(e.sha256)) return bad(index, 'sha256');
    if (typeof e.bytes !== 'number' || !Number.isInteger(e.bytes) || e.bytes <= 0 || e.bytes > LIBRARY_LIMITS.maxEntryBytes) return bad(index, 'bytes');
    const name = str(e.name, 120); if (!name) return bad(index, 'name');
    if (seen.has(e.path)) return void warnings.push({ code: 'WARN_LIBRARY_DUPLICATE', details: { index, path: e.path } });
    seen.add(e.path);
    const trust = TRUST_LEVELS.includes(e.trust as TrustLevel) ? e.trust as TrustLevel : 'community';
    const by = Array.isArray(e.reviewedBy) ? e.reviewedBy.filter((x): x is string => typeof x === 'string' && /^[A-Za-z0-9-]{1,39}$/.test(x)).slice(0, 5) : [];
    const aspect = typeof e.aspect === 'string' && /^\d{1,3}:\d{1,3}$/.test(e.aspect) ? e.aspect : null;
    const entry: LibraryEntry = { path: e.path, kind: e.kind as LibraryKind, name, author: str(e.author, 120), license: str(e.license, 60), credit: str(e.credit, 300), bytes: e.bytes, sha256: e.sha256,
      trust, reviewedBy: trust === 'community' || !by.length ? null : by, aspect };
    const pv = e.preview as Record<string, unknown> | undefined;
    // Ảnh xem trước hỏng chỉ bị bỏ (mục vẫn dùng được; giao diện tự dựng ảnh thu nhỏ).
    if (pv && typeof pv === 'object' && isSafeLibraryPath(pv.path) && /\.png$/.test(pv.path) && typeof pv.sha256 === 'string' && SHA.test(pv.sha256)
      && typeof pv.bytes === 'number' && Number.isInteger(pv.bytes) && pv.bytes > 0 && pv.bytes <= LIBRARY_PREVIEW_MAX_BYTES) entry.preview = { path: pv.path, bytes: pv.bytes, sha256: pv.sha256 };
    if (e.revoked !== undefined && e.revoked !== null) {
      const r = e.revoked as Record<string, unknown>, ok = typeof r === 'object' && typeof r.reason === 'string' && typeof r.date === 'string';
      // Mục thu hồi hỏng vẫn tính là bị thu hồi (an toàn là mặc định) và báo để người duy trì sửa index.
      if (!ok) warnings.push({ code: 'WARN_LIBRARY_REVOKED_MALFORMED', details: { index, path: e.path } });
      entry.revoked = ok ? { reason: String(r.reason).slice(0, 300), date: String(r.date).slice(0, 10) } : { reason: '', date: '' };
    }
    entries.push(entry);
  });
  if (o.entries.length > LIBRARY_LIMITS.maxEntries) bad(LIBRARY_LIMITS.maxEntries, 'entries');
  return { entries, warnings };
}

// ───── Phụ thuộc truyền vào ─────
export interface LibraryResponse { ok: boolean; status: number; arrayBuffer(): Promise<ArrayBuffer> }
/** Đệm đơn giản theo khoá chuỗi; `cacheFromCacheStorage` nối với Cache API thật. */
export interface LibraryCache { get(key: string): Promise<Uint8Array | undefined>; put(key: string, bytes: Uint8Array): Promise<void> }
export interface LibraryDeps {
  fetch: (url: string) => Promise<LibraryResponse>;
  /** null/thiếu = không đệm (trình duyệt chặn Cache API). */
  cache?: LibraryCache | null;
  /** Gốc phục vụ danh mục, vd `${import.meta.env.BASE_URL}community/`: luôn cùng origin, `entry.path` đã kiểm nên không thoát khỏi gốc này. */
  baseUrl: string;
  /** Mặc định `globalThis.crypto`. */
  crypto?: { subtle: Pick<SubtleCrypto, 'digest'> };
}
export function cacheFromCacheStorage(caches: Pick<CacheStorage, 'open'>, name = LIBRARY_CACHE_NAME): LibraryCache {
  return {
    async get(key) { try { const r = await (await caches.open(name)).match(key); return r ? new Uint8Array(await r.arrayBuffer()) : undefined; } catch { return undefined; } },
    async put(key, bytes) { try { await (await caches.open(name)).put(key, new Response(bytes as BodyInit)); } catch { /* đầy bộ nhớ: bỏ đệm */ } },
  };
}
/** Xoá đệm thư viện của phiên bản cũ (gọi khi khởi động). */
export async function purgeOldLibraryCaches(caches: Pick<CacheStorage, 'keys' | 'delete'>): Promise<void> {
  for (const k of await caches.keys()) if (k.startsWith('dawviz-library-') && k !== LIBRARY_CACHE_NAME) await caches.delete(k);
}
const norm = (b: string) => (b.endsWith('/') ? b : b + '/');
const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');
export async function sha256Hex(bytes: Uint8Array, c: LibraryDeps['crypto'] = globalThis.crypto): Promise<string> {
  if (!c?.subtle) throw new LibraryError('ERR_LIBRARY_FETCH', 'trình duyệt không có crypto.subtle');
  return hex(await c.subtle.digest('SHA-256', bytes as BufferSource));
}
async function getBytes(url: string, deps: LibraryDeps, maxBytes: number): Promise<Uint8Array> {
  let res: LibraryResponse;
  try { res = await deps.fetch(url); } catch (e) { throw new LibraryError('ERR_LIBRARY_FETCH', 'lỗi mạng: ' + (e as Error).message, { url }); }
  if (!res.ok) throw new LibraryError('ERR_LIBRARY_FETCH', 'HTTP ' + res.status, { url, status: res.status });
  const buf = new Uint8Array(await res.arrayBuffer());
  if (buf.length > maxBytes) throw new LibraryError('ERR_LIBRARY_TOO_LARGE', 'vượt giới hạn', { size: buf.length, max: maxBytes });
  return buf;
}

// ───── Tải danh mục ─────
export type LibraryStatus = 'online' | 'offline' | 'unavailable';
export interface LibraryCatalog { status: LibraryStatus; entries: LibraryEntry[]; warnings: LibraryProblem[]; /** Lỗi gốc khi không tải được bản mới (offline/unavailable). */ error?: LibraryProblem }
const problemOf = (e: unknown): LibraryProblem => e instanceof LibraryError ? { code: e.code, details: e.details } : { code: 'ERR_LIBRARY_FETCH', details: { message: String((e as Error)?.message ?? e) } };
const parseBytes = (b: Uint8Array) => {
  let json: unknown; try { json = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b)); } catch { throw new LibraryError('ERR_LIBRARY_INDEX_INVALID', 'index không phải JSON UTF-8'); }
  return parseLibraryIndex(json);
};

/** Tải index.json cùng origin; lỗi mạng/HTTP/index hỏng thì dùng bản đệm gần nhất (status 'offline'); không có đệm thì danh mục rỗng ('unavailable'). Index hỏng không bao giờ ghi đè đệm. */
export async function loadLibraryIndex(deps: LibraryDeps): Promise<LibraryCatalog> {
  const url = norm(deps.baseUrl) + 'index.json';
  try {
    const bytes = await getBytes(url, deps, LIBRARY_LIMITS.maxIndexBytes), r = parseBytes(bytes);
    await deps.cache?.put(url, bytes);
    return { status: 'online', ...r };
  } catch (e) {
    const error = problemOf(e);
    const cached = await deps.cache?.get(url).catch(() => undefined);
    if (cached) { try { const r = parseBytes(cached); return { status: 'offline', entries: r.entries, warnings: [...r.warnings, { code: 'WARN_LIBRARY_OFFLINE', details: { reason: error.code } }], error }; } catch { /* đệm hỏng: coi như không có */ } }
    return { status: 'unavailable', entries: [], warnings: [], error };
  }
}

// ───── Tải một mục có kiểm ─────
/** Tải tệp của mục, kiểm cỡ và SHA-256 TRƯỚC khi trả; sai băm → ERR_LIBRARY_HASH_MISMATCH và không trả dữ liệu. Bản đã kiểm được đệm (khoá gồm băm). Mục bị thu hồi bị từ chối. */
export async function fetchLibraryEntry(entry: LibraryEntry, deps: LibraryDeps): Promise<Uint8Array> {
  if (!isSafeLibraryPath(entry.path)) throw new LibraryError('ERR_LIBRARY_INDEX_INVALID', 'đường dẫn không an toàn', { path: String(entry.path).slice(0, 120) });
  if (entry.revoked) throw new LibraryError('ERR_LIBRARY_REVOKED', 'mục đã bị thu hồi', { path: entry.path, reason: entry.revoked.reason });
  const url = norm(deps.baseUrl) + entry.path, key = url + '#' + entry.sha256;
  const verify = async (b: Uint8Array) => b.length === entry.bytes && (await sha256Hex(b, deps.crypto)) === entry.sha256;
  const cached = await deps.cache?.get(key).catch(() => undefined);
  if (cached && (await verify(cached))) return cached;
  const bytes = await getBytes(url, deps, Math.min(entry.bytes + 1, LIBRARY_LIMITS.maxEntryBytes));
  if (bytes.length !== entry.bytes) throw new LibraryError('ERR_LIBRARY_HASH_MISMATCH', 'sai cỡ tệp', { path: entry.path, expected: entry.bytes, actual: bytes.length });
  if (!(await verify(bytes))) throw new LibraryError('ERR_LIBRARY_HASH_MISMATCH', 'sai SHA-256', { path: entry.path });
  await deps.cache?.put(key, bytes);
  return bytes;
}

/** Mục giả cho ảnh xem trước của một mục, để tải qua fetchLibraryEntry (cùng kiểm đường dẫn, cỡ, SHA-256, đệm). Mục thu hồi: không có ảnh. */
export function previewEntry(e: LibraryEntry): LibraryEntry | null {
  if (!e.preview || e.revoked) return null;
  return { ...e, path: e.preview.path, bytes: e.preview.bytes, sha256: e.preview.sha256, preview: undefined };
}

/** Nội dung của mục JSON không phải scene (kiểu nốt, easing, hạt, chuyển động nốt): đúng bộ đọc của gói .dawviz-preset.zip (presetPayloadOf). */
export function libraryPayload(entry: LibraryEntry, bytes: Uint8Array): PresetPayload {
  if (entry.kind !== 'note-style' && entry.kind !== 'easing' && entry.kind !== 'particle' && entry.kind !== 'note-transition') throw new LibraryError('ERR_LIBRARY_UNSUPPORTED_KIND', 'không phải preset JSON nhỏ', { kind: entry.kind });
  const text = new TextDecoder('utf-8').decode(bytes);
  let raw: unknown; try { raw = JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text); } catch { throw new LibraryError('ERR_LIBRARY_ENTRY_INVALID', 'không phải JSON'); }
  const o = raw as Record<string, unknown>;
  if (!o || typeof o !== 'object' || Array.isArray(o) || o.kind !== entry.kind) throw new LibraryError('ERR_LIBRARY_ENTRY_INVALID', 'sai loại preset', { kind: entry.kind });
  if (entry.kind === 'note-style' && (!o.style || typeof o.style !== 'object')) throw new LibraryError('ERR_LIBRARY_ENTRY_INVALID', 'không phải preset kiểu nốt');
  try { return presetPayloadOf(entry.kind, o, { name: cleanPresetName(entry.name), license: entry.license ?? '' }); }
  catch (e) { throw new LibraryError('ERR_LIBRARY_ENTRY_INVALID', (e as Error).message, { cause: e instanceof PresetPackError ? e.code : undefined }); }
}

/** Tên tệp khi đưa phông/ảnh nền vào tài nguyên phiên: tên mục (thành họ phông, xem fontFamilyFor) + đuôi của tệp gốc. */
export function libraryAssetName(entry: LibraryEntry): string {
  const ext = /\.([a-z0-9]+)$/i.exec(entry.path)?.[1]?.toLowerCase() ?? 'bin';
  return `${cleanPresetName(entry.name, entry.kind === 'font' ? 'Font' : 'Background').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim()}.${ext}`;
}
/** Id tài nguyên phiên của một mục phông/ảnh nền: cùng nội dung = cùng id (sessionAssets: `sha256:<hex>`). */
export const libraryAssetId = (entry: Pick<LibraryEntry, 'sha256'>) => `sha256:${entry.sha256}`;

// ───── Trạng thái cài ─────
export interface InstalledItem {
  path: string; sha256: string; kind: LibraryKind; name: string; installedAt: string;
  /** Scene: id preset trong "Video styles"/Thư viện của tôi (userPresets). */
  userPresetId?: string;
  /** Kiểu nốt: phần NoteStyle đã làm sạch (chưa có danh sách kiểu nốt người dùng, giao diện đọc từ đây). */
  style?: Partial<NoteStyle>;
  /** Easing: đường cong đã thêm vào thư viện easing (để gỡ đúng cái đã thêm). */
  bezier?: [number, number, number, number];
}
export const loadInstalled = (): InstalledItem[] => {
  const raw = loadPref<{ items?: unknown }>('libraryInstalled', {}).items;
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, LIBRARY_LIMITS.maxInstalled).filter((x): x is InstalledItem => !!x && typeof x === 'object' && isSafeLibraryPath((x as InstalledItem).path) && SHA.test(String((x as InstalledItem).sha256)) && LIBRARY_KINDS.includes((x as InstalledItem).kind));
};
export const saveInstalled = (items: readonly InstalledItem[]) => savePref('libraryInstalled', { items });
/**
 * Bỏ mục scene đã cài mà preset của nó không còn trong "Phong cách video" (người dùng đã xoá ở đó), và easing đã cài mà thư viện easing không còn
 * (khi truyền `easeNames`): mục trở lại "có thể cài". Trả về cùng mảng nếu không đổi.
 */
export function pruneInstalled(installed: readonly InstalledItem[], userPresetIds: ReadonlySet<string>, easeNames?: ReadonlySet<string>): readonly InstalledItem[] {
  const keep = installed.filter((it) => (it.kind !== 'scene' || !it.userPresetId || userPresetIds.has(it.userPresetId)) && (it.kind !== 'easing' || !easeNames || easeNames.has(it.name)));
  return keep.length === installed.length ? installed : keep;
}

export type LibraryEntryState = 'available' | 'installed' | 'update' | 'revoked';
/**
 * Thu hồi thắng mọi trạng thái; cùng path khác băm = có bản mới; cùng path cùng băm = đã cài.
 * Phông/ảnh nền: đã cài = tài nguyên phiên có cùng nội dung (`sessionAssetIds`), vì chúng sống trong phiên chứ không trong danh sách đã cài.
 */
export function libraryEntryState(entry: LibraryEntry, installed: readonly InstalledItem[], sessionAssetIds?: ReadonlySet<string>): LibraryEntryState {
  if (entry.revoked) return 'revoked';
  if (SESSION_ASSET_KINDS.includes(entry.kind)) return sessionAssetIds?.has(libraryAssetId(entry)) ? 'installed' : 'available';
  const it = installed.find((x) => x.path === entry.path);
  return !it ? 'available' : it.sha256 === entry.sha256 ? 'installed' : 'update';
}
/** Mục đã cài mà index nay thu hồi: giao diện cảnh báo (không tự gỡ, không xoá dự án của người dùng). Dùng mã WARN_LIBRARY_INSTALLED_REVOKED. */
export function installedRevocations(entries: readonly LibraryEntry[], installed: readonly InstalledItem[]): LibraryProblem[] {
  const out: LibraryProblem[] = [];
  for (const it of installed) {
    const e = entries.find((x) => x.revoked && (x.path === it.path || x.sha256 === it.sha256));
    if (e?.revoked) out.push({ code: 'WARN_LIBRARY_INSTALLED_REVOKED', details: { path: it.path, name: it.name, reason: e.revoked.reason, date: e.revoked.date } });
  }
  return out;
}

// ───── Cài / gỡ ─────
/** Kho đọc/ghi trạng thái; mặc định là prefs + userPresets (cùng đường nạp như "Mở preset"/gói .dawviz-preset.zip). Truyền vào để test. */
export interface LibraryStore {
  loadInstalled(): InstalledItem[]; saveInstalled(items: InstalledItem[]): void; loadUserPresets(): UserPreset[]; saveUserPresets(items: UserPreset[]): void;
  /** Thư viện easing của Graph Editor (localStorage `EASE_LIBRARY_KEY`); thiếu = không cài được easing. */
  loadEases?(): SavedEase[]; saveEases?(items: SavedEase[]): void;
}
export const loadEases = (): SavedEase[] => { try { return parseEaseLibrary(localStorage.getItem(EASE_LIBRARY_KEY)); } catch { return []; } };
export const saveEases = (items: SavedEase[]) => { try { localStorage.setItem(EASE_LIBRARY_KEY, JSON.stringify(items)); } catch { /* bộ nhớ bị chặn */ } };
export const defaultLibraryStore: LibraryStore = { loadInstalled, saveInstalled, loadUserPresets, saveUserPresets, loadEases, saveEases };
export interface LibraryState { installed: InstalledItem[]; userPresets: UserPreset[]; /** Thư viện easing (chỉ khi kho có). */ eases?: SavedEase[] }

/** Phần thuần: áp một mục đã kiểm băm vào trạng thái. Cài lại (bản mới) thay mục cũ tại chỗ, giữ id preset để ô đang chọn vẫn là ô đó. */
export function applyLibraryInstall(entry: LibraryEntry, bytes: Uint8Array, state: LibraryState, now: Date): LibraryState & { item: InstalledItem; warnings: LibraryProblem[] } {
  if (!INSTALLABLE_KINDS.includes(entry.kind)) throw new LibraryError('ERR_LIBRARY_UNSUPPORTED_KIND', 'loại chưa cài được', { kind: entry.kind });
  const text = new TextDecoder('utf-8').decode(bytes), warnings: LibraryProblem[] = [];
  const prev = state.installed.find((x) => x.path === entry.path);
  const item: InstalledItem = { path: entry.path, sha256: entry.sha256, kind: entry.kind, name: cleanPresetName(entry.name), installedAt: now.toISOString() };
  let userPresets = state.userPresets, eases = state.eases;
  try {
    if (entry.kind === 'scene') {
      const { scene, warnings: ws } = parsePresetText(text);
      for (const w of ws) warnings.push({ code: w.code, details: w.details });
      const taken = new Set(userPresets.filter((p) => p.id !== prev?.userPresetId).map((p) => p.name));
      const name = uniquePresetName(taken, item.name), full = { ...scene, presetName: name, ...(entry.author ? { author: entry.author } : {}) };
      const i = prev?.userPresetId ? userPresets.findIndex((p) => p.id === prev.userPresetId) : -1;
      if (i >= 0) { userPresets = userPresets.slice(); userPresets[i] = { ...userPresets[i], name, scene: full }; item.userPresetId = userPresets[i].id; }
      else { const r = addUserPreset(userPresets, name, full); userPresets = r.list; item.userPresetId = r.preset.id; }
      item.name = name;
    } else if (entry.kind === 'easing') {
      const p = libraryPayload(entry, bytes);
      if (p.kind !== 'easing' || !state.eases) throw new LibraryError('ERR_LIBRARY_UNSUPPORTED_KIND', 'không có thư viện easing', { kind: entry.kind });
      // Cùng tên với đường cong có sẵn (người dùng tự lưu): ghi đè như "Lưu" trong Graph Editor; bản cũ của chính mục này thì thay tại chỗ.
      eases = addSavedEase(state.eases.filter((x) => x.name !== prev?.name), item.name, p.bezier);
      item.name = eases[eases.length - 1].name; item.bezier = [...eases[eases.length - 1].bezier];
    } else {
      const p = libraryPayload(entry, bytes);
      if (p.kind === 'note-style') item.style = p.style;
    }
  } catch (e) {
    if (e instanceof LibraryError) throw e;
    throw new LibraryError('ERR_LIBRARY_ENTRY_INVALID', (e as Error).message, { cause: (e as { code?: string }).code }); // SceneError: ERR_PRESET_INVALID, ERR_SCHEMA_NEWER…
  }
  const installed = [...state.installed.filter((x) => x.path !== entry.path), item].slice(-LIBRARY_LIMITS.maxInstalled);
  return { installed, userPresets, ...(eases ? { eases } : {}), item, warnings };
}

/** Phần thuần: gỡ mục đã cài; scene thì xoá khỏi userPresets (không đụng preset người dùng tự tạo). Mục chưa cài: không đổi gì. */
export function applyLibraryUninstall(path: string, state: LibraryState): LibraryState & { removed: InstalledItem | undefined } {
  const removed = state.installed.find((x) => x.path === path);
  if (!removed) return { ...state, removed };
  // Easing: chỉ xoá đường cong cùng tên (người dùng đổi tên/sửa ở Graph Editor thì đó là của họ, giữ nguyên).
  const eases = state.eases && removed.kind === 'easing' ? state.eases.filter((x) => x.name !== removed.name || !removed.bezier || JSON.stringify(x.bezier) !== JSON.stringify(removed.bezier)) : state.eases;
  return { installed: state.installed.filter((x) => x.path !== path), userPresets: removed.userPresetId ? state.userPresets.filter((p) => p.id !== removed.userPresetId) : state.userPresets, ...(eases ? { eases } : {}), removed };
}

/** Tải + kiểm băm + cài + lưu. Trả trạng thái mới để giao diện cập nhật state ngay, không cần tải lại trang. */
export async function installLibraryEntry(entry: LibraryEntry, deps: LibraryDeps, store: LibraryStore = defaultLibraryStore, now: () => Date = () => new Date()): Promise<LibraryState & { item: InstalledItem; warnings: LibraryProblem[] }> {
  const bytes = await fetchLibraryEntry(entry, deps);
  const r = applyLibraryInstall(entry, bytes, { installed: store.loadInstalled(), userPresets: store.loadUserPresets(), ...(store.loadEases ? { eases: store.loadEases() } : {}) }, now());
  store.saveUserPresets(r.userPresets); if (r.eases) store.saveEases?.(r.eases); store.saveInstalled(r.installed);
  return r;
}
export function uninstallLibraryEntry(path: string, store: LibraryStore = defaultLibraryStore): LibraryState & { removed: InstalledItem | undefined } {
  const r = applyLibraryUninstall(path, { installed: store.loadInstalled(), userPresets: store.loadUserPresets(), ...(store.loadEases ? { eases: store.loadEases() } : {}) });
  if (r.removed) { store.saveUserPresets(r.userPresets); if (r.eases) store.saveEases?.(r.eases); store.saveInstalled(r.installed); }
  return r;
}
