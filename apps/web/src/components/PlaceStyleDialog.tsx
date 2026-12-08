// Hộp thoại "Đặt vào đoạn bài" (D-87, T-171): thả ô phong cách video vào chỗ trống của Timeline thì hỏi đoạn nào sẽ thành cảnh.
// Chưa có phase: nhập tên + Từ/Đến. Có phase: chọn một phase (phase chứa điểm thả chọn sẵn) hoặc "Phase mới". Ô Từ/Đến nhận ô nhịp (`17`, `17.1.1`)
// hoặc thời gian có dấu hai chấm (`1:30`); bên cạnh hiện thời gian đã hiểu. Vuông góc, không bóng, chọn = đảo nền + vạch nhấn 4 px (DESIGN.md).
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { barPosAt, barStartSec, type BarGrid, type Phase } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { parseBarPosInput } from '../lib/barPosText.ts';
import { parseTimeInput } from '../lib/timeText.ts';
import { formatClock } from '../lib/timeFormat.ts';
import { phaseSpans } from '../lib/layerTimeline.ts';
import { musicPos } from './Transport.tsx';

export type PlaceChoice = { kind: 'phase'; index: number } | { kind: 'new'; name: string; from: number; to: number };

interface Props {
  styleName: string;
  phases: readonly Phase[];
  duration: number;
  grid: BarGrid | null;
  /** Thời điểm thả (giây). */
  at: number;
  /** Phase (chỉ số) đã có đúng một cảnh phủ khớp: ghi "có cảnh" để biết thả vào đó là áp vào cảnh ấy. */
  hasScene: ReadonlySet<number>;
  onCancel(): void;
  onConfirm(c: PlaceChoice): void;
}

/** Ô nhịp mặc định của phase mới. */
const NEW_BARS = 8;

