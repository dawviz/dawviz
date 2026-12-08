// Menu chuột phải cho lớp (T-138): portal + `position: fixed` tại chỗ bấm, đặt bằng `useMenuPlacement` (placeMenu). Chỉ là khung: Editor quyết định mục
// và gọi đúng lệnh của nút/phím tắt. Phím: ↑/↓, Home/End đi giữa các mục, Enter chạy, Esc/Tab đóng và trả tiêu điểm. Mục không áp dụng vẫn nhận tiêu điểm
// (`aria-disabled`) nhưng không làm gì. Bấm ra ngoài, lăn chuột ngoài menu, đổi cỡ cửa sổ hoặc cửa sổ mất tiêu điểm thì đóng.
import { useEffect, useMemo, useRef, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useMenuPlacement } from '../lib/useMenuPlacement.ts';

export interface LayerMenuItem {
  id: string; label: string; keys?: string; disabled?: boolean;
  /** Lý do tắt, hiện một dòng nhỏ dưới tên mục. */
  why?: string;
  /** Vạch ngăn phía trên mục. */
  sep?: boolean;
  run(): void;
}

export function LayerMenu({ at, label, items, back, onClose }: {
  at: { x: number; y: number }; label: string; items: readonly LayerMenuItem[];
  /** Nơi nhận lại tiêu điểm (hỏi lúc đóng: phần tử cũ có thể đã bị xoá). */
  back(): HTMLElement | null; onClose(): void;
}) {
  const menu = useRef<HTMLDivElement>(null);
  const anchor = useMemo(() => ({ current: { getBoundingClientRect: () => ({ left: at.x, top: at.y, bottom: at.y }) } as HTMLElement }), [at.x, at.y]);
  const place = useMenuPlacement(true, menu, { anchor, fixed: true });
  const buttons = () => [...(menu.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]') ?? [])];
  const ready = !!place.style, focused = useRef(false), restore = useRef(false);
  const backRef = useRef(back); backRef.current = back;
  const closeRef = useRef(onClose); closeRef.current = onClose;
  // Phần tử còn `visibility: hidden` thì không nhận tiêu điểm: chờ đặt xong vị trí.
  useEffect(() => {
    if (!ready || focused.current) return;
    focused.current = true;
    (buttons().find((b) => b.getAttribute('aria-disabled') !== 'true') ?? buttons()[0])?.focus();
  }, [ready]);
  useEffect(() => () => { if (restore.current) backRef.current()?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const outside = (e: Event) => { if (!menu.current?.contains(e.target as Node)) closeRef.current(); };
    const away = () => closeRef.current();
    document.addEventListener('pointerdown', outside, true); document.addEventListener('wheel', outside, true);
    window.addEventListener('resize', away); window.addEventListener('blur', away);
    return () => {
      document.removeEventListener('pointerdown', outside, true); document.removeEventListener('wheel', outside, true);
      window.removeEventListener('resize', away); window.removeEventListener('blur', away);
    };
  }, []);
  const close = () => { restore.current = true; onClose(); };
  const onKeyDown = (e: KeyboardEvent) => {
    e.stopPropagation(); // phím trong menu không tới phím tắt của Editor (Delete, Ctrl+D…)
    if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); close(); return; }
    const l = buttons(), i = l.indexOf(document.activeElement as HTMLButtonElement);
    const to = e.key === 'ArrowDown' ? (i + 1) % l.length : e.key === 'ArrowUp' ? (i <= 0 ? l.length - 1 : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? l.length - 1 : -1;
    if (to >= 0) { e.preventDefault(); l[to]?.focus(); }
  };
  return createPortal(
    <div ref={menu} role="menu" aria-label={label} style={place.style ?? { position: 'fixed', visibility: 'hidden' }} onKeyDown={onKeyDown}
      onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }} className="z-50 w-64 overflow-y-auto border border-line-strong bg-surface py-1" data-testid="layer-menu">
      {items.map((it) => (
        <div key={it.id} role="none" className={it.sep ? 'mt-1 border-t border-line pt-1' : undefined}>
          <button type="button" role="menuitem" tabIndex={-1} aria-disabled={it.disabled || undefined} aria-keyshortcuts={it.keys?.replace('Ctrl', 'Control')}
            aria-describedby={it.why ? `layer-menu-why-${it.id}` : undefined} data-testid={`ctx-${it.id}`}
            className={`flex min-h-[var(--hit)] w-full items-center gap-3 px-3 py-1 text-left text-xs hover:bg-raised focus:bg-raised focus:outline-none ${it.disabled ? 'cursor-default text-faint' : 'text-fg'}`}
            onClick={() => { if (it.disabled) return; restore.current = true; it.run(); onClose(); }}>
            <span className="min-w-0 flex-1 break-words">{it.label}</span>
            {it.keys && <span aria-hidden className={`shrink-0 text-[11px] tabular-nums ${it.disabled ? 'text-faint' : 'text-muted'}`}>{it.keys}</span>}
          </button>
          {it.why && <p id={`layer-menu-why-${it.id}`} className="px-3 pb-1 text-[11px] leading-snug text-muted">{it.why}</p>}
        </div>
      ))}
    </div>,
    document.body);
}
