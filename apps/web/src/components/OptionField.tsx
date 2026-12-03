// Một ô lựa chọn dùng chung (2026-12-03): nhóm nút chọn (`.seg`) hoặc ô thả xuống (`Select`), tự chọn cách bày theo `lib/optionLayout.ts`:
// - nhóm nút có hơn 4 lựa chọn, hoặc đo thấy không vừa bề ngang hàng (đo trong useLayoutEffect, trước khi vẽ, và lại khi hàng đổi cỡ
//   qua ResizeObserver), thì thành ô thả xuống;
// - ô thả xuống có lựa chọn dài hơn ô cạnh nhãn thì nhãn lên trên, ô chiếm cả hàng (không cắt chữ "None (notes just sc…").
// Lựa chọn có giải thích (`hint`): một dòng chữ mờ 11 px dưới ô cho lựa chọn ĐANG chọn (aria-describedby), và `title` khi rê chuột từng lựa chọn.
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { radioKeys, radioTab } from '../lib/a11y.ts';
import { optionMode, selectStacked, type OptionMode } from '../lib/optionLayout.ts';
import { Select } from './Select.tsx';

export interface OptionItem { value: string; label: string; hint?: string }

export interface OptionFieldProps {
  /** 'seg': nhóm nút chọn (tự đổi sang ô thả xuống khi cần); 'select': luôn là ô thả xuống. */
  kind: 'seg' | 'select';
  /** Nhãn hiện trên màn hình (có thể kèm nút ♪). */
  label: ReactNode;
  /** Tên cho trình đọc màn hình. */
  aria: string;
  value: string;
  options: readonly OptionItem[];
  onChange(value: string): void;
  disabled?: boolean;
  testId?: string;
  /** Nút ↺ (ResetButton). */
  reset?: ReactNode;
}

/** Phần đệm + viền + chỗ mũi tên của ô thả xuống khi chưa đo được (px). */
const SELECT_CHROME = 34;

export function OptionField({ kind, label, aria, value, options, onChange, disabled, testId, reset }: OptionFieldProps) {
  const id = useId(), hintId = `${id}-hint`, selId = `${id}-sel`;
  const row = useRef<HTMLDivElement>(null), segMeasure = useRef<HTMLSpanElement>(null), textMeasure = useRef<HTMLSpanElement>(null), sel = useRef<HTMLSelectElement>(null);
  const [mode, setMode] = useState<OptionMode>(kind === 'seg' ? optionMode(options.length, 0, 0) : 'select');
  const [stacked, setStacked] = useState(false);
  const labelsKey = options.map((o) => o.label).join('|');

  useLayoutEffect(() => {
    const el = row.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      // Ô của nhóm nút chia đều bề ngang (flex-1): cần chỗ bằng số ô × ô rộng nhất, không phải tổng bề rộng tự nhiên.
      const kids = [...(segMeasure.current?.children ?? [])] as HTMLElement[];
      const natural = kids.length ? Math.max(...kids.map((k) => k.offsetWidth)) * kids.length + 2 : 0;
      const m = kind === 'seg' ? optionMode(options.length, natural, w) : 'select';
      let chrome = SELECT_CHROME;
      if (sel.current && typeof getComputedStyle === 'function') {
        const cs = getComputedStyle(sel.current), px = (s: string) => parseFloat(s) || 0;
        const c = px(cs.paddingLeft) + px(cs.paddingRight) + px(cs.borderLeftWidth) + px(cs.borderRightWidth);
        if (c > 0) chrome = c;
      }
      const rem = typeof getComputedStyle === 'function' ? parseFloat(getComputedStyle(document.documentElement).fontSize) || 16 : 16;
      setMode(m);
      setStacked(m === 'select' && selectStacked(textMeasure.current?.scrollWidth ?? 0, chrome, w, rem));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [kind, labelsKey, options.length]);

  const current = options.find((o) => o.value === value);
  const hint = current?.hint;
  const describedBy = hint ? hintId : undefined;
  const hintLine = hint ? <p id={hintId} className="text-xs leading-snug text-muted" data-testid={testId ? `${testId}-hint` : 'option-hint'}>{hint}</p> : null;
  // Thước đo ẩn: nhóm nút với mọi nhãn trên một dòng (chữ đậm như ô đang chọn) và nhãn lựa chọn dài nhất của ô thả xuống.
  const rulers = (
    <>
      {kind === 'seg' && (
        <span ref={segMeasure} aria-hidden="true" className="seg pointer-events-none invisible absolute left-0 top-0 w-max">
          {options.map((o) => <span key={o.value} className="seg-btn whitespace-nowrap font-bold">{o.label}</span>)}
        </span>
      )}
      <span ref={textMeasure} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 flex w-max flex-col whitespace-nowrap text-xs">
        {options.map((o) => <span key={o.value}>{o.label}</span>)}
      </span>
    </>
  );
  const select = (
    <Select ref={sel} id={selId} value={value} disabled={disabled} aria-label={aria} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)}
      className="py-1 pl-2" wrapClassName={stacked ? 'w-full' : 'min-w-0'} data-testid={testId} data-layout={stacked ? 'stacked' : 'inline'}>
      {/* Giá trị lạ (không có trong danh sách): vẫn hiện đúng giá trị đang dùng. */}
      {!current && <option value={value}>{value}</option>}
      {options.map((o) => <option key={o.value} value={o.value} title={o.hint}>{o.label}</option>)}
    </Select>
  );

  if (mode === 'seg') return (
    <div ref={row} className="relative space-y-1.5" data-option-mode="seg">
      {rulers}
      <div className="flex items-center justify-between gap-2 text-xs text-muted"><span className="min-w-0 flex-1">{label}</span>{reset}</div>
      <div className="seg w-full" role="radiogroup" aria-label={aria} aria-describedby={describedBy} onKeyDown={radioKeys} data-testid={testId}>
        {options.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={value === o.value} tabIndex={radioTab(value === o.value)} title={o.hint}
            className="seg-btn flex-1 whitespace-nowrap" disabled={disabled} onClick={() => onChange(o.value)}>{o.label}</button>
        ))}
      </div>
      {hintLine}
    </div>
  );
  if (stacked) return (
    <div ref={row} className="relative space-y-1" data-option-mode="select-stacked">
      {rulers}
      <div className="flex items-center justify-between gap-2 text-xs text-muted"><label htmlFor={selId} className="min-w-0 flex-1">{label}</label>{reset}</div>
      {select}
      {hintLine}
    </div>
  );
  return (
    <div ref={row} className="relative space-y-1" data-option-mode="select">
      {rulers}
      <div className="grid grid-cols-[minmax(0,1fr)_1.5rem_minmax(0,9.5rem)] reset-left items-center gap-2 text-xs text-muted">
        <label htmlFor={selId} className="min-w-0 break-words leading-tight">{label}</label>
        {select}
        {reset ?? <span aria-hidden className="reset-slot" />}
      </div>
      {hintLine}
    </div>
  );
}