export function PlaceStyleDialog({ styleName, phases, duration, grid, at, hasScene, onCancel, onConfirm }: Props) {
  const { i18n } = useI18n();
  const uid = useId();
  const spans = useMemo(() => phaseSpans(phases, duration), [phases, duration]);
  const pos = (t: number) => (grid ? musicPos(barPosAt(grid, t)) : formatClock(t));
  // Mặc định: phase chứa điểm thả; phase mới bắt đầu ở đầu ô nhịp chứa điểm thả, dài 8 ô (không quá phase kế tiếp / cuối bài).
  const inside = spans.findIndex((p) => at >= p.from && at < p.to);
  const start0 = grid ? barStartSec(grid, barPosAt(grid, at).bar - 1) : Math.floor(at);
  const next = phases.map((p) => p.start).filter((s) => s > start0 + 1e-3).sort((a, b) => a - b)[0] ?? duration;
  const end0 = Math.min(next, grid ? barStartSec(grid, barPosAt(grid, start0).bar - 1 + NEW_BARS) : start0 + 16, duration);
  const [sel, setSel] = useState<number>(spans.length ? Math.max(0, inside) : -1); // -1 = phase mới
  const [name, setName] = useState(i18n.t('web.phase.defaultName', { n: phases.length + 1 }));
  const [fromText, setFromText] = useState(pos(start0)), [toText, setToText] = useState(pos(end0));
  const parse = (s: string): number | null => {
    if (s.includes(':')) { const v = parseTimeInput(s, null); return v === null || v > duration + 1e-9 ? null : v; }
    return grid ? parseBarPosInput(s, grid, 0, duration) : null;
  };
  const from = parse(fromText), to = parse(toText);
  const badFrom = from === null, badTo = to === null || (from !== null && to <= from + 1e-3);
  const fresh = sel === -1, ok = fresh ? !badFrom && !badTo && name.trim().length > 0 : sel >= 0;

  const box = useRef<HTMLFormElement>(null), first = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    first.current?.focus();
    return () => { back?.focus?.(); };
  }, []);
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onCancel(); return; }
    if (e.key !== 'Tab') return;
    const f = [...(box.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [tabindex="0"]') ?? [])]; if (!f.length) return;
    const a = f[0], z = f[f.length - 1], cur = document.activeElement;
    if (e.shiftKey && cur === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && cur === z) { e.preventDefault(); a.focus(); }
  };
  // Danh sách là một radiogroup: ↑/↓ đổi lựa chọn (mục cuối = Phase mới).
  const items = [...spans.map((_, i) => i), -1];
  const move = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const k = items.indexOf(i) + (e.key === 'ArrowDown' ? 1 : -1), v = items[(k + items.length) % items.length];
    setSel(v); requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-choice="${v}"]`)?.focus());
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); if (!ok) return;
    onConfirm(fresh ? { kind: 'new', name: name.trim(), from: from!, to: to! } : { kind: 'phase', index: sel });
  };
  const row = (i: number, label: string, sub: string, extra?: string) => {
    const on = sel === i;
    return (
      <li key={i}>
        <button type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} data-choice={i} data-testid={i < 0 ? 'place-new' : `place-phase-${i}`}
          ref={on ? (el) => { first.current = el; } : undefined} onClick={() => setSel(i)} onKeyDown={(e) => move(e, i)}
          className={`relative flex min-h-[var(--hit)] w-full items-center gap-2 border-b border-line px-3 py-1.5 text-left text-sm ${on ? 'bg-fg font-bold text-page' : 'text-fg hover:bg-raised'}`}>
          {on && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-accent" />}
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {extra && <span className={`shrink-0 text-[11px] ${on ? 'text-page' : 'text-faint'}`}>{extra}</span>}
          <span className={`shrink-0 text-[11px] tabular-nums ${on ? 'text-page' : 'text-muted'}`}>{sub}</span>
        </button>
      </li>
    );
  };
  const field = (id: string, label: string, value: string, set: (v: string) => void, bad: boolean, readout: string, test: string) => (
    <label htmlFor={id} className="grid grid-cols-[4.5rem_1fr_5.5rem] items-center gap-2 text-sm">
      <span className="text-muted">{label}</span>
      <input id={id} type="text" value={value} onChange={(e) => set(e.target.value)} aria-invalid={bad} autoComplete="off" spellCheck={false} data-testid={test}
        className={`field min-h-[var(--hit)] min-w-0 px-2 tabular-nums text-fg ${bad ? '!border-danger' : ''}`} />
      <span className="text-right text-[11px] tabular-nums text-muted" aria-live="polite">{readout}</span>
    </label>
  );
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-page/60 p-4" data-testid="place-style" onKeyDown={keys}>
      <form ref={box} role="dialog" aria-modal="true" aria-labelledby={`${uid}-t`} onSubmit={submit} className="flex max-h-[85vh] w-full max-w-md flex-col border border-line-strong bg-page text-fg">
        <h2 id={`${uid}-t`} className="border-b border-line px-4 py-3 text-sm font-bold">{i18n.t('web.place.title', { name: styleName })}</h2>
        {spans.length > 0 && (
          <ul role="radiogroup" aria-label={i18n.t('web.place.phases')} className="min-h-0 overflow-y-auto">
            {spans.map((p, i) => row(i, p.name, `${pos(p.from)}–${pos(p.to)}`, hasScene.has(i) ? i18n.t('web.place.hasScene') : undefined))}
            {row(-1, i18n.t('web.place.newPhase'), '')}
          </ul>
        )}
        {fresh && (
          <div className="space-y-2 px-4 py-3" data-testid="place-form">
            <label htmlFor={`${uid}-n`} className="grid grid-cols-[4.5rem_1fr_5.5rem] items-center gap-2 text-sm">
              <span className="text-muted">{i18n.t('web.place.name')}</span>
              <input id={`${uid}-n`} ref={spans.length ? undefined : (el) => { first.current = el; }} type="text" value={name} maxLength={60} onChange={(e) => setName(e.target.value)}
                aria-invalid={!name.trim()} autoComplete="off" data-testid="place-name" className={`field min-h-[var(--hit)] min-w-0 px-2 text-fg ${name.trim() ? '' : '!border-danger'}`} />
              <span />
            </label>
            {field(`${uid}-f`, i18n.t('web.place.from'), fromText, setFromText, badFrom, from === null ? '' : formatClock(from), 'place-from')}
            {field(`${uid}-e`, i18n.t('web.place.to'), toText, setToText, badTo, to === null ? '' : formatClock(to), 'place-to')}
          </div>
        )}
        <div className="flex justify-end gap-2 border-t border-line px-4 py-3">
          <button type="button" className="btn" onClick={onCancel} data-testid="place-cancel">{i18n.t('web.place.cancel')}</button>
          <button type="submit" className="btn btn-primary" disabled={!ok} data-testid="place-ok">{i18n.t('web.place.ok')}</button>
        </div>
      </form>
    </div>
  );
}
