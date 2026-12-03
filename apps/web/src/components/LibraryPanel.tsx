// Màn Thư viện cộng đồng (T-25, T-160 (e), Datamatics: UI-DIRECTION 8.5, phác thảo .impeccable/mocks/datamatics/library-*.html).
// Dữ liệu ở lib/library.ts: index.json CÙNG origin (CSP connect-src 'self'), mỗi tệp kiểm SHA-256 trước khi dùng, bản đệm ngoại tuyến, thu hồi.
// Bố cục: cột danh mục 240 px (đánh số, có số đếm, mục chọn đảo nền + vạch nhấn) | lưới thẻ (dấu vân tay mã vạch từ băm, mã, giấy phép,
// tên, tác giả, cỡ, nút) | chi tiết 360 px (xem trước, băm đã kiểm, Cài/Cập nhật/Gỡ/Áp vào dự án).
// 2026-12-03 (T-25 phần thêm): ảnh xem trước trên thẻ (preview.png của index, không có thì Render Core dựng, lười theo IntersectionObserver, đệm),
// công tắc "Xem trên: Dự án mẫu | Dự án của tôi", lọc theo tỉ lệ khung, nhãn mức tin cậy, cài easing/hạt/chuyển động nốt/phông/ảnh nền.
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { previewSampleAst, type SceneDocument, type UnifiedProjectAST } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import type { NoteStyle } from '@dawviz/render-core';
import {
  APPLY_KINDS, LibraryError, SESSION_ASSET_KINDS, applyLibraryInstall, cacheFromCacheStorage, fetchLibraryEntry, installLibraryEntry, libraryAssetId, libraryAssetName, libraryEntryState, libraryPayload,
  loadEases, loadInstalled, loadLibraryIndex, previewEntry, pruneInstalled, saveEases, saveInstalled, uninstallLibraryEntry,
  type InstalledItem, type LibraryCatalog, type LibraryDeps, type LibraryEntry, type LibraryEntryState, type LibraryKind, type LibraryProblem, type LibraryStore,
} from '../lib/library.ts';
import { parsePresetText } from '../lib/presetFile.ts';
import type { PresetPayload } from '../lib/presetPack.ts';
import { packPreviewDataUrl } from '../lib/packPreview.ts';
import { sniff } from '../lib/sessionAssets.ts';
import { projectKey, styleThumbnailWithNotation } from '../lib/thumbnails.ts';
import type { NotationGetter } from '../lib/notation/sceneNotation.ts';

/** Bản dựng Bản nhạc cho ảnh xem trước: Worker của ứng dụng (nạp lười, cùng bộ đệm với khung xem trước). */
const notationGet: NotationGetter = async (key, req) => (await import('../lib/notation/notationWorker.ts')).notationClient.get(key, req);
import type { UserPreset } from '../lib/userPresets.ts';
import { StatusIcon } from './StatusIcon.tsx';
import { radioKeys, radioTab } from '../lib/a11y.ts';

const KIND_CODE: Record<LibraryKind, string> = { scene: 'VS', 'note-style': 'NS', easing: 'EA', particle: 'PA', 'note-transition': 'NT', font: 'FO', background: 'BG' };
type Filter = 'all' | 'installed' | 'update';

/** Mã danh mục của mỗi mục: tiền tố theo loại + số thứ tự trong loại (theo đường dẫn), vd `VS-003`. Hàm thuần, xuất để test. */
export function catalogCodes(entries: readonly LibraryEntry[]): Map<string, string> {
  const out = new Map<string, string>(), n: Partial<Record<LibraryKind, number>> = {};
  for (const e of [...entries].sort((a, b) => a.path.localeCompare(b.path))) { n[e.kind] = (n[e.kind] ?? 0) + 1; out.set(e.path, `${KIND_CODE[e.kind]}-${String(n[e.kind]).padStart(3, '0')}`); }
  return out;
}

/** Dấu vân tay mã vạch: 32 byte của SHA-256 thành 32 vạch 1 px (vị trí lệch và chiều cao theo byte). Cùng băm = cùng hình. */
export function Fingerprint({ sha, className = '' }: { sha: string; className?: string }) {
  const bars = useMemo(() => Array.from({ length: 32 }, (_, i) => { const b = parseInt(sha.slice(i * 2, i * 2 + 2), 16) || 0; return { x: i * 6 + (b & 3), h: 6 + (b >> 4) }; }), [sha]);
  return (
    <svg viewBox="0 0 192 22" preserveAspectRatio="none" aria-hidden className={`block h-[18px] w-full text-fg ${className}`} data-testid="fingerprint">
      {bars.map((b, i) => <rect key={i} x={b.x} y={22 - b.h} width={1} height={b.h} fill="currentColor" />)}
    </svg>
  );
}

