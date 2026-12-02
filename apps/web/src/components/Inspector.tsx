// Inspector (UI-DIRECTION 5.3): mục đánh số 01, 02, 03…, phân cách bằng kẻ 1 px, không thẻ có bóng.
// Ở Cơ bản, mục có phần nâng cao hiện nút "Thêm tuỳ chọn" ở đầu mục (REQ-UI-13, nhớ theo mục). Dòng nâng cao KHÔNG mang nhãn
// nào, ở cả hai chế độ (D-57, chủ dự án bỏ hẳn nhãn NC 2026-11-14: không phần mềm dựng hình nào đánh dấu như vậy).
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { ChevronRight, RotateReset } from './Icons.tsx';
import { useSectionOpen } from '../lib/sectionState.ts';
import { matchesQuery, queryTerms } from '../lib/settingsSearch.ts';
import { SettingsSearchContext, useSettingsSearch } from './SettingsSearch.tsx';

export function InspectorSection({ n, id, title, more, children }: {
  n: number; id: string; title: string; children: ReactNode;
  /** Có khi đang ở Cơ bản và mục có phần nâng cao. `edited`: phần nâng cao đang khác mặc định. */
  more?: { open: boolean; edited: boolean; onToggle(): void };
}) {
  const { i18n } = useI18n();
  // Nhấp tiêu đề để thu gọn/mở mục (nhớ theo id, dùng chung Xem trước và Editor): cột dài thì gấp những mục không dùng tới.
  const [open0, setOpen] = useSectionOpen(id);
  // Tìm thiết lập (T-60): đang tìm thì mở thân mục (không đổi trạng thái đã nhớ) và ẩn cả mục nếu cả tên mục lẫn chữ trong thân không khớp.
  // Tên mục khớp thì giữ nguyên cả mục (con nhận câu tìm rỗng, không lọc).
  const search = useSettingsSearch();
  const q = queryTerms(search.query).length ? search.query : '';
  const titleHit = !!q && matchesQuery(title, q);
  const open = open0 || !!q;
  const body = useRef<HTMLDivElement>(null);
  const [hit, setHit] = useState(true);
  useLayoutEffect(() => { const h = !q || titleHit || matchesQuery(body.current?.textContent ?? '', q); setHit((p) => (p === h ? p : h)); });
  return (
    <section aria-labelledby={`${id}-h`} className="border-b border-line" data-testid={`section-${id}`} data-collapsed={open ? undefined : true} hidden={!!q && !hit} data-search-hit={q && hit ? true : undefined}>
      <header className={`flex items-center gap-2 px-4 pt-2 ${open ? 'pb-1' : 'pb-2'}`}>
        <h2 id={`${id}-h`} className="min-w-0 flex-1 text-[13px] font-bold uppercase tracking-[0.08em] text-fg">
          <button type="button" aria-expanded={open} aria-controls={`${id}-body`} onClick={() => setOpen(!open0)} data-testid={`section-toggle-${id}`}
            title={i18n.t(open ? 'web.section.collapse' : 'web.section.expand', { name: title })}
            className="group -mx-1 flex min-h-[var(--hit)] w-[calc(100%+0.5rem)] items-center gap-2 rounded px-1 py-1 text-left transition hover:bg-raised">
            <ChevronRight className={`h-3 w-3 shrink-0 text-faint transition-transform duration-150 group-hover:text-fg ${open ? 'rotate-90' : ''}`} />
            <span className="text-xs font-normal tabular-nums tracking-normal text-muted" aria-hidden>{String(n).padStart(2, '0')}</span>
            <span className="min-w-0 flex-1 break-words uppercase leading-tight">{title}</span>
          </button>
        </h2>
        {more && open && !q && (
          <button type="button" className="btn-ghost flex items-center gap-1.5" aria-expanded={more.open} onClick={more.onToggle}
            title={more.edited && !more.open ? i18n.t('web.more.edited') : undefined}>
            {more.edited && !more.open && <span aria-hidden className="h-1.5 w-1.5 bg-line-strong" />}
            {more.open ? i18n.t('web.less') : i18n.t('web.more')}
            {more.edited && !more.open && <span className="sr-only">({i18n.t('web.more.edited')})</span>}
          </button>
        )}
      </header>
      {open && <div ref={body} id={`${id}-body`} className="space-y-2.5 px-4 pb-4 pt-1">{titleHit ? <SettingsSearchContext.Provider value={{ ...search, query: '' }}>{children}</SettingsSearchContext.Provider> : children}</div>}
    </section>
  );
}

