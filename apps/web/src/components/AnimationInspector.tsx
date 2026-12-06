// Animation Inspector (UI-DIRECTION 5.3, DESIGN.md "Animation Inspector"): mục đầu của cột Thiết lập khi Timeline đang chọn keyframe
// hoặc một hàng thuộc tính. Thay cho mục "Hoạt hình thuộc tính" cũ (T-22): danh sách keyframe nằm trên Timeline, ở đây chỉ chỉnh chi tiết.
//  • Chọn keyframe (một hay nhiều): thời điểm và giá trị (khi chọn một), đồ thị đường cong đi TỚI keyframe (cubic-bezier kéo được + 4 ô số),
//    đường cong có tên, cách đi tiếp, sau keyframe cuối. Áp cho mọi keyframe đang chọn trong một bước hoàn tác.
//  • Chọn hàng (không keyframe): cách thay đổi Keyframe | Theo nhạc; form "Theo nhạc" (nguồn, khoảng nguồn, khoảng giá trị, đường cong).
import { useState, type ReactNode } from 'react';
import { ColorField } from './ColorField.tsx';
import { EASING_NAMES, ExprError, compileExpr, isBinding, isExpr, isKeyAnim, type Animation, type Binding, type BindSource, type EaseSpec, type Key, type KeyAnimation, type KeyValue, type LoopMode, type TempoPoint, type WidgetSpec } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import type { Gesture } from '../lib/storeReact.ts';
import { radioKeys, radioTab } from '../lib/a11y.ts';
import { formatClock } from '../lib/timeFormat.ts';
import { animFields, bindSourcesFor, keyTimeText, newBinding, newKeyAnimation, setKey, sourceLabel, staticValue, withSource, type AnimField, type LaneChoice } from '../lib/animateFields.ts';
import { DEFAULT_BEZIER, bezierOf, common, easeName, sameEase, type Bezier } from '../lib/easeCurve.ts';
import { groupRefs, keyRef, keySecs, parseKeyRef, removeKeys } from '../lib/timeline.ts';
import { InspectorSection, ResetButton } from './Inspector.tsx';
import { NumberField } from './NumberField.tsx';
import { TimeField } from './TimeField.tsx';
import { Select } from './Select.tsx';
import { EaseGraph } from './EaseGraph.tsx';
import { Trash } from './Icons.tsx';
import { DiscreteValue } from './DiscreteValue.tsx';
import { NO_SEL, type KeySel } from './KeyframeTimeline.tsx';
import { rowOfPath, timelineRows, visibleKeyCount } from '../lib/timelineRows.ts';
import { BakePanel, ExprEditor } from './ExprEditor.tsx';
import { bakeExpression, type LayerChoice } from '../lib/exprAssist.ts';

/** Dữ liệu cho trình soạn biểu thức (T-29) mà chỉ Editor có: lớp gọi được, kiểm vòng `layer.*`, lấy mẫu để Bake. */
export interface ExprEnv {
  layers: readonly LayerChoice[];
  /** Biểu thức `src` ở `path` của widget đang chọn có tạo vòng phụ thuộc không. */
  cycle?(path: string, src: string): boolean;
  /** Độ dài bài (giây) và bộ lấy mẫu giá trị hiện tại của một đường dẫn tại t (Render Core animationSampler). Vắng = chưa mở dự án: không Bake được. */
  duration: number;
  sample?(path: string, t: number): KeyValue | undefined;
}

const EASES = [...EASING_NAMES, 'hold'];
const LOOPS: LoopMode[] = ['NONE', 'CYCLE', 'PINGPONG', 'OFFSET'];
const MIXED = '__mixed';
const btn = 'flex min-h-[var(--hit)] items-center gap-1.5 rounded border border-control bg-raised px-2.5 text-xs font-medium text-fg transition hover:border-line-strong disabled:cursor-not-allowed disabled:opacity-50';

