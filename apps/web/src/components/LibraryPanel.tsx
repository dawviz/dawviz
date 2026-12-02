// Màn Thư viện cộng đồng (T-25, T-160 (e), Datamatics: UI-DIRECTION 8.5, phác thảo .impeccable/mocks/datamatics/library-*.html).
// Dữ liệu ở lib/library.ts: index.json CÙNG origin (CSP connect-src 'self'), mỗi tệp kiểm SHA-256 trước khi dùng, bản đệm ngoại tuyến, thu hồi.
// Bố cục: cột danh mục 240 px (đánh số, có số đếm, mục chọn đảo nền + vạch nhấn) | lưới thẻ (dấu vân tay mã vạch từ băm, mã, giấy phép,
// tên, tác giả, cỡ, nút) | chi tiết 360 px (xem trước preset scene trên dự án đang mở, băm đã kiểm, Cài/Cập nhật/Gỡ/Áp vào dự án).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { SceneDocument, UnifiedProjectAST } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import type { NoteStyle } from '@dawviz/render-core';
import {
  LibraryError, applyLibraryInstall, cacheFromCacheStorage, fetchLibraryEntry, installLibraryEntry, libraryEntryState, loadInstalled, loadLibraryIndex, pruneInstalled, saveInstalled, uninstallLibraryEntry,
  type InstalledItem, type LibraryCatalog, type LibraryDeps, type LibraryEntry, type LibraryEntryState, type LibraryKind, type LibraryProblem, type LibraryStore,
} from '../lib/library.ts';
import { parsePresetText } from '../lib/presetFile.ts';
import { styleThumbnail } from '../lib/thumbnails.ts';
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
  /** Đổi được trong test. */
  deps?: LibraryDeps;
  active: boolean;
}

function defaultDeps(): LibraryDeps {
  const cache = typeof caches !== 'undefined' ? cacheFromCacheStorage(caches) : null;
  return { fetch: (u) => fetch(u, { credentials: 'same-origin' }), cache, baseUrl: `${import.meta.env.BASE_URL}community/` };
}

/** Loại cài vào Phong cách video; kiểu nốt thì áp thẳng vào dự án (chưa có danh sách kiểu nốt của người dùng). */
const SCENE_ONLY = (k: LibraryKind) => k === 'scene';