const kb = (n: number) => (n < 1024 ? `${n} B` : `${Math.max(1, Math.round(n / 1024))} KB`);

// ───── Ảnh xem trước (thẻ và chi tiết) ─────
/** Xem trên dự án mẫu (dự án demo của ứng dụng) hay dự án đang mở. */
export type PreviewOn = 'sample' | 'mine';
/** Ảnh đã dựng: `img` là data URL; `family` là họ phông đã nạp (thẻ phông vẽ chữ mẫu bằng họ đó). null = không dựng được (không thử lại). */
type Thumb = { img?: string; family?: string } | null;
const thumbCache = new Map<string, Thumb>();
const thumbWaits = new Map<string, Promise<Thumb>>();
const b64 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000) as unknown as number[]); return btoa(s); };
const MIME: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };
/** Khoá đệm: scene vẽ trên dự án của tôi thì theo khoá dự án; mọi thứ khác giống nhau dù xem trên đâu. */
export const thumbKey = (e: LibraryEntry, on: PreviewOn, pkey: string) => `${e.kind === 'scene' && on === 'mine' ? `mine:${pkey}` : 'sample'}|${e.sha256}`;

/**
 * Dựng ảnh của một mục (đã kiểm băm). Ưu tiên ảnh `preview` có trong index (repo cộng đồng dựng sẵn), trừ khi xem scene trên dự án của tôi.
 * Không có ảnh thì: scene → styleThumbnail (Render Core, cắt quanh vạch phát), kiểu nốt/easing/hạt/chuyển động nốt → ảnh xem trước gói (T-31),
 * ảnh nền → chính ảnh, phông → nạp FontFace để thẻ vẽ chữ mẫu. Kết quả đệm theo thumbKey; cùng khoá đang dựng thì chờ chung.
 */
export function loadThumb(e: LibraryEntry, deps: LibraryDeps, on: PreviewOn, ast: UnifiedProjectAST | null, pkey: string, onScene?: (scene: SceneDocument) => void): Promise<Thumb> {
  const key = thumbKey(e, on, pkey);
  if (thumbCache.has(key)) return Promise.resolve(thumbCache.get(key)!);
  const running = thumbWaits.get(key); if (running) return running;
  const job = (async (): Promise<Thumb> => {
    if (e.revoked) return null;
    const pv = previewEntry(e);
    if (pv && !(e.kind === 'scene' && on === 'mine')) {
      try { return { img: `data:image/png;base64,${b64(await fetchLibraryEntry(pv, deps))}` }; } catch { /* ảnh hỏng: tự dựng */ }
    }
    const bytes = await fetchLibraryEntry(e, deps);
    if (e.kind === 'scene') {
      const scene = parsePresetText(new TextDecoder().decode(bytes)).scene;
      onScene?.(scene);
      if (!ast) return null;
      // Bản nhạc (nếu có) dựng trong Worker rồi mới vẽ: thẻ chờ ở trạng thái "đang dựng" thay vì hiện ảnh thiếu bản nhạc.
      const tkey = on === 'mine' ? pkey : 'sample';
      const img = await styleThumbnailWithNotation(`lib:${e.sha256}`, scene, ast, tkey, 320, notationGet, on === 'mine' ? pkey : `sample|${projectKey('sample', ast)}`);
      return img ? { img } : null;
    }
    if (e.kind === 'background') { const s = sniff(bytes); return s?.kind === 'image' ? { img: `data:${MIME[s.ext] ?? 'image/png'};base64,${b64(bytes)}` } : null; }
    if (e.kind === 'font') {
      if (typeof FontFace === 'undefined' || typeof document === 'undefined' || !document.fonts) return null;
      const family = `dvz-lib-${e.sha256.slice(0, 12)}`, face = new FontFace(family, bytes.slice().buffer as ArrayBuffer);
      await face.load(); document.fonts.add(face);
      return { family };
    }
    const img = packPreviewDataUrl(libraryPayload(e, bytes), { ast });
    return img ? { img } : null;
  })().catch((): Thumb => null).then((t) => { thumbCache.set(key, t); thumbWaits.delete(key); return t; });
  thumbWaits.set(key, job);
  return job;
}