export interface AnimationInspectorProps {
  n: number;
  widget: WidgetSpec;
  sel: KeySel;
  tempoMap: readonly TempoPoint[];
  locked: boolean;
  getTime(): number;
  onAnimate(path: string, v: Animation | null, key?: string): void;
  /** Nhiều đường dẫn trong một lệnh (một bước hoàn tác). */
  onAnimateMany(changes: Record<string, Animation | null>, key?: string): void;
  onSel(s: KeySel): void;
  gesture: Gesture;
  /** Lane automation của dự án đang mở (T-66): thêm vào danh sách nguồn "Theo nhạc", gọi theo tên. */
  lanes?: readonly LaneChoice[];
  /** Trình soạn biểu thức: lớp, vòng phụ thuộc, Bake (T-29). */
  exprEnv?: ExprEnv;
}

/** Có gì để hiện không (để cột Thiết lập biết có đánh số thêm một mục hay không). */
export function hasInspectorTarget(widget: WidgetSpec, sel: KeySel): boolean {
  if (sel.keys.some((r) => { const p = parseKeyRef(r); const a = p && widget.animate?.[p.path]; return !!a && isKeyAnim(a) && a.keys.length > p!.i; })) return true;
  return !!sel.row && timelineRows(widget.type, widget.animate, widget).some((r) => r.id === sel.row);
}

