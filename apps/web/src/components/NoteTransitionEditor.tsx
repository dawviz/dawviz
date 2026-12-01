// "Tự dựng chuyển động nốt" (T-18): bốn hàng pha (đang tới, chạm, đang kêu, vừa tắt), mỗi pha có độ dài, easing và sáu kênh số; xem trước một nốt lặp
// vẽ bằng đúng hàm của Render Core (lib/noteTransitionEdit.ts). Dữ liệu là JSON nhỏ trong thuộc tính `transitionCustom` của Piano Roll (không có biểu thức).
import { useEffect, useRef, type ReactNode } from 'react';
import { CUSTOM_CHANNELS, CUSTOM_LIMITS, CUSTOM_PHASES, DEFAULT_CUSTOM_TRANSITION, EASING_NAMES, type CustomChannel, type CustomNoteTransition, type CustomPhaseName } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { NumberField } from './NumberField.tsx';
import { EaseGraph } from './EaseGraph.tsx';
import { DEFAULT_BEZIER, bezierOf, clampBezier, type Bezier } from '../lib/easeCurve.ts';
import { Select } from './Select.tsx';
import { previewFrame, setPhaseEase, setPhaseNumber } from '../lib/noteTransitionEdit.ts';

const STEP: Record<CustomChannel | 'ms', number> = { ms: 10, scaleX: 0.05, scaleY: 0.05, dx: 0.1, dy: 0.1, opacity: 0.05, rotate: 5, ripple: 0.05, glow: 0.05 };
const OWN_CURVE = '__curve';

/** Khung xem trước: một nốt lặp, vẽ trên canvas nhỏ. Không có canvas (môi trường thử) thì chỉ bỏ qua việc vẽ. */
function Preview({ value }: { value: CustomNoteTransition }) {
  const ref = useRef<HTMLCanvasElement>(null), latest = useRef(value);
  latest.current = value;
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext?.('2d');
    if (!cv || !g) return;
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0; const t0 = performance.now();
    const draw = (time: number) => {
      const W = cv.width, H = cv.height, f = previewFrame(latest.current, time);
      g.clearRect(0, 0, W, H);
      g.fillStyle = getComputedStyle(cv).color;
      g.globalAlpha = Math.max(0, Math.min(1, f.opacity));
      g.save(); g.shadowColor = g.fillStyle as string; g.shadowBlur = f.glow * 18;
      g.translate((f.x + f.w / 2) * W, (f.y + f.h / 2) * H); g.rotate((f.rotation * Math.PI) / 180);
      g.beginPath(); g.roundRect(-f.w * W / 2, -f.h * H / 2, f.w * W, f.h * H, Math.min(f.radius * H, f.w * W / 2, f.h * H / 2)); g.fill(); g.restore();
      g.strokeStyle = g.fillStyle; g.lineWidth = 1.5;
      for (const q of f.rings) { g.globalAlpha = Math.max(0, Math.min(1, q.alpha)); g.beginPath(); g.arc(q.x * W, q.y * H, q.r * H, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = 1;
    };
    const tick = () => { draw((performance.now() - t0) / 1000); raf = requestAnimationFrame(tick); };
    if (still) draw(0.4); else raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} width={240} height={64} className="h-16 w-full rounded border border-line bg-raised text-accent" aria-hidden="true" data-testid="nt-preview" />;
}

export function NoteTransitionEditor({ value, onChange, disabled, share }: { value: CustomNoteTransition | undefined; onChange(v: CustomNoteTransition): void; disabled?: boolean; share?: ReactNode }) {
  const { i18n } = useI18n();
  const c = value ?? (DEFAULT_CUSTOM_TRANSITION as CustomNoteTransition), T = (k: string) => i18n.t(`web.nt.${k}`);
  const num = (phase: CustomPhaseName, key: CustomChannel | 'ms') => (
    <NumberField key={key} label={T(key)} value={c[phase][key]} disabled={disabled} testId={`nt-${phase}-${key}`}
      spec={{ min: CUSTOM_LIMITS[key][0], max: CUSTOM_LIMITS[key][1], step: STEP[key] }} onChange={(v) => onChange(setPhaseNumber(c, phase, key, v))} />
  );
  return (
    <div className="mt-2 space-y-2 rounded border border-line p-2" role="group" aria-label={T('title')} data-testid="nt-editor">
      <p className="text-xs font-medium text-fg">{T('title')}</p>
      <Preview value={c} />
      {CUSTOM_PHASES.map((phase) => {
        const ease = c[phase].ease, easeVal = typeof ease === 'string' ? ease : OWN_CURVE;
        return (
          <fieldset key={phase} className="space-y-1 border-t border-line pt-1" disabled={disabled}>
            <legend className="text-xs font-medium text-fg">{T(`phase.${phase}`)}</legend>
            {phase !== 'sustain' && (
              <div className="grid grid-cols-2 items-center gap-x-2 gap-y-1">
                {num(phase, 'ms')}
                <Select value={easeVal} aria-label={T('ease')} onChange={(e) => onChange(setPhaseEase(c, phase, e.target.value === OWN_CURVE ? { cubicBezier: bezierOf(ease) ?? DEFAULT_BEZIER } : e.target.value))} className="py-1 pl-2" wrapClassName="min-w-0" data-testid={`nt-${phase}-ease`}>
                  {EASING_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
                  <option value={OWN_CURVE}>{T('easeCurve')}</option>
                </Select>
              </div>
            )}
            {phase !== 'sustain' && easeVal === OWN_CURVE && (() => {
              const bez = bezierOf(ease) ?? DEFAULT_BEZIER, set = (b: readonly number[]) => onChange(setPhaseEase(c, phase, { cubicBezier: clampBezier(b) }));
              return (
                <div className="space-y-1" data-testid={`nt-${phase}-curve`}>
                  <EaseGraph ease={ease} disabled={disabled} onBegin={() => {}} onEnd={() => {}} onChange={set} />
                  <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={i18n.t('web.keyinsp.bezier')}>
                    {(['x1', 'y1', 'x2', 'y2'] as const).map((name, j) => (
                      <label key={name} className="space-y-0.5 text-[11px] text-muted">
                        <span className="block text-center">{name}</span>
                        <NumberField label={`${i18n.t('web.keyinsp.bezier')} ${name}`} value={bez[j]} spec={{ min: j % 2 ? -1 : 0, max: j % 2 ? 2 : 1, step: 0.01 }} range={j % 2 ? [-0.5, 1.5] : [0, 1]}
                          disabled={disabled} testId={`nt-${phase}-bz${j}`} onChange={(v) => { const b = [...bez] as Bezier; b[j] = v; set(b); }} />
                      </label>
                    ))}
                  </div>
                </div>
              );
            })()}
            <div className="grid grid-cols-2 gap-x-2 gap-y-1">{CUSTOM_CHANNELS.filter((k) => phase !== 'sustain' || k !== 'ripple').map((k) => num(phase, k))}</div>
          </fieldset>
        );
      })}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-ghost border border-control" disabled={disabled} onClick={() => onChange(DEFAULT_CUSTOM_TRANSITION as CustomNoteTransition)} data-testid="nt-reset">{T('reset')}</button>
      </div>
      {share}
    </div>
  );
}