/** Đã từng vào khung nhìn chưa (một lần là đủ). Không có IntersectionObserver (jsdom, trình duyệt cũ) thì coi như đã thấy. */
function useSeen(ref: RefObject<Element | null>): boolean {
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    if (seen || !ref.current) return;
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen, ref]);
  return seen;
}

/** Ô ảnh 16:9 trên khay: chỉ dựng khi thẻ vào khung nhìn. */
function EntryThumb({ entry, deps, on, ast, pkey, alt, onScene, big = false }: { entry: LibraryEntry; deps: LibraryDeps; on: PreviewOn; ast: UnifiedProjectAST | null; pkey: string; alt: string; onScene?: (s: SceneDocument) => void; big?: boolean }) {
  const { i18n } = useI18n();
  const ref = useRef<HTMLDivElement>(null), seen = useSeen(ref);
  const key = thumbKey(entry, on, pkey);
  const [thumb, setThumb] = useState<{ key: string; t: Thumb } | null>(() => (thumbCache.has(key) ? { key, t: thumbCache.get(key)! } : null));
  const sceneRef = useRef(onScene); sceneRef.current = onScene;
  useEffect(() => {
    if (!seen || (entry.kind === 'scene' && !ast && !(entry.preview && on === 'sample'))) return;
    let live = true;
    void loadThumb(entry, deps, on, ast, pkey, (s) => sceneRef.current?.(s)).then((t) => { if (live) setThumb({ key, t }); });
    return () => { live = false; };
  }, [seen, entry, deps, on, ast, pkey, key]);
  const t = thumb?.key === key ? thumb.t : undefined;
  return (
    <div ref={ref} className={`grid aspect-video place-items-center overflow-hidden border border-line bg-tray ${big ? '' : 'mb-1'}`} data-testid="library-thumb" data-state={t === undefined ? 'wait' : t ? 'ready' : 'none'}>
      {t?.img ? <img src={t.img} alt={alt} className={`block h-full w-full ${entry.kind === 'background' ? 'object-cover' : 'object-contain'}`} loading="lazy" data-testid={big ? 'library-preview' : undefined} />
        : t?.family ? <span className={`truncate px-2 text-fg ${big ? 'text-3xl' : 'text-xl'}`} style={{ fontFamily: `"${t.family}"` }}>{i18n.t('web.library.fontSample')}</span>
        : <span className="px-2 text-center text-xs text-muted">{t === null ? i18n.t('web.library.noPreview') : big ? i18n.t('web.library.previewLoading') : ''}</span>}
    </div>
  );
}

/** Nhãn mức tin cậy: chữ + viền (không màu nhấn); "Chính thức" viền mực đậm, "Đã duyệt" viền điều khiển, "Cộng đồng" chữ phụ. */
export function TrustBadge({ entry }: { entry: Pick<LibraryEntry, 'trust'> }) {
  const { i18n } = useI18n();
  const cls = entry.trust === 'official' ? 'border-fg font-bold text-fg' : entry.trust === 'reviewed' ? 'border-line-control text-fg' : 'border-line text-muted';
  return <span className={`inline-flex h-4 items-center border px-1 text-[10px] uppercase leading-none tracking-[0.06em] ${cls}`} title={i18n.t(`web.library.trustHint.${entry.trust}`)} data-testid={`library-trust-${entry.trust}`}>{i18n.t(`web.library.trust.${entry.trust}`)}</span>;
}