export function AnimationInspector({ n, widget, sel, tempoMap, locked, getTime, onAnimate, onAnimateMany, onSel, gesture, lanes = [], exprEnv }: AnimationInspectorProps) {
  const { i18n } = useI18n();
  const [baked, setBaked] = useState<{ row: string; text: string } | null>(null);
  const fields = animFields(widget.type), byPath = new Map(fields.map((f) => [f.path, f]));
  const label = (f: AnimField) => (f.labelKey && i18n.has(f.labelKey) ? i18n.t(f.labelKey) : f.path);
  const anim = (p: string): KeyAnimation | null => { const a = widget.animate?.[p]; return a && isKeyAnim(a) ? a : null; };
  /** Gom mọi thay đổi của một thao tác thành MỘT lệnh (một bước hoàn tác, lib/commands.ts editWidgetAnimation). */
  const many = (fn: (put: (p: string, v: Animation | null) => void) => void, key?: string) => { const ch: Record<string, Animation | null> = {}; fn((p, v) => { ch[p] = v; }); if (Object.keys(ch).length) onAnimateMany(ch, key); };
  const rows = timelineRows(widget.type, widget.animate, widget);
  const rowName = (path: string) => { const r = rowOfPath(rows, path); return r && i18n.has(r.labelKey) ? i18n.t(r.labelKey) : label(byPath.get(path)!); };
  const deselect = <button type="button" className="btn-ghost shrink-0" onClick={() => onSel(NO_SEL)} title={`${i18n.t('web.keyinsp.deselect')} (Esc)`} data-testid="keyinsp-deselect">{i18n.t('web.keyinsp.deselect')}</button>;

  // Keyframe đang chọn (bỏ những cái không còn tồn tại).
  const entries = sel.keys.flatMap((r) => {
    const p = parseKeyRef(r), a = p && anim(p.path), f = p && byPath.get(p.path);
    if (!p || !a || !f || p.i >= a.keys.length) return [];
    const secs = keySecs(a, tempoMap), t = secs[p.i];
    const first = secs.every((x, j) => j === p.i || !(x < t || (x === t && j < p.i)));
    return [{ path: p.path, i: p.i, f, a, k: a.keys[p.i], t, first }];
  });

  // Số hình thoi người dùng thấy: Vị trí gộp x+y nên cùng dòng, cùng thời điểm chỉ tính một.
  const shownCount = visibleKeyCount(rows, entries);

  const allStep = entries.length > 0 && entries.every((e) => e.f.kind === 'bool' || e.f.kind === 'choice');
  if (entries.length) {
    const groups = groupRefs(entries.map((e) => keyRef(e.path, e.i)));
    const paths = [...groups.keys()];
    const patchAll = (patch: (k: Key) => Partial<Key>, key?: string) => many((put) => {
      for (const [p, idx] of groups) { const a = anim(p); if (!a) continue; let next = a; for (const i of idx) next = setKey(next, i, patch(next.keys[i])); put(p, next); }
    }, key);
    const incoming = entries.filter((e) => !e.first);
    const ease = common(incoming.map((e) => e.k.ease), sameEase);
    const mixedEase = ease === 'mixed';
    const curEase = mixedEase ? undefined : (ease as EaseSpec | undefined);
    const bez: Bezier = (!mixedEase && bezierOf(curEase)) || DEFAULT_BEZIER;
    const setEase = (e: EaseSpec | undefined, key?: string) => patchAll(() => ({ ease: e }), key);
    const interp = common(entries.map((e) => e.k.interp ?? 'linear'));
    const loop = common(paths.map((p) => anim(p)?.loop ?? 'NONE'));
    const spots = new Set(entries.map((e) => `${rowOfPath(rows, e.path)?.id ?? e.path}@${Math.round(e.t * 240)}`));
    const rowIds = new Set(entries.map((e) => rowOfPath(rows, e.path)?.id ?? e.path));
    const one = spots.size === 1 ? entries : null;
    const noIncoming = incoming.length === 0;
    const title = one ? `${rowName(one[0].path)} · ${formatClock(one[0].t)}` : i18n.t('web.keyinsp.many', { n: spots.size, m: rowIds.size });
    return (
      <InspectorSection n={n} id="keyframe" title={i18n.t('web.keyinsp.title')}>
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 text-xs leading-snug text-fg" data-testid="keyinsp-summary">{title}</p>
          {deselect}
        </div>
        {one && (
          <div className="grid grid-cols-[minmax(0,1fr)_7rem] items-center gap-x-2 gap-y-2 text-xs text-muted">
            <span>{i18n.t('web.keyinsp.time')}</span>
            {one.every((e) => 'sec' in e.k.at)
              ? <TimeField id="keyinsp-time" label={i18n.t('web.keyinsp.time')} value={(one[0].k.at as { sec: number }).sec} disabled={locked}
                  onChange={(v) => { if (locked) return; many((put) => { for (const e of one) { const a = anim(e.path); if (a) put(e.path, setKey(a, e.i, { at: { sec: v ?? 0 } })); } }, 'kt'); }} />
              : <span className="text-right tabular-nums text-fg" title={i18n.t('web.anim.atMusic')}>{keyTimeText(one[0].k.at)}</span>}
            {one.map((e) => {
              const name = one.length > 1 ? `${i18n.t('web.keyinsp.value')} ${e.path.split('.').pop()!.toUpperCase()}` : i18n.t('web.keyinsp.value');
              const set = (v: KeyValue) => { const a = anim(e.path); if (a) onAnimate(e.path, setKey(a, e.i, { value: v }), `kv${e.path}`); };
              return [
                <span key={`l${e.path}`}>{name}</span>,
                e.f.kind === 'bool' || e.f.kind === 'choice'
                  ? <DiscreteValue key={e.path} f={e.f} value={e.k.value} label={name} disabled={locked} onChange={set} />
                  : e.f.kind === 'color'
                  ? <ColorField key={e.path} label={name} value={String(e.k.value)} disabled={locked} onChange={set} />
                  : <NumberField key={e.path} label={name} value={Number(e.k.value)} spec={{ min: e.f.min, max: e.f.max, step: e.f.step }} range={e.f.range} disabled={locked} onChange={set} />,
              ];
            })}
          </div>
        )}

        {allStep && <p className="border-t border-line pt-2.5 text-xs leading-snug text-muted" data-testid="keyinsp-step">{i18n.t('web.keyinsp.stepNote')}</p>}
        {!allStep && <div className="space-y-2 border-t border-line pt-2.5">
          <p className="text-xs font-semibold text-fg">{i18n.t('web.keyinsp.curveIn')}</p>
          {noIncoming && <p className="text-xs leading-snug text-muted" data-testid="keyinsp-first">{i18n.t('web.keyinsp.firstKey')}</p>}
          <EaseGraph ease={curEase} mixed={mixedEase} disabled={locked || noIncoming}
            onBegin={() => gesture.begin()} onEnd={() => gesture.end()}
            onChange={(b) => patchAll(() => ({ ease: { cubicBezier: b } }), 'bez')} />
          <Row label={i18n.t('web.anim.ease')} reset={<ResetButton label={i18n.t('web.anim.ease')} text={i18n.t('web.keyinsp.resetCurve')} changed={!noIncoming && (mixedEase || !sameEase(curEase, undefined))} disabled={locked} onReset={() => setEase(undefined)} />}>
            <Select wrapClassName="w-full" aria-label={i18n.t('web.anim.ease')} value={mixedEase ? MIXED : easeName(curEase)} disabled={locked || noIncoming} data-testid="keyinsp-ease"
              onChange={(e) => { if (e.target.value !== MIXED && e.target.value !== 'custom') setEase(e.target.value); }}>
              {mixedEase && <option value={MIXED} disabled>{i18n.t('web.keyinsp.mixed')}</option>}
              {easeName(curEase) === 'custom' && !mixedEase && <option value="custom">{i18n.t('web.keyinsp.custom')}</option>}
              {EASES.map((x) => <option key={x} value={x}>{x}</option>)}
            </Select>
          </Row>
          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={i18n.t('web.keyinsp.bezier')}>
            {(['x1', 'y1', 'x2', 'y2'] as const).map((name, j) => (
              <label key={name} className="space-y-0.5 text-[11px] text-muted">
                <span className="block text-center">{name}</span>
                <NumberField label={`${i18n.t('web.keyinsp.bezier')} ${name}`} value={bez[j]} spec={{ min: j % 2 ? -1 : 0, max: j % 2 ? 2 : 1, step: 0.01 }} range={j % 2 ? [-0.5, 1.5] : [0, 1]}
                  disabled={locked || noIncoming} onChange={(v) => { const b = [...bez] as Bezier; b[j] = v; setEase({ cubicBezier: b }, `bz${j}`); }} />
              </label>
            ))}
          </div>
        </div>}

        <div className="space-y-2 border-t border-line pt-2.5">
          <Row label={i18n.t('web.anim.interp')} reset={<ResetButton label={i18n.t('web.anim.interp')} text={i18n.t('web.keyinsp.resetInterp')} changed={interp !== 'linear'} disabled={locked} onReset={() => patchAll(() => ({ interp: undefined }))} />}>
            <Select wrapClassName="w-full" aria-label={i18n.t('web.anim.interp')} value={interp === 'mixed' ? MIXED : interp} disabled={locked} data-testid="keyinsp-interp"
              onChange={(e) => { if (e.target.value !== MIXED) patchAll(() => ({ interp: e.target.value as Key['interp'] })); }}>
              {interp === 'mixed' && <option value={MIXED} disabled>{i18n.t('web.keyinsp.mixed')}</option>}
              {(['linear', 'hold', 'smooth'] as const).map((m) => <option key={m} value={m}>{i18n.t(`web.anim.interp.${m}`)}</option>)}
            </Select>
          </Row>
          <Row label={i18n.t('web.anim.loop')} reset={<ResetButton label={i18n.t('web.anim.loop')} text={i18n.t('web.keyinsp.resetLoop')} changed={loop !== 'NONE'} disabled={locked}
            onReset={() => many((put) => { for (const p of paths) { const a = anim(p); if (a?.loop) { const { loop: _l, ...rest } = a; put(p, rest); } } })} />}>
            <Select wrapClassName="w-full" aria-label={i18n.t('web.anim.loop')} value={loop === 'mixed' ? MIXED : loop} disabled={locked} data-testid="keyinsp-loop"
              onChange={(e) => {
                const v = e.target.value as LoopMode | typeof MIXED; if (v === MIXED) return;
                many((put) => { for (const p of paths) { const a = anim(p); if (a) put(p, { ...a, loop: v === 'NONE' ? undefined : v }); } });
              }}>
              {loop === 'mixed' && <option value={MIXED} disabled>{i18n.t('web.keyinsp.mixed')}</option>}
              {LOOPS.map((l) => <option key={l} value={l}>{i18n.t(`web.anim.loop.${l}`)}</option>)}
            </Select>
          </Row>
        </div>
        <button type="button" className={btn} disabled={locked} data-testid="keyinsp-delete"
          onClick={() => { many((put) => { for (const [p, idx] of groups) { const a = anim(p); if (a) put(p, removeKeys(a, idx)); } }); onSel({ keys: [], row: sel.row }); }}>
          <Trash className="h-3.5 w-3.5" />{i18n.t('web.keyinsp.delete', { n: shownCount })}
        </button>
      </InspectorSection>
    );
  }

  // ── chọn dòng thuộc tính (một dòng có thể gồm nhiều đường dẫn, vd. Vị trí = X + Y) ──
  const row = sel.row ? rows.find((r) => r.id === sel.row) : undefined;
  if (!row) return null;
  const anims = row.paths.map((p) => widget.animate?.[p]);
  const mode = anims.some((a) => a && isKeyAnim(a)) ? 'keys' : anims.some((a) => a && isExpr(a)) ? 'expr' : anims.some((a) => a) ? 'bind' : null;
  const used = Object.keys(widget.animate ?? {}).length;
  const stepRow = row.fields.some((f) => f.kind === 'bool' || f.kind === 'choice'); // theo bậc: không gắn theo nhạc
  const rname = i18n.has(row.labelKey) ? i18n.t(row.labelKey) : row.id;
  const choiceRow = row.fields.some((f) => f.kind === 'choice'); // lựa chọn/chữ: không nhận biểu thức
  const setMode = (m: 'keys' | 'bind' | 'expr') => {
    if (locked || m === mode) return;
    if (!mode && used + row.paths.length > 24) return;
    many((put) => { row.fields.forEach((f) => put(f.path, m === 'keys' ? newKeyAnimation(widget, f.path, getTime()) : m === 'expr' ? { expr: newExprSource(widget, f) } : newBinding(widget, f))); });
  };
  return (
    <InspectorSection n={n} id="keyframe" title={i18n.t('web.keyinsp.title')}>
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 text-xs leading-snug text-fg" data-testid="keyinsp-summary">{rname}</p>
        {deselect}
      </div>
      <div className="seg w-full" role="radiogroup" aria-label={i18n.t('web.anim.mode')} onKeyDown={radioKeys} data-testid="keyinsp-mode">
        {(['keys', 'bind', 'expr'] as const).map((m) => (
          <button key={m} type="button" role="radio" aria-checked={mode === m} tabIndex={radioTab(mode === m || (mode === null && m === 'keys'))} className="seg-btn flex-1"
            disabled={locked || (m === 'bind' && stepRow) || (m === 'expr' && choiceRow)}
            title={m === 'bind' && stepRow ? i18n.t('web.keyinsp.stepNoBind') : m === 'expr' && choiceRow ? i18n.t('web.anim.expr.noChoice') : undefined}
            onClick={() => setMode(m)} data-testid={`keyinsp-mode-${m}`}>{i18n.t(`web.anim.mode.${m}`)}</button>
        ))}
      </div>
      {mode === null && <p className="text-xs leading-snug text-muted">{i18n.t('web.keyinsp.notAnimated')}</p>}
      {mode === 'keys' && (() => {
        const ka = anims.filter((a): a is KeyAnimation => !!a && isKeyAnim(a));
        const loop = common(ka.map((a) => a.loop ?? 'NONE'));
        return (
          <>
            <p className="text-xs leading-snug text-muted">{i18n.t('web.keyinsp.keyCount', { n: Math.max(...ka.map((a) => a.keys.length)) })}</p>
            {baked?.row === row.id && <p className="text-xs leading-snug text-muted" role="status" data-testid="keyinsp-baked">{baked.text}</p>}
            <Row label={i18n.t('web.anim.loop')} reset={<ResetButton label={i18n.t('web.anim.loop')} text={i18n.t('web.keyinsp.resetLoop')} changed={loop !== 'NONE'} disabled={locked}
              onReset={() => many((put) => { row.paths.forEach((p, j) => { const a = anims[j]; if (a && isKeyAnim(a) && a.loop) { const { loop: _l, ...rest } = a; put(p, rest); } }); })} />}>
              <Select wrapClassName="w-full" aria-label={i18n.t('web.anim.loop')} value={loop === 'mixed' ? MIXED : loop ?? 'NONE'} disabled={locked} data-testid="keyinsp-loop"
                onChange={(e) => { const v = e.target.value; if (v === MIXED) return; many((put) => { row.paths.forEach((p, j) => { const a = anims[j]; if (a && isKeyAnim(a)) put(p, { ...a, loop: v === 'NONE' ? undefined : (v as LoopMode) }); }); }); }}>
                {loop === 'mixed' && <option value={MIXED} disabled>{i18n.t('web.keyinsp.mixed')}</option>}
                {LOOPS.map((l) => <option key={l} value={l}>{i18n.t(`web.anim.loop.${l}`)}</option>)}
              </Select>
            </Row>
          </>
        );
      })()}
      {mode === 'expr' && row.fields.map((f, j) => { const ex = anims[j]; return ex && isExpr(ex)
        ? <ExprEditor key={f.path} f={f} source={ex.expr} name={row.paths.length > 1 ? label(f) : rname} disabled={locked} layers={exprEnv?.layers}
            cycle={exprEnv?.cycle && ((src) => exprEnv.cycle!(f.path, src))} onChange={(v) => onAnimate(f.path, { expr: v }, `expr${f.path}`)} />
        : null; })}
      {mode === 'expr' && (() => {
        const bad = row.fields.some((f, j) => { const ex = anims[j]; if (!ex || !isExpr(ex)) return false; try { compileExpr(ex.expr, f.kind); return false; } catch (e) { return e instanceof ExprError; } });
        const can = !!exprEnv?.sample && exprEnv.duration > 0 && !bad;
        return (
          <BakePanel disabled={locked || !can} reason={!exprEnv?.sample || !(exprEnv.duration > 0) ? i18n.t('web.expr.bake.noProject') : bad ? i18n.t('web.expr.bake.fixFirst') : undefined}
            onBake={(o) => {
              const sample = exprEnv?.sample; if (!sample || locked) return;
              const out = row.fields.flatMap((f, j) => { const ex = anims[j]; if (!ex || !isExpr(ex)) return []; const r = bakeExpression(f.kind, (t) => sample(f.path, t), o, exprEnv!.duration, tempoMap); return r ? [{ f, r }] : []; });
              if (!out.length) return;
              many((put) => { for (const { f, r } of out) put(f.path, r.anim); }, 'bake');
              const n = Math.max(...out.map((x) => x.r.keys)), raised = out.find((x) => x.r.raised);
              setBaked({ row: row.id, text: raised ? i18n.t('web.expr.bake.raised', { n, pct: i18n.number(raised.r.tolerancePct) }) : i18n.t('web.expr.bake.done', { n }) });
            }} />
        );
      })()}
      {mode === 'bind' && row.fields.map((f, j) => { const b = anims[j]; return b && isBinding(b)
        ? <BindEditor key={f.path} f={f} b={b} name={row.paths.length > 1 ? label(f) : rname} disabled={locked} lanes={lanes} onChange={(v, key) => onAnimate(f.path, v, key)} />
        : null; })}
      {mode && (
        <button type="button" className={btn} disabled={locked} data-testid="keyinsp-remove"
          onClick={() => { many((put) => { for (const p of row.paths) if (widget.animate?.[p]) put(p, null); }); onSel({ keys: [], row: row.id }); }}><Trash className="h-3.5 w-3.5" />{i18n.t('web.anim.remove')}</button>
      )}
    </InspectorSection>
  );
}

