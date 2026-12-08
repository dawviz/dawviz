// Trình soạn biểu thức (T-29, EXPRESSIONS §3, DESIGN.md "Trình soạn biểu thức"): ô nhiều dòng có tô cú pháp (lớp <pre> nằm dưới textarea trong suốt,
// cùng phông/lề/xuống dòng nên chữ trùng khít; không contenteditable, không thư viện), gợi ý tự hoàn thành theo mẫu ARIA combobox + listbox,
// lỗi gạch chân đúng ký tự, cảnh báo lớp không có và vòng phụ thuộc `layer.*`. Chỉ ghi vào tài liệu khi hợp lệ (Enter hoặc rời ô).
// "Bake" (BakePanel): chuyển biểu thức của cả dòng thành keyframe trong một bước hoàn tác (AnimationInspector gọi).
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ExprError, compileExpr, layerRefs } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import type { AnimField } from '../lib/animateFields.ts';
import { DEFAULT_BAKE, applySuggestion, errorRange, highlight, suggestions, wordAt, type BakeOptions, type HlKind, type LayerChoice, type Suggestion } from '../lib/exprAssist.ts';
import { NumberField } from './NumberField.tsx';
import { Info } from './Icons.tsx';
import { radioKeys, radioTab } from '../lib/a11y.ts';

/** Tô cú pháp chỉ bằng sắc mực và độ đậm (One Signal: không màu nhấn); đỏ `danger` chỉ cho đoạn sai. */
const HL: Record<HlKind, string> = {
  fn: 'font-bold text-fg', keyword: 'font-bold text-fg', var: 'text-fg', local: 'text-fg', layer: 'text-fg italic', name: 'text-fg', const: 'text-fg',
  num: 'text-muted', color: 'text-muted', str: 'text-muted', op: 'text-muted', comment: 'italic text-faint', space: '', error: 'text-danger',
};
const BOX = 'block w-full m-0 rounded border px-2 py-1 font-mono text-xs leading-snug whitespace-pre-wrap [overflow-wrap:anywhere] [tab-size:2]';
const NBSP = String.fromCharCode(160);

export interface ExprEditorProps {
  f: AnimField; source: string; name: string; disabled: boolean;
  /** Lớp gọi được bằng `layer.<key>` (gợi ý và cảnh báo lớp không có). */
  layers?: readonly LayerChoice[];
  /** Văn bản này có tạo vòng phụ thuộc `layer.*` không (cảnh báo, không chặn lưu). */
  cycle?(src: string): boolean;
  /** Số keyframe của chính thuộc tính đang giữ cùng biểu thức (cho `valueAt()`/`loop()`). */
  keyCount?: number;
  onChange(v: string): void;
}