export interface LibraryPanelProps {
  ast?: UnifiedProjectAST | null;
  /** Khoá dự án cho ảnh thu nhỏ (lib/thumbnails.ts projectKey). */
  pkey?: string;
  userPresets: UserPreset[];
  onUserPresets(list: UserPreset[]): void;
  /** Áp một preset scene đã cài (id trong Phong cách video) vào dự án, rồi về thẻ Xem trước. */
  onApply(userPresetId: string): void;
  /** Áp một kiểu nốt (đã kiểm băm, đã làm sạch) vào Piano Roll của dự án đang mở; một bước hoàn tác. */
  onApplyNoteStyle(style: Partial<NoteStyle>, name: string): void;
  /** Áp hạt hoặc chuyển động nốt (đã kiểm băm, đã làm sạch) vào dự án đang mở, như khi mở gói .dawviz-preset.zip. */
  onApplyPayload?(payload: PresetPayload, name: string): void;
  /** Tài nguyên phiên (T-21): phông và ảnh nền cài vào đây. `ids` là id `sha256:…` đang có. */
  assets?: { ids: ReadonlySet<string>; add(file: File): Promise<unknown>; remove(id: string): void };
  /** Đặt một ảnh (đã kiểm băm) làm ảnh nền của phiên (T-85). */
  onBackground?(file: File): void;
  /** Nạp AST của dự án mẫu (dự án demo của ứng dụng) cho "Xem trên: Dự án mẫu"; thiếu hoặc lỗi thì dùng bài mẫu của Render Core. */
  loadSampleAst?(): Promise<UnifiedProjectAST | null>;
  /** Đổi được trong test. */
  deps?: LibraryDeps;
  active: boolean;
}

function defaultDeps(): LibraryDeps {
  const cache = typeof caches !== 'undefined' ? cacheFromCacheStorage(caches) : null;
  return { fetch: (u) => fetch(u, { credentials: 'same-origin' }), cache, baseUrl: `${import.meta.env.BASE_URL}community/` };
}

/** Loại có nút Cài: scene (vào Phong cách video), easing (vào thư viện easing), phông và ảnh nền (vào tài nguyên phiên). Kiểu nốt, hạt, chuyển động nốt thì áp thẳng. */
const INSTALL_KINDS = (k: LibraryKind) => k === 'scene' || k === 'easing' || SESSION_ASSET_KINDS.includes(k);
const toProblem = (err: unknown): LibraryProblem => {
  const e = err as { code?: unknown; details?: Record<string, unknown> } | null;
  return e && typeof e.code === 'string' && /^ERR_/.test(e.code) ? { code: e.code, details: e.details } : { code: 'ERR_LIBRARY_FETCH' };
};

