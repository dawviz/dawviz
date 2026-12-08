// Trạng thái bố cục panel của thẻ Dựng (T-169): đọc/ghi localStorage (lib/prefs.ts) riêng cho từng chế độ Cơ bản/Nâng cao, đo vùng của thẻ để kẹp cỡ theo cửa sổ (lib/panelLayout.ts).
// Khoá cũ `editorPanels` / `previewPanels` (hai thẻ trước khi gộp) không còn đọc làm bố cục; chỉ lấy cỡ cột của `editorPanels` làm khởi điểm. Khoá lạ hoặc hỏng bị bỏ qua.
// Phím tắt dùng chung (như VS Code): Ctrl/⌘+B cột Phong cách video, Ctrl/⌘+Alt+B cột Thuộc tính, Ctrl/⌘+J Timeline.
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { loadPref, savePref } from './prefs.ts';
import { isTextEntry } from './a11y.ts';
import { PROFILES, parseLayout, resetSize, resolveLayout, setSize, toggle, type CollapsibleId, type PanelId, type PanelLayout, type Profile, type Resolved } from './panelLayout.ts';

const PREF = { basic: 'buildPanelsBasic', advanced: 'buildPanelsAdvanced' } as const;
const LEGACY = 'editorPanels';
const modeKey = (advanced: boolean) => (advanced ? 'advanced' : 'basic') as 'basic' | 'advanced';
/** Bố cục của một chế độ: đã lưu thì dùng; chưa thì lấy cỡ từ khoá cũ, Timeline mặc định mở ở Nâng cao và đóng ở Cơ bản. */
function loadMode(advanced: boolean, pf: Profile): PanelLayout {
  const own = loadPref<Record<string, unknown>>(PREF[modeKey(advanced)], {});
  const raw = Object.keys(own).length ? own : { size: loadPref<Record<string, unknown>>(LEGACY, {}).size };
  return parseLayout(raw, pf, advanced);
}

export interface PanelLayoutApi {
  ref: RefObject<HTMLDivElement>;
  layout: PanelLayout;
  r: Resolved;
  profile: Profile;
  resize(id: PanelId, px: number): void;
  reset(id: PanelId): void;
  setOpen(id: CollapsibleId, open: boolean): void;
}

export function usePanelLayout(advanced: boolean): PanelLayoutApi {
  const pf = PROFILES.build, mode = modeKey(advanced);
  const [layouts, setLayouts] = useState<Record<'basic' | 'advanced', PanelLayout>>(() => ({ basic: loadMode(false, pf), advanced: loadMode(true, pf) }));
  const layout = layouts[mode];
  useEffect(() => { savePref(PREF[mode], layout); }, [layout, mode]);
  const update = useCallback((f: (l: PanelLayout) => PanelLayout) => setLayouts((ls) => ({ ...ls, [mode]: f(ls[mode]) })), [mode]);
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current; if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setView((v) => (v.width === el.clientWidth && v.height === el.clientHeight ? v : { width: el.clientWidth, height: el.clientHeight })));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Chưa đo được (jsdom, thẻ đang ẩn): coi như rộng vô hạn, giữ đúng cỡ đã lưu.
  const r = resolveLayout(layout, view.width > 0 ? view : { width: 1e6, height: 1e6 }, advanced, pf);
  const resize = useCallback((id: PanelId, px: number) => update((l) => setSize(l, id, px, pf)), [update, pf]);
  const reset = useCallback((id: PanelId) => update((l) => resetSize(l, id, pf)), [update, pf]);
  const setOpen = useCallback((id: CollapsibleId, open: boolean) => update((l) => toggle(l, id, open)), [update]);
  return { ref, layout, r, profile: pf, resize, reset, setOpen };
}

/** Phím tắt thu gọn/mở panel khi thẻ đang mở và không gõ chữ. `timeline` = có panel Timeline (thẻ Dựng); `left` = có cột trái (Ctrl/⌘+B, cột Phong cách video). */
export function usePanelShortcuts(panels: PanelLayoutApi, active: boolean, timeline: boolean, left = true): void {
  const live = useRef(panels); live.current = panels;
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || isTextEntry(e.target)) return;
      const p = live.current;
      const id: CollapsibleId | null = e.code === 'KeyB' ? (e.altKey ? 'props' : left ? 'layers' : null) : e.code === 'KeyJ' && !e.altKey && timeline ? 'timeline' : null;
      if (!id) return;
      e.preventDefault();
      p.setOpen(id, !p.r.open[id]);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [active, timeline, left]);
}