/** Dòng nhãn – giá trị chỉ đọc (mục Bài). */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-xs">
      {rows.map(([k, v]) => <div key={k} className="contents"><dt className="truncate text-muted">{k}</dt><dd className="truncate text-right tabular-nums text-fg">{v}</dd></div>)}
    </dl>
  );
}

/** Tên phím "Alt" theo hệ điều hành (Option trên Mac) cho chú thích của nút ↺. */
const altName = (): string => (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '') ? 'Option' : 'Alt');

/**
 * Nút ↺ đưa một thông số về giá trị tham chiếu (giá trị của bộ dựng sẵn đang chọn), kiểu DaVinci Resolve / Premiere.
 * Chỉ hiện khi giá trị khác tham chiếu; khi không hiện vẫn giữ chỗ để các ô cùng cột không xô lệch.
 * Mỗi lần bấm là một bước hoàn tác (người gọi bọc trong cử chỉ riêng nếu cần).
 * Alt+nhấp (Option+nhấp trên Mac) vào chữ nhãn của CÙNG DÒNG (phần tử cha của nút) cũng khôi phục; nhấp vào chính ô nhập thì không (Alt+kéo ô số là kéo mịn).
 * Khi dòng chưa đổi, Alt+nhấp vào nhãn không làm gì (không đảo ô tick, không bôi đen nhãn), để hành vi giống nhau ở mọi dòng có ↺.
 */
export function ResetButton({ label, changed, disabled, onReset, text }: { label: string; changed: boolean; disabled?: boolean; onReset(): void; /** Thay chú thích mặc định "về giá trị bộ dựng sẵn". */ text?: string }) {
  const { i18n } = useI18n();
  const name = text ?? i18n.t('web.reset.to', { name: label });
  const el = useRef<HTMLElement>(null);
  const live = useRef({ changed, disabled, onReset }); live.current = { changed, disabled, onReset };
  useEffect(() => {
    const row = el.current?.parentElement; if (!row) return;
    const h = (e: MouseEvent) => {
      if (!e.altKey || e.button !== 0) return;
      if ((e.target as HTMLElement).closest('input, select, textarea, button, [role="slider"], [role="spinbutton"]')) return;
      e.preventDefault(); e.stopPropagation();
      if (live.current.changed && !live.current.disabled) live.current.onReset();
    };
    row.addEventListener('click', h, true); // pha bắt: chạy trước việc nhãn bật/tắt ô tick
    return () => row.removeEventListener('click', h, true);
  }, []);
  // Luôn hiện (cột ↺ không còn ô trống): chưa đổi thì mờ và không bấm được (giống Premiere), đã đổi thì sáng màu mực.
  // Nút bị vô hiệu không cần đạt tương phản (WCAG 1.4.3/1.4.11 miễn cho điều khiển không hoạt động) và không nằm trong thứ tự Tab.
  const off = !changed || disabled;
  return (
    <button ref={el as React.RefObject<HTMLButtonElement>} type="button" className={`reset-slot tog shrink-0 ${changed ? 'text-fg' : 'opacity-30'}`} disabled={off}
      aria-hidden={changed ? undefined : true} aria-label={changed ? name : undefined} title={changed ? `${name} (${i18n.t('web.reset.altHint', { key: altName() })})` : i18n.t('web.reset.unchanged', { name: label })}
      onClick={onReset} data-testid={changed ? 'reset' : 'reset-off'}>
      <RotateReset className="h-3.5 w-3.5" />
    </button>
  );
}

/** Ô tick kèm ↺ (về giá trị `reference`; vắng thì không có ↺). Nhãn ở trong <label>, ↺ đứng ngoài để bấm ↺ không đảo ô. `strong`: chữ nhãn đậm màu (mục Editor). */
export function TickField({ label, checked, onChange, reference, testId, disabled, strong }: { label: string; checked: boolean; onChange(v: boolean): void; reference?: boolean; testId?: string; disabled?: boolean; strong?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <label className={`flex min-w-0 flex-1 items-center gap-2 ${strong ? 'text-sm text-fg' : 'text-xs text-muted'}`}>
        <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} data-testid={testId} />{label}
      </label>
      <ResetButton label={label} changed={!disabled && reference !== undefined && reference !== checked} disabled={disabled} onReset={() => onChange(reference!)} />
    </div>
  );
}