function Row({ label, children, reset }: { label: string; children: ReactNode; reset?: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_1.5rem_minmax(0,9.5rem)] reset-left items-center gap-2 text-xs text-muted">
      <span className="min-w-0 break-words leading-tight">{label}</span>
      {children}
      {reset ?? <span aria-hidden className="reset-slot" />}
    </div>
  );
}

/** Biểu thức ban đầu: giá trị hiện tại (số: đúng số đó; màu: mã màu; bật/tắt: true/false), để người dùng sửa tiếp. */
function newExprSource(w: WidgetSpec, f: AnimField): string {
  const v = staticValue(w, f.path);
  return typeof v === 'boolean' ? String(v) : typeof v === 'number' ? String(Math.round(v * 1000) / 1000) : String(v);
}
/** Form "Theo nhạc": nguồn, khoảng nguồn, khoảng giá trị, đường cong (chuyển từ mục Hoạt hình cũ). */
function BindEditor({ f, b, name, disabled, lanes, onChange }: { f: AnimField; b: Binding; name: string; disabled: boolean; lanes: readonly LaneChoice[]; onChange(v: Binding, key?: string): void }) {
  const { i18n } = useI18n();
  const value = (v: number | string, set: (v: number | string) => void, lbl: string) => f.kind === 'color'
    ? <ColorField label={lbl} value={String(v)} disabled={disabled} onChange={set} />
    : <NumberField label={lbl} value={Number(v)} spec={{ min: f.min, max: f.max, step: f.step }} range={f.range} disabled={disabled} onChange={(x) => set(x)} />;
  const setTo = (i: 0 | 1, v: number | string) => onChange({ ...b, to: (i === 0 ? [v, b.to[1]] : [b.to[0], v]) as Binding['to'] }, `to${i}`);
  return (
    <div className="space-y-2" data-testid="keyinsp-bind">
      <Row label={i18n.t('web.anim.source')}>
        <Select wrapClassName="w-full" aria-label={i18n.t('web.anim.source')} value={b.bind} disabled={disabled} data-testid="keyinsp-source" onChange={(e) => onChange(withSource(b, e.target.value as BindSource))}>
          {bindSourcesFor(lanes, b.bind).map((s) => <option key={s} value={s}>{sourceLabel(i18n, s, lanes)}</option>)}
        </Select>
      </Row>
      <div className="grid grid-cols-[minmax(0,1fr)_4.5rem_4.5rem] items-center gap-2 text-xs text-muted">
        <span className="min-w-0 break-words leading-tight">{i18n.t('web.anim.from')}</span>
        <NumberField label={`${name}: ${i18n.t('web.anim.from')} (1)`} value={b.from[0]} spec={{ min: -1e6, max: 1e6, step: 0.1 }} disabled={disabled} onChange={(v) => onChange({ ...b, from: [v, b.from[1] === v ? v + 1 : b.from[1]] }, 'from0')} />
        <NumberField label={`${name}: ${i18n.t('web.anim.from')} (2)`} value={b.from[1]} spec={{ min: -1e6, max: 1e6, step: 0.1 }} disabled={disabled} onChange={(v) => onChange({ ...b, from: [b.from[0], v === b.from[0] ? v + 1 : v] }, 'from1')} />
        <span className="min-w-0 break-words leading-tight">{i18n.t('web.anim.to')}</span>
        <div>{value(b.to[0], (v) => setTo(0, v), `${name}: ${i18n.t('web.anim.to')} (1)`)}</div>
        <div>{value(b.to[1], (v) => setTo(1, v), `${name}: ${i18n.t('web.anim.to')} (2)`)}</div>
      </div>
      <Row label={i18n.t('web.anim.ease')}>
        <Select wrapClassName="w-full" aria-label={i18n.t('web.anim.ease')} value={easeName(b.ease)} disabled={disabled} onChange={(e) => { if (e.target.value !== 'custom') onChange({ ...b, ease: e.target.value }); }}>
          {easeName(b.ease) === 'custom' && <option value="custom">{i18n.t('web.keyinsp.custom')}</option>}
          {EASES.map((x) => <option key={x} value={x}>{x}</option>)}
        </Select>
      </Row>
    </div>
  );
}