export function ExprEditor({ f, source, name, disabled, layers = [], cycle, keyCount = 0, onChange }: ExprEditorProps) {
  const { i18n } = useI18n();
  const [text, setText] = useState(source);
  const [caret, setCaret] = useState(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  useEffect(() => { setText(source); }, [source]);
  const id = useId(), listId = `${id}-list`, ta = useRef<HTMLTextAreaElement>(null), pre = useRef<HTMLPreElement>(null), listRef = useRef<HTMLUListElement>(null);
  const err = useMemo(() => { try { compileExpr(text, f.kind); return null; } catch (e) { return e instanceof ExprError ? e : null; } }, [text, f.kind]);
  const spans = useMemo(() => highlight(text), [text]);
  const bad = err ? errorRange(text, err.pos) : null;
  const missing = useMemo(() => { const keys = new Set(layers.map((l) => l.key.toLowerCase())); return [...new Set(layerRefs(text).map((r) => r.key).filter((k) => !keys.has(k.toLowerCase())))]; }, [text, layers]);
  const loops = useMemo(() => !err && !!cycle?.(text), [err, cycle, text]);
  const word = open ? wordAt(text, caret) : null;
  const items = useMemo(() => (word ? suggestions(word.prefix, { src: text, layers, enumOf: word.enumOf }) : []), [word?.prefix, word?.enumOf, text, layers]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = items.length > 0;
  const act = shown ? Math.min(active, items.length - 1) : -1;
  useEffect(() => { setActive(0); }, [word?.prefix, word?.start]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (act >= 0) listRef.current?.querySelector(`[data-i="${act}"]`)?.scrollIntoView?.({ block: 'nearest' }); }, [act]);

  const pending = useRef<number | null>(null); // vị trí con trỏ cần đặt lại sau khi chèn gợi ý
  useLayoutEffect(() => { const el = ta.current, p = pending.current; if (el && p !== null) { pending.current = null; el.focus(); el.setSelectionRange(p, p); } }, [text]);
  const commit = () => { if (!err && text !== source) onChange(text); };
  const syncCaret = () => { const el = ta.current; if (el) setCaret(el.selectionStart ?? 0); };
  const accept = (s: Suggestion) => {
    if (!word) return;
    const r = applySuggestion(text, word, s);
    setText(r.text); setCaret(r.caret);
    setOpen(s.kind === 'layer'); // lớp: gợi tiếp thuộc tính; còn lại đóng (gõ tiếp sẽ mở lại)
    pending.current = r.caret;
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === ' ' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); syncCaret(); setOpen(true); return; }
    if (shown) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive((act + 1) % items.length); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); setActive((act - 1 + items.length) % items.length); return; }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); accept(items[act]); return; }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); return; }
    }
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); commit(); }
    else if (e.key === 'Escape') { setText(source); setOpen(false); }
  };
  // lớp tô màu: đoạn sai (theo vị trí lỗi của bộ biên dịch) gạch sóng đỏ; lỗi ở cuối nguồn có dấu riêng
  const parts: ReactNode[] = spans.map((s) => {
    const hit = bad && bad[0] < bad[1] && s.start < bad[1] && s.end > bad[0];
    return <span key={s.start} className={`${HL[s.kind]}${hit ? ' underline decoration-wavy decoration-danger [text-decoration-thickness:1px] [text-underline-offset:3px]' : ''}`} data-hl={s.kind} data-bad={hit ? '' : undefined}>{s.text}</span>;
  });
  if (bad && bad[0] === bad[1]) parts.push(<span key="eof" className="underline decoration-wavy decoration-danger" data-hl="eof" data-bad="">{NBSP}</span>);

  const kindLabel = (s: Suggestion) => i18n.t(`web.expr.kind.${s.kind}`);
  const desc = (s: Suggestion) => (s.kind === 'layer' ? i18n.t('web.expr.layerDesc', { name: s.layerLabel ?? s.name }) : s.descKey && i18n.has(s.descKey) ? i18n.t(s.descKey) : '');
  const msgId = `${id}-msg`;
  return (
    <div className="space-y-1" data-testid="keyinsp-expr">
      <label htmlFor={id} className="block text-xs text-muted">{name}</label>
      <div className={`relative rounded bg-raised ${disabled ? 'opacity-60' : ''}`}>
        <pre ref={pre} aria-hidden className={`${BOX} pointer-events-none absolute inset-0 overflow-hidden border-transparent text-fg`} data-testid={`keyinsp-expr-hl-${f.path}`}>{parts}{'\n'}</pre>
        <textarea id={id} ref={ta} value={text} disabled={disabled} spellCheck={false} autoCapitalize="off" autoComplete="off" rows={3} maxLength={2000}
          role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded={shown} aria-controls={listId} aria-multiline
          aria-activedescendant={shown ? `${listId}-${act}` : undefined} aria-invalid={!!err} aria-describedby={msgId}
          title={i18n.t('web.expr.hint')}
          onChange={(e) => {
            const v = e.target.value, pos = e.target.selectionStart ?? v.length, ch = v[pos - 1] ?? '';
            setText(v); setCaret(pos);
            if (/[A-Za-z0-9_."]/.test(ch) && v.length >= text.length) setOpen(true); else if (!/[A-Za-z0-9_."]/.test(ch)) setOpen(false);
          }}
          onKeyDown={onKey} onKeyUp={(e) => { if ((e.key.startsWith('Arrow') && !shown) || e.key === 'Home' || e.key === 'End') syncCaret(); }} onClick={() => { syncCaret(); setOpen(false); }}
          onScroll={(e) => { if (pre.current) pre.current.scrollTop = e.currentTarget.scrollTop; }}
          onBlur={() => { setOpen(false); commit(); }}
          className={`${BOX} relative resize-y bg-transparent text-transparent caret-fg focus:outline-none focus:ring-1 focus:ring-focus disabled:cursor-not-allowed ${err ? 'border-danger' : 'border-control'}`}
          data-testid={`keyinsp-expr-${f.path}`} />
      </div>
      {shown && (
        <ul id={listId} ref={listRef} role="listbox" aria-label={i18n.t('web.expr.suggest')} className="max-h-48 overflow-y-auto rounded border border-line-strong bg-surface py-0.5" data-testid="keyinsp-expr-suggest">
          {items.map((s, i) => (
            <li key={s.kind + s.name} id={`${listId}-${i}`} data-i={i} role="option" aria-selected={i === act}
              className={`cursor-pointer px-2 py-1 text-xs ${i === act ? 'bg-fg text-page' : 'text-fg hover:bg-raised'}`}
              onMouseDown={(e) => { e.preventDefault(); accept(s); }} onMouseMove={() => { if (i !== act) setActive(i); }}>
              <span className="flex items-baseline justify-between gap-2">
                <span className="min-w-0 break-all font-mono">{s.label}</span>
                <span className={`shrink-0 text-[11px] ${i === act ? 'text-page' : 'text-faint'}`}>{kindLabel(s)}</span>
              </span>
              {i === act && ((s.signatures && s.signatures.length > 1) || desc(s)) && (
                <span className="mt-0.5 block text-[11px] leading-snug">
                  {s.signatures && s.signatures.length > 1 && <span className="block font-mono">{s.signatures.slice(1).join('  ·  ')}</span>}
                  {desc(s)}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <p id={msgId} className={`flex items-start gap-1 text-[11px] leading-snug ${err ? 'text-danger' : 'text-muted'}`} role={err ? 'alert' : undefined} data-testid="keyinsp-expr-msg">
        {err && <Info className="mt-px h-3 w-3 shrink-0" />}
        <span>{err ? i18n.t('web.anim.expr.error', { message: i18n.t(`errors.${err.code}`), pos: err.pos + 1 }) : i18n.t('web.anim.expr.ok')}</span>
      </p>
      {keyCount > 0 && <p className="text-[11px] leading-snug text-muted" data-testid="keyinsp-expr-keys">{i18n.t(f.kind === 'number' ? 'web.expr.keys' : 'web.expr.keysKept', { n: keyCount })}</p>}
      {!err && missing.length > 0 && <p className="flex items-start gap-1 text-[11px] leading-snug text-warning" data-testid="keyinsp-expr-nolayer"><Info className="mt-px h-3 w-3 shrink-0" /><span>{i18n.t('web.expr.noLayer', { name: missing.join(', ') })}</span></p>}
      {loops && <p className="flex items-start gap-1 text-[11px] leading-snug text-warning" data-testid="keyinsp-expr-cycle"><Info className="mt-px h-3 w-3 shrink-0" /><span>{i18n.t('web.expr.cycle')}</span></p>}
    </div>
  );
}

/** Khối "Chuyển thành keyframe" (Bake) dưới các ô biểu thức của một dòng. */
export function BakePanel({ disabled, reason, onBake }: { disabled: boolean; reason?: string; onBake(o: BakeOptions): void }) {
  const { i18n } = useI18n();
  const [o, setO] = useState<BakeOptions>(DEFAULT_BAKE);
  const set = (p: Partial<BakeOptions>) => setO((x) => ({ ...x, ...p }));
  const row = (label: string, child: ReactNode) => (
    <div className="grid grid-cols-[minmax(0,1fr)_4.5rem] items-center gap-2 text-xs text-muted"><span className="min-w-0 break-words leading-tight">{label}</span>{child}</div>
  );
  return (
    <div className="space-y-2 border-t border-line pt-2.5" data-testid="keyinsp-bake">
      <p className="text-xs font-semibold text-fg">{i18n.t('web.expr.bake.title')}</p>
      <div className="seg w-full" role="radiogroup" aria-label={i18n.t('web.expr.bake.sample')} onKeyDown={radioKeys}>
        {(['frame', 'beat'] as const).map((m) => (
          <button key={m} type="button" role="radio" aria-checked={o.mode === m} tabIndex={radioTab(o.mode === m)} className="seg-btn flex-1" disabled={disabled}
            onClick={() => set({ mode: m })} data-testid={`keyinsp-bake-${m}`}>{i18n.t(`web.expr.bake.${m}`)}</button>
        ))}
      </div>
      {o.mode === 'frame'
        ? row(i18n.t('web.expr.bake.fps'), <NumberField label={i18n.t('web.expr.bake.fps')} value={o.fps} spec={{ min: 1, max: 120, step: 1 }} disabled={disabled} onChange={(v) => set({ fps: Math.round(v) })} />)
        : row(i18n.t('web.expr.bake.perBeat'), <NumberField label={i18n.t('web.expr.bake.perBeat')} value={o.perBeat} spec={{ min: 1, max: 16, step: 1 }} disabled={disabled} onChange={(v) => set({ perBeat: Math.round(v) })} />)}
      {row(i18n.t('web.expr.bake.tolerance'), <NumberField label={i18n.t('web.expr.bake.tolerance')} value={o.tolerancePct} spec={{ min: 0, max: 25, step: 0.1 }} disabled={disabled} onChange={(v) => set({ tolerancePct: v })} />)}
      <button type="button" className="flex min-h-[var(--hit)] items-center gap-1.5 rounded border border-control bg-raised px-2.5 text-xs font-medium text-fg transition hover:border-line-strong disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled} title={disabled ? reason : undefined} onClick={() => onBake(o)} data-testid="keyinsp-bake-run">{i18n.t('web.expr.bake.run')}</button>
    </div>
  );
}