export function LibraryPanel({ ast, pkey = '', userPresets, onUserPresets, onApply, onApplyNoteStyle, deps: depsIn, active }: LibraryPanelProps) {
  const { i18n } = useI18n();
  const deps = useMemo(() => depsIn ?? defaultDeps(), [depsIn]);
  const [catalog, setCatalog] = useState<LibraryCatalog | null>(null);
  const [installed, setInstalled] = useState<InstalledItem[]>(loadInstalled);
  const [kind, setKind] = useState<LibraryKind | 'all'>('all');
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<{ path: string; p: LibraryProblem } | null>(null);
  const [verified, setVerified] = useState<Record<string, true>>({});
  const [preview, setPreview] = useState<{ path: string; url?: string } | null>(null);
  const presetsRef = useRef(userPresets); presetsRef.current = userPresets;
  // Preset cài từ Thư viện bị xoá ở cột Phong cách video: bỏ trạng thái "đã cài" để cài lại được.
  useEffect(() => {
    setInstalled((cur) => { const next = pruneInstalled(cur, new Set(userPresets.map((p) => p.id))); if (next !== cur) saveInstalled([...next]); return next === cur ? cur : [...next]; });
  }, [userPresets]);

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
  }), [onUserPresets]);

  const entries = catalog?.entries ?? [];
  const codes = useMemo(() => catalogCodes(entries), [entries]);
  const stateOf = (e: LibraryEntry): LibraryEntryState => libraryEntryState(e, installed);
  const kinds = useMemo(() => [...new Set(entries.map((e) => e.kind))], [entries]);
  const inKind = entries.filter((e) => kind === 'all' || e.kind === kind);
  const counts = { all: inKind.length, installed: inKind.filter((e) => stateOf(e) === 'installed' || stateOf(e) === 'update').length, update: inKind.filter((e) => stateOf(e) === 'update').length };
  const q = query.trim().toLowerCase();
  const shown = inKind.filter((e) => (filter === 'all' || (filter === 'installed' ? ['installed', 'update'].includes(stateOf(e)) : stateOf(e) === 'update'))
    && (!q || e.name.toLowerCase().includes(q) || (e.author ?? '').toLowerCase().includes(q) || (codes.get(e.path) ?? '').toLowerCase().includes(q)));
  const current = entries.find((e) => e.path === sel) ?? null;

  // Xem trước preset scene trên dự án đang mở: tải (kiểm băm), đọc, vẽ một khung bằng Render Core.
  useEffect(() => {
    if (!current || current.kind !== 'scene' || current.revoked) { setPreview(null); return; }
    let live = true;
    setPreview({ path: current.path });
    void fetchLibraryEntry(current, deps).then((bytes) => {
      if (!live) return;
      setVerified((v) => ({ ...v, [current.path]: true }));
      if (!ast) return;
      let scene: SceneDocument; try { scene = parsePresetText(new TextDecoder().decode(bytes)).scene; } catch { return; }
      setPreview({ path: current.path, url: styleThumbnail(`lib:${current.sha256}`, scene, ast, pkey, 320) });
    }).catch((e) => { if (live) setProblem({ path: current.path, p: e instanceof LibraryError ? { code: e.code, details: e.details } : { code: 'ERR_LIBRARY_FETCH' } }); });
    return () => { live = false; };
  }, [current, ast, pkey, deps]);

  const install = async (e: LibraryEntry) => {
    setBusy(e.path); setProblem(null);
    try { await installLibraryEntry(e, deps, store); setVerified((v) => ({ ...v, [e.path]: true })); }
    catch (err) { setProblem({ path: e.path, p: err instanceof LibraryError ? { code: err.code, details: err.details } : { code: 'ERR_LIBRARY_FETCH' } }); }
    finally { setBusy(null); }
  };
  const uninstall = (e: LibraryEntry) => { uninstallLibraryEntry(e.path, store); };
  const applyStyle = async (e: LibraryEntry) => {
    setBusy(e.path); setProblem(null);
    try {
      const bytes = await fetchLibraryEntry(e, deps);
      setVerified((v) => ({ ...v, [e.path]: true }));
      const { item } = applyLibraryInstall(e, bytes, { installed: [], userPresets: [] }, new Date());
      if (item.style) onApplyNoteStyle(item.style, e.name);
    } catch (err) { setProblem({ path: e.path, p: err instanceof LibraryError ? { code: err.code, details: err.details } : { code: 'ERR_LIBRARY_FETCH' } }); }
    finally { setBusy(null); }
  };
  const errText = (p: LibraryProblem) => (i18n.has(`errors.${p.code}`) ? i18n.t(`errors.${p.code}`, p.details as Record<string, unknown>) : p.code);
  const kindName = (k: LibraryKind) => i18n.t(`web.library.kind.${k}`);
  const actionLabel = (st: LibraryEntryState) => i18n.t(`web.library.state.${st}`);

  const rail = (
    <nav aria-label={i18n.t('web.library.categories')} className="flex min-h-0 flex-col border-line py-4 lg:border-r">
      <h2 className="px-4 pb-3 text-[13px] font-bold uppercase tracking-[0.08em]">{i18n.t('web.library.categories')}</h2>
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
        </div>
        {catalog?.status === 'offline' && <p className="mb-3 flex items-center gap-2 text-sm text-fg" role="status"><StatusIcon kind="warning" className="h-4 w-4 text-warning" />{i18n.t('web.library.offline')}</p>}
        {catalog?.status === 'unavailable' && <p className="mb-3 flex items-center gap-2 text-sm text-fg" role="alert"><StatusIcon kind="error" className="h-4 w-4 text-danger" />{i18n.t('web.library.unavailable')}</p>}
        {catalog && !shown.length && catalog.status !== 'unavailable' && <p className="text-sm text-muted">{i18n.t('web.library.empty')}</p>}
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4" data-testid="library-grid">
          {shown.map((e) => {
            const st = stateOf(e), on = e.path === sel, err = problem?.path === e.path;
            return (
              <li key={e.path} className={`flex flex-col border ${on ? 'border-transparent outline outline-2 -outline-offset-1 outline-accent' : 'border-line'}`}>
                <button type="button" onClick={() => setSel(e.path)} aria-pressed={on} className="flex flex-col gap-1 p-3 text-left hover:bg-raised" data-testid={`library-card-${codes.get(e.path)}`}>
                  <Fingerprint sha={e.sha256} className={st === 'revoked' ? 'opacity-30' : ''} />
                  <span className="mt-1 flex justify-between text-xs text-muted"><span>{codes.get(e.path)}</span><span>{e.license ?? '—'}</span></span>
                  <span className="truncate text-[13px] font-bold">{e.name}</span>
                  <span className="truncate text-xs text-muted">{e.author ?? '—'} · {kindName(e.kind)}</span>
                </button>
                <div className="mt-auto flex min-h-10 items-center justify-between gap-2 border-t border-line px-3 py-2 text-xs">
                  <span className="text-muted tabular-nums">{kb(e.bytes)}</span>
                  {st === 'revoked'
                    ? <span className="flex items-center gap-1 text-danger"><StatusIcon kind="error" className="h-3.5 w-3.5" />{actionLabel('revoked')}</span>
                    : err ? <span className="flex items-center gap-1 text-danger"><StatusIcon kind="error" className="h-3.5 w-3.5" />{i18n.t('web.library.failed')}</span>
                    : st === 'installed' ? <span className="text-fg">{actionLabel('installed')} ✓</span>
                    : e.kind === 'note-style' ? <button type="button" className="btn h-6" disabled={!ast || busy === e.path} onClick={() => void applyStyle(e)} data-testid="library-apply-style">{i18n.t('web.library.apply')}</button>
                    : SCENE_ONLY(e.kind) ? <button type="button" className="btn h-6" disabled={busy === e.path} onClick={() => void install(e)} data-testid="library-install">{busy === e.path ? i18n.t('web.library.installing') : actionLabel(st)}</button>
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
          return (
            <>
              <h2 className="text-[13px] font-bold uppercase tracking-[0.08em]">{current.name}</h2>
              <p className="mt-1 text-xs text-muted">{kindName(current.kind)}</p>
              {current.kind === 'scene' && (
                <div className="my-3 bg-tray p-3">
                  {preview?.url ? <img src={preview.url} alt={i18n.t('web.library.previewAlt', { name: current.name })} className="block w-full border border-line-strong" data-testid="library-preview" />
                    : <p className="grid aspect-video place-items-center text-center text-xs text-muted">{ast ? i18n.t('web.library.previewLoading') : i18n.t('web.library.previewNeedProject')}</p>}
                </div>
              )}
              {current.revoked && <p className="my-3 flex gap-2 text-sm text-fg" role="alert"><StatusIcon kind="error" className="mt-0.5 h-4 w-4 shrink-0 text-danger" />{i18n.t('web.library.revoked', { reason: current.revoked.reason, date: current.revoked.date })}</p>}
              {err && <p className="my-3 flex gap-2 text-sm text-fg" role="alert"><StatusIcon kind="error" className="mt-0.5 h-4 w-4 shrink-0 text-danger" />{errText(err)}</p>}
              <dl className="my-3 text-sm">
                {([
                  ['code', codes.get(current.path)], ['author', current.author ?? '—'], ['license', current.license ?? '—'], ['size', kb(current.bytes)],
                  ['sha', `${current.sha256.slice(0, 6)}…${current.sha256.slice(-5)}${verified[current.path] ? ' ✓ ' + i18n.t('web.library.verified') : ''}`],
                  ...(current.credit ? [['credit', current.credit]] : []),
                ] as [string, string][]).map(([k, v]) => (
                  <div key={k} className="flex min-h-[30px] items-center justify-between gap-3 border-t border-line last:border-b">
                    <dt className="text-muted">{i18n.t(`web.library.field.${k}`)}</dt><dd className="min-w-0 truncate text-right tabular-nums" title={k === 'sha' ? current.sha256 : undefined}>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-2">
                {current.kind === 'note-style' && !current.revoked && (
                  <button type="button" className="btn btn-primary h-8 flex-1 justify-center" disabled={!ast || busy === current.path} onClick={() => void applyStyle(current)}>{i18n.t('web.library.apply')}</button>
                )}
                {SCENE_ONLY(current.kind) && !current.revoked && (st === 'available' || st === 'update') && (
                  <button type="button" className="btn btn-primary h-8 flex-1 justify-center" disabled={busy === current.path} onClick={() => void install(current)} data-testid="library-detail-install">{actionLabel(st)}</button>
                )}
                {it?.userPresetId && userPresets.some((p) => p.id === it.userPresetId) && (
                  <button type="button" className="btn h-8 flex-1 justify-center" disabled={!ast} onClick={() => onApply(it.userPresetId!)} data-testid="library-apply">{i18n.t('web.library.apply')}</button>
                )}
                {it && <button type="button" className="btn h-8 justify-center" onClick={() => uninstall(current)} data-testid="library-uninstall">{i18n.t('web.library.uninstall')}</button>}
              </div>
            </>
          );
        })()}
      </aside>
    </div>
  );
}
