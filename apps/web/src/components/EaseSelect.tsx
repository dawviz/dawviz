// Ô chọn đường cong của Animation Inspector (T-33, DESIGN.md "Animation Inspector"): như Select nhưng mỗi mục có hình thu nhỏ 24 px cạnh tên,
// đúng hình của Thư viện easing ở Graph Editor (EaseThumb). Select gốc không vẽ được nội dung trong <option>, nên đây là hộp liệt kê tự dựng
// theo mẫu WAI-ARIA listbox: nút mở (aria-haspopup="listbox"), Lên/Xuống/Home/End chọn mục, Enter hoặc Space xác nhận, Esc đóng và trả tiêu điểm.
// Không màu nhấn: mục đang chọn đảo nền `raised`, hình thu nhỏ màu chữ.
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { EaseSpec } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { EaseThumb } from './EaseThumb.tsx';

const easeOfName = (n: string): EaseSpec | undefined => (n === 'linear' ? undefined : n);

export function EaseSelect({ value, ease, options, mixed, custom, disabled, label, onChange, testId }: {
  /** Tên easing đang dùng (một trong `options`), hoặc rỗng khi `mixed`/`custom`. */
  value: string;
  /** Easing hiện tại, để vẽ hình thu nhỏ khi là đường cong riêng (`custom`). */
  ease?: EaseSpec;
  options: readonly string[];
  /** Nhiều giá trị khác nhau: nút ghi "Nhiều giá trị", không hình. */
  mixed?: boolean;
  /** Đường cong riêng (bezier tự đặt…): nút ghi "Đường cong riêng" kèm hình của nó. */
  custom?: boolean;
  disabled?: boolean;
  label: string;
  onChange(name: string): void;
  testId?: string;
}) {
  const { i18n } = useI18n();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLSpanElement>(null), btn = useRef<HTMLButtonElement>(null), list = useRef<HTMLUListElement>(null);
  const uid = useId();
  const selIdx = mixed || custom ? -1 : options.indexOf(value);
  const close = (refocus: boolean) => { setOpen(false); if (refocus) btn.current?.focus(); };
  const openList = () => { if (disabled) return; setActive(Math.max(0, selIdx)); setOpen(true); };
  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('pointerdown', away); return () => window.removeEventListener('pointerdown', away);
  }, [open]);
  useEffect(() => { if (open) list.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView?.({ block: 'nearest' }); }, [open, active]);
  const pick = (i: number) => { const n = options[i]; if (n === undefined) return; close(true); if (n !== value || mixed || custom) onChange(n); };
  const key = (e: KeyboardEvent) => {
    const last = options.length - 1;
    if (e.key === 'ArrowDown') setActive((a) => Math.min(last, a + 1));
    else if (e.key === 'ArrowUp') setActive((a) => Math.max(0, a - 1));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(last);
    else if (e.key === 'Enter' || e.key === ' ') pick(active);
    else if (e.key === 'Escape') close(true);
    else if (e.key === 'Tab') { setOpen(false); return; }
    else return;
    e.preventDefault(); e.stopPropagation();
  };
  const shown = mixed ? i18n.t('web.keyinsp.mixed') : custom ? i18n.t('web.keyinsp.custom') : value;
  return (
    <span ref={root} className="select-wrap relative block w-full">
      <button ref={btn} type="button" className="field flex min-h-7 w-full min-w-0 items-center gap-2 py-0.5 pl-1 pr-6 text-left text-xs text-fg disabled:cursor-not-allowed disabled:opacity-50"
        aria-label={label} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? uid : undefined} disabled={disabled}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={(e) => { if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); openList(); } }}
        data-testid={testId} data-value={mixed ? '__mixed' : custom ? 'custom' : value}>
        {!mixed && <EaseThumb ease={custom ? ease : easeOfName(value)} />}
        <span className="min-w-0 truncate">{shown}</span>
      </button>
      {open && (
        <ul ref={list} id={uid} role="listbox" tabIndex={-1} aria-label={label} aria-activedescendant={`${uid}-${active}`} onKeyDown={key}
          className="absolute left-0 top-full z-40 mt-1 max-h-72 w-full overflow-auto rounded border border-control bg-surface p-1 text-left shadow-none outline-none" data-testid="ease-select-list">
          {options.map((n, i) => (
            <li key={n} id={`${uid}-${i}`} role="option" aria-selected={i === selIdx} data-idx={i} data-testid={`ease-option-${n}`}
              onPointerMove={() => setActive(i)} onClick={() => pick(i)}
              className={`flex min-h-[var(--hit)] cursor-pointer items-center gap-2 rounded px-1.5 text-xs text-fg ${i === active ? 'bg-raised' : ''} ${i === selIdx ? 'font-semibold' : ''}`}>
              <EaseThumb ease={easeOfName(n)} /><span className="min-w-0 truncate">{n}</span>
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}