export function LibraryPanel({ ast, pkey = '', userPresets, onUserPresets, onApply, onApplyNoteStyle, onApplyPayload, assets, onBackground, loadSampleAst, deps: depsIn, active }: LibraryPanelProps) {
  const { i18n } = useI18n();
  const deps = useMemo(() => depsIn ?? defaultDeps(), [depsIn]);
  const [onPick, setOn] = useState<PreviewOn | null>(null);
  const on: PreviewOn = onPick === 'mine' && ast ? 'mine' : onPick ?? (ast ? 'mine' : 'sample');
  const [sample, setSample] = useState<UnifiedProjectAST | null>(null);
  useEffect(() => {
    if (!active || on !== 'sample' || sample) return;
    let live = true;
    const fallback = () => previewSampleAst() as UnifiedProjectAST;
    void (loadSampleAst ? loadSampleAst().catch(() => null) : Promise.resolve(null)).then((a) => { if (live) setSample(a ?? fallback()); });
    return () => { live = false; };
  }, [active, on, sample, loadSampleAst]);
  const viewAst = on === 'mine' ? ast ?? null : sample;
  const [aspect, setAspect] = useState<string>('all');
  const [learned, setLearned] = useState<Record<string, string>>({});
  const learn = (e: LibraryEntry) => (s: SceneDocument) => { const a = s.canvas.aspectRatio; if (a && !e.aspect) setLearned((m) => (m[e.path] === a ? m : { ...m, [e.path]: a })); };
  const [catalog, setCatalog] = useState<LibraryCatalog | null>(null);
  const [installed, setInstalled] = useState<InstalledItem[]>(loadInstalled);
  const [kind, setKind] = useState<LibraryKind | 'all'>('all');
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<{ path: string; p: LibraryProblem } | null>(null);
  const [verified, setVerified] = useState<Record<string, true>>({});
  const presetsRef = useRef(userPresets); presetsRef.current = userPresets;
  // Preset cài từ Thư viện bị xoá ở cột Phong cách video: bỏ trạng thái "đã cài" để cài lại được.
  // Easing đã cài mà người dùng xoá ở thư viện easing của Graph Editor: cũng trở lại "Cài" (đọc lại mỗi lần mở thẻ).
  useEffect(() => {
    const eases = new Set(loadEases().map((x) => x.name));
    setInstalled((cur) => { const next = pruneInstalled(cur, new Set(userPresets.map((p) => p.id)), eases); if (next !== cur) saveInstalled([...next]); return next === cur ? cur : [...next]; });
  }, [userPresets, active]);

  // Tải danh mục lần đầu mở thẻ (không tải khi người dùng chưa vào Thư viện).
  useEffect(() => {
    if (!active || catalog) return;
    let live = true;
    void loadLibraryIndex(deps).then((c) => { if (live) setCatalog(c); });
    return () => { live = false; };
  }, [active, catalog, deps]);

  const store: LibraryStore = useMemo(() => ({
    loadInstalled, saveInstalled: (items) => { saveInstalled(items); setInstalled(items); },
    loadUserPresets: () => presetsRef.current, saveUserPresets: (items) => { presetsRef.current = items; onUserPresets(items); },
    loadEases, saveEases,
  }), [onUserPresets]);

  const entries = catalog?.entries ?? [];
  const codes = useMemo(() => catalogCodes(entries), [entries]);
  const stateOf = (e: LibraryEntry): LibraryEntryState => libraryEntryState(e, installed, assets?.ids);
  const kinds = useMemo(() => [...new Set(entries.map((e) => e.kind))], [entries]);
  const aspectOf = (e: LibraryEntry) => e.aspect ?? learned[e.path] ?? null;
  const aspects = [...new Set(entries.map(aspectOf).filter((a): a is string => !!a))].sort((a, b) => { const r = (s: string) => { const [w, h] = s.split(':').map(Number); return w / h; }; return r(b) - r(a); });
  const inKind = entries.filter((e) => (kind === 'all' || e.kind === kind) && (aspect === 'all' || aspectOf(e) === aspect));
  const counts = { all: inKind.length, installed: inKind.filter((e) => stateOf(e) === 'installed' || stateOf(e) === 'update').length, update: inKind.filter((e) => stateOf(e) === 'update').length };
  const q = query.trim().toLowerCase();
  const shown = inKind.filter((e) => (filter === 'all' || (filter === 'installed' ? ['installed', 'update'].includes(stateOf(e)) : stateOf(e) === 'update'))
    && (!q || e.name.toLowerCase().includes(q) || (e.author ?? '').toLowerCase().includes(q) || (codes.get(e.path) ?? '').toLowerCase().includes(q)));
  const current = entries.find((e) => e.path === sel) ?? null;

  // Chi tiết: kiểm băm tệp ngay khi chọn (dấu ✓ đã kiểm; sai băm thì báo trước khi người dùng bấm Cài).
  useEffect(() => {
    if (!current || current.revoked) return;
    let live = true;
    void fetchLibraryEntry(current, deps).then(() => { if (live) setVerified((v) => ({ ...v, [current.path]: true })); })
      .catch((e) => { if (live) setProblem({ path: current.path, p: e instanceof LibraryError ? { code: e.code, details: e.details } : { code: 'ERR_LIBRARY_FETCH' } }); });
    return () => { live = false; };
  }, [current, deps]);

  const guard = async (e: LibraryEntry, job: () => Promise<void>) => {
    setBusy(e.path); setProblem(null);
    try { await job(); setVerified((v) => ({ ...v, [e.path]: true })); }
    catch (err) { setProblem({ path: e.path, p: toProblem(err) }); }
    finally { setBusy(null); }
  };
  const fileOf = async (e: LibraryEntry) => new File([(await fetchLibraryEntry(e, deps)).slice().buffer as ArrayBuffer], libraryAssetName(e));
  const install = (e: LibraryEntry) => guard(e, async () => {
    if (SESSION_ASSET_KINDS.includes(e.kind)) { if (!assets) throw new LibraryError('ERR_LIBRARY_UNSUPPORTED_KIND', 'no session assets', { kind: e.kind }); await assets.add(await fileOf(e)); }
    else await installLibraryEntry(e, deps, store);
  });
  const uninstall = (e: LibraryEntry) => { if (SESSION_ASSET_KINDS.includes(e.kind)) assets?.remove(libraryAssetId(e)); else uninstallLibraryEntry(e.path, store); };
  const applyStyle = (e: LibraryEntry) => guard(e, async () => {
    const bytes = await fetchLibraryEntry(e, deps);
    if (e.kind === 'note-style') { const { item } = applyLibraryInstall(e, bytes, { installed: [], userPresets: [] }, new Date()); if (item.style) onApplyNoteStyle(item.style, e.name); }
    else onApplyPayload?.(libraryPayload(e, bytes), e.name);
  });
  const setBackground = (e: LibraryEntry) => guard(e, async () => { onBackground?.(await fileOf(e)); });
  /** Có chỗ áp trong ứng dụng cho loại này không (thiếu callback thì thẻ ghi "Sẽ có sau" thay vì nút chết). */
  const supported = (k: LibraryKind) => k === 'scene' || k === 'easing' || k === 'note-style' || (APPLY_KINDS.includes(k) ? !!onApplyPayload : SESSION_ASSET_KINDS.includes(k) ? !!assets : false);
  const needsProject = (k: LibraryKind) => APPLY_KINDS.includes(k) || SESSION_ASSET_KINDS.includes(k);
  const errText = (p: LibraryProblem) => (i18n.has(`errors.${p.code}`) ? i18n.t(`errors.${p.code}`, p.details as Record<string, unknown>) : p.code);
  const kindName = (k: LibraryKind) => i18n.t(`web.library.kind.${k}`);
  const actionLabel = (st: LibraryEntryState) => i18n.t(`web.library.state.${st}`);
  const alt = (e: LibraryEntry) => i18n.t(on === 'mine' && e.kind === 'scene' ? 'web.library.previewAlt' : 'web.library.previewAltSample', { name: e.name });

  const rail = (
    <nav aria-label={i18n.t('web.library.categories')} className="flex min-h-0 flex-col border-line py-4 lg:border-r">
      <h2 className="px-4 pb-3 text-sm font-bold uppercase tracking-[0.08em]">{i18n.t('web.library.categories')}</h2>
      <div role="radiogroup" aria-label={i18n.t('web.library.categories')} onKeyDown={radioKeys}>
        {(['all', ...kinds] as const).map((k, i) => {
          const on = kind === k, n = k === 'all' ? entries.length : entries.filter((e) => e.kind === k).length;
          return (
              <button key={k} type="button" role="radio" aria-checked={on} tabIndex={radioTab(on)} onClick={() => setKind(k)} data-testid={`library-kind-${k}`}
                className={`relative flex h-8 w-full items-center gap-2.5 px-4 text-left text-sm ${on ? 'bg-fg font-bold text-page before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-accent' : 'text-fg hover:bg-raised'}`}>
                <span className={on ? '' : 'text-muted'}>{String(i + 1).padStart(2, '0')}</span>
                <span className="min-w-0 flex-1 truncate">{k === 'all' ? i18n.t('web.library.all') : kindName(k)}</span>
                <span className="tabular-nums">{n}</span>
              </button>
          );
        })}
      </div>
      <p className="mt-auto px-4 pt-4 text-xs text-muted" role="status" data-testid="library-status">
        {!catalog ? i18n.t('web.library.loading') : i18n.t(`web.library.status.${catalog.status}`, { n: entries.length })}
      </p>
    </nav>
  );

  return (
    <div className="grid h-full min-h-0 grid-cols-1 overflow-y-auto lg:grid-cols-[240px_minmax(0,1fr)_360px] lg:overflow-hidden" data-testid="library">
      {rail}
      <section aria-label={i18n.t('web.library.title')} className="min-h-0 overflow-y-auto px-5 py-4">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={i18n.t('web.library.search')} aria-label={i18n.t('web.library.search')}
            className="field h-7 w-56 px-2 text-sm" data-testid="library-search" />
          <div className="seg" role="radiogroup" aria-label={i18n.t('web.library.filter')} onKeyDown={radioKeys}>
            {(['all', 'installed', 'update'] as const).map((f) => (
              <button key={f} type="button" role="radio" aria-checked={filter === f} tabIndex={radioTab(filter === f)} onClick={() => setFilter(f)} className="seg-btn">
                {i18n.t(`web.library.filter.${f}`, { n: counts[f] })}
              </button>
            ))}
          </div>
          {aspects.length > 0 && (
            <div className="seg" role="radiogroup" aria-label={i18n.t('web.library.aspect')} onKeyDown={radioKeys} data-testid="library-aspect">
              {(['all', ...aspects]).map((a) => (
                <button key={a} type="button" role="radio" aria-checked={aspect === a} tabIndex={radioTab(aspect === a)} onClick={() => setAspect(a)} className="seg-btn" data-testid={`library-aspect-${a}`}>
                  {a === 'all' ? i18n.t('web.library.aspect.all') : a}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2 text-xs text-muted">
            <span id="library-view-on">{i18n.t('web.library.viewOn')}</span>
            <div className="seg" role="radiogroup" aria-labelledby="library-view-on" onKeyDown={radioKeys} data-testid="library-view">
              {(['sample', 'mine'] as const).map((v) => (
                <button key={v} type="button" role="radio" aria-checked={on === v} tabIndex={radioTab(on === v)} disabled={v === 'mine' && !ast} onClick={() => setOn(v)} className="seg-btn"
                  title={v === 'mine' && !ast ? i18n.t('web.library.needProject') : undefined} data-testid={v === 'sample' ? 'library-view-sample' : 'library-view-mine'}>
                  {i18n.t(`web.library.view.${v}`)}
                </button>
              ))}
            </div>
          </div>
        </div>
        {catalog?.status === 'offline' && <p className="mb-3 flex items-center gap-2 text-sm text-fg" role="status"><StatusIcon kind="warning" className="h-4 w-4 text-warning" />{i18n.t('web.library.offline')}</p>}
        {catalog?.status === 'unavailable' && <p className="mb-3 flex items-center gap-2 text-sm text-fg" role="alert"><StatusIcon kind="error" className="h-4 w-4 text-danger" />{i18n.t('web.library.unavailable')}</p>}
        {catalog && !shown.length && catalog.status !== 'unavailable' && <p className="text-sm text-muted">{i18n.t('web.library.empty')}</p>}
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4" data-testid="library-grid">
          {shown.map((e) => {
            const st = stateOf(e), picked = e.path === sel, err = problem?.path === e.path, noProject = needsProject(e.kind) && !ast;
            return (
              <li key={e.path} className={`flex flex-col border ${picked ? 'border-transparent outline outline-2 -outline-offset-1 outline-accent' : 'border-line'}`}>
                <button type="button" onClick={() => setSel(e.path)} aria-pressed={picked} className="flex flex-col gap-1 p-3 text-left hover:bg-raised" data-testid={`library-card-${codes.get(e.path)}`}>
                  <EntryThumb entry={e} deps={deps} on={on} ast={viewAst} pkey={pkey} alt={alt(e)} onScene={learn(e)} />
                  <Fingerprint sha={e.sha256} className={st === 'revoked' ? 'opacity-30' : ''} />
                  <span className="mt-1 flex items-center justify-between gap-2 text-xs text-muted"><span className="flex items-center gap-1.5">{codes.get(e.path)}<TrustBadge entry={e} /></span><span>{e.license ?? '—'}</span></span>
                  <span className="truncate text-sm font-bold">{e.name}</span>
                  <span className="truncate text-xs text-muted">{e.author ?? '—'} · {kindName(e.kind)}</span>
                </button>
                <div className="mt-auto flex min-h-10 items-center justify-between gap-2 border-t border-line px-3 py-2 text-xs">
                  <span className="text-muted tabular-nums">{kb(e.bytes)}</span>
                  {st === 'revoked'
                    ? <span className="flex items-center gap-1 text-danger"><StatusIcon kind="error" className="h-3.5 w-3.5" />{actionLabel('revoked')}</span>
                    : err ? <span className="flex items-center gap-1 text-danger"><StatusIcon kind="error" className="h-3.5 w-3.5" />{i18n.t('web.library.failed')}</span>
                    : !supported(e.kind) ? <span className="text-muted">{i18n.t('web.library.notYet')}</span>
                    : st === 'installed' ? <span className="text-fg">{actionLabel('installed')} ✓</span>
                    : APPLY_KINDS.includes(e.kind) ? <button type="button" className="btn h-6" disabled={noProject || busy === e.path} title={noProject ? i18n.t('web.library.needProject') : undefined} onClick={() => void applyStyle(e)} data-testid={e.kind === 'note-style' ? 'library-apply-style' : 'library-apply-effect'}>{i18n.t('web.library.apply')}</button>
                    : INSTALL_KINDS(e.kind) ? <button type="button" className="btn h-6" disabled={noProject || busy === e.path} title={noProject ? i18n.t('web.library.needProject') : undefined} onClick={() => void install(e)} data-testid="library-install">{busy === e.path ? i18n.t('web.library.installing') : actionLabel(st)}</button>
                    : <span className="text-muted">{i18n.t('web.library.notYet')}</span>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <aside aria-label={i18n.t('web.library.details')} className="min-h-0 overflow-y-auto border-line p-4 lg:border-l" data-testid="library-detail">
        {!current ? <p className="text-sm text-muted">{i18n.t('web.library.pick')}</p> : (() => {
          const st = stateOf(current), it = installed.find((x) => x.path === current.path), err = problem?.path === current.path ? problem.p : null;
          const noProject = needsProject(current.kind) && !ast, ok = supported(current.kind) && !current.revoked;
          return (
            <>
              <h2 className="text-sm font-bold uppercase tracking-[0.08em]">{current.name}</h2>
              <p className="mt-1 flex items-center gap-2 text-xs text-muted">{kindName(current.kind)}<TrustBadge entry={current} /></p>
              {!current.revoked && (
                <div className="my-3 bg-tray p-3">
                  <EntryThumb key={current.path} entry={current} deps={deps} on={on} ast={viewAst} pkey={pkey} alt={alt(current)} onScene={learn(current)} big />
                </div>
              )}
              {current.revoked && <p className="my-3 flex gap-2 text-sm text-fg" role="alert"><StatusIcon kind="error" className="mt-0.5 h-4 w-4 shrink-0 text-danger" />{i18n.t('web.library.revoked', { reason: current.revoked.reason, date: current.revoked.date })}</p>}
              {err && <p className="my-3 flex gap-2 text-sm text-fg" role="alert"><StatusIcon kind="error" className="mt-0.5 h-4 w-4 shrink-0 text-danger" />{errText(err)}</p>}
              <dl className="my-3 text-sm">
                {([
                  ['code', codes.get(current.path)], ['trust', i18n.t(`web.library.trust.${current.trust}`)], ...(current.reviewedBy ? [['reviewedBy', current.reviewedBy.join(', ')]] : []),
                  ['author', current.author ?? '—'], ['license', current.license ?? '—'], ...(aspectOf(current) ? [['aspect', aspectOf(current)!]] : []), ['size', kb(current.bytes)],
                  ['sha', `${current.sha256.slice(0, 6)}…${current.sha256.slice(-5)}${verified[current.path] ? ' ✓ ' + i18n.t('web.library.verified') : ''}`],
                  ...(current.credit ? [['credit', current.credit]] : []),
                ] as [string, string][]).map(([k, v]) => (
                  <div key={k} className="flex min-h-[30px] items-center justify-between gap-3 border-t border-line last:border-b">
                    <dt className="text-muted">{i18n.t(`web.library.field.${k}`)}</dt><dd className="min-w-0 truncate text-right tabular-nums" title={k === 'sha' ? current.sha256 : undefined}>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-2">
                {ok && APPLY_KINDS.includes(current.kind) && (
                  <button type="button" className="btn btn-primary h-8 flex-1 justify-center" disabled={noProject || busy === current.path} title={noProject ? i18n.t('web.library.needProject') : undefined} onClick={() => void applyStyle(current)} data-testid="library-detail-apply">{i18n.t('web.library.apply')}</button>
                )}
                {ok && INSTALL_KINDS(current.kind) && (st === 'available' || st === 'update') && (
                  <button type="button" className="btn btn-primary h-8 flex-1 justify-center" disabled={noProject || busy === current.path} title={noProject ? i18n.t('web.library.needProject') : undefined} onClick={() => void install(current)} data-testid="library-detail-install">{actionLabel(st)}</button>
                )}
                {it?.userPresetId && userPresets.some((p) => p.id === it.userPresetId) && (
                  <button type="button" className="btn h-8 flex-1 justify-center" disabled={!ast} onClick={() => onApply(it.userPresetId!)} data-testid="library-apply">{i18n.t('web.library.apply')}</button>
                )}
                {ok && current.kind === 'background' && onBackground && (
                  <button type="button" className="btn h-8 flex-1 justify-center" disabled={noProject || busy === current.path} onClick={() => void setBackground(current)} data-testid="library-set-background">{i18n.t('web.library.setBackground')}</button>
                )}
                {(it && !SESSION_ASSET_KINDS.includes(current.kind) || (SESSION_ASSET_KINDS.includes(current.kind) && st === 'installed')) && <button type="button" className="btn h-8 justify-center" onClick={() => uninstall(current)} data-testid="library-uninstall">{i18n.t('web.library.uninstall')}</button>}
              </div>
            </>
          );
        })()}
      </aside>
    </div>
  );
}
