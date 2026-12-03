// Nút nốt nhạc (♪) "Gắn nhạc nhanh" (T-137) cạnh một ô số/màu: mở danh sách công thức; chọn một công thức là gắn hoạt hình cho ô đó (một bước hoàn tác).
// Ô đã có hoạt hình thì nút sáng lên và danh sách có thêm "Bỏ hoạt hình". Chỉnh tiếp ở Timeline như hoạt hình thường.
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMenuPlacement } from '../lib/useMenuPlacement.ts';
import type { Animation } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import type { AnimField } from '../lib/animateFields.ts';
import { quickAnimation, recipesFor, type QuickRecipe } from '../lib/quickMusic.ts';
import type { WidgetSpec } from '@dawviz/render-core';
import { MusicNote } from './Icons.tsx';

export function QuickMusicButton({ widget, field, label, disabled, onAnimate }: {
  widget: WidgetSpec; field: AnimField; label: string; disabled?: boolean; onAnimate(path: string, anim: Animation | null): void;
}) {
  const { i18n } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null), menu = useRef<HTMLSpanElement>(null), btn = useRef<HTMLButtonElement>(null), menuId = useId();
  // Menu dựng vào document.body, đặt theo cửa sổ: không bị bảng hẹp (overflow) cắt, không nằm dưới khung xem trước.
  const place = useMenuPlacement(open, menu, { anchor: btn, fixed: true });
  const active = !!widget.animate?.[field.path];
  const recipes = recipesFor(field);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => { const t = e.target as Node; if (!box.current?.contains(t) && !menu.current?.contains(t)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  if (!recipes.length) return null;
  const items = () => [...(menu.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];
  const pick = (r: QuickRecipe) => { const a = quickAnimation(widget, field, r); setOpen(false); if (a) onAnimate(field.path, a); };
  const title = i18n.t('web.qm.button', { name: label });
  return (
    <span ref={box} className="relative inline-flex" onKeyDown={(e) => {
      if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); btn.current?.focus(); }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && open) { e.preventDefault(); const l = items(), i = l.indexOf(document.activeElement as HTMLButtonElement); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]?.focus(); }
    }}>
      <button ref={btn} type="button" className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs disabled:opacity-40 ${active ? 'bg-fg font-bold text-page' : 'text-muted hover:bg-raised hover:text-fg'}`}
        aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined} aria-label={title} title={active ? i18n.t('web.qm.active') : title} disabled={disabled}
        onClick={() => { setOpen((o) => !o); requestAnimationFrame(() => items()[0]?.focus()); }} data-testid={`qm-${field.path}`}><MusicNote className="h-3.5 w-3.5" /></button>
      {open && createPortal(
        <span ref={menu} id={menuId} role="menu" aria-label={title} style={place.style} className="fixed z-50 flex w-max min-w-[13rem] flex-col overflow-y-auto border border-line-strong bg-page p-1 text-xs text-fg"
          onKeyDown={(e) => {
            if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); btn.current?.focus(); }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const l = items(), i = l.indexOf(document.activeElement as HTMLButtonElement); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]?.focus(); }
          }}>
          {recipes.map((r) => (
            <button key={r} type="button" role="menuitem" className="rounded px-2 py-1.5 text-left hover:bg-raised focus:bg-raised" onClick={() => pick(r)} data-testid={`qm-${r}`}>{i18n.t(`web.qm.${r}`)}</button>
          ))}
          {active && <button type="button" role="menuitem" className="rounded px-2 py-1.5 text-left text-danger hover:bg-raised focus:bg-raised" onClick={() => { setOpen(false); onAnimate(field.path, null); }} data-testid="qm-remove">{i18n.t('web.qm.remove')}</button>}
        </span>,
        document.body,
      )}
    </span>
  );
}
