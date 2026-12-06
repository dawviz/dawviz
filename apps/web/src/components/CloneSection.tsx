// Mục "Nhân bản và vệt" của một lớp (D-81 phần B, T-164, lược đồ 0.17.0; chỉ ở Nâng cao): nhân bản cả lớp theo lưới, vòng hoặc hàng, lệch thời gian
// giữa các bản (stagger), và vệt Echo/Ghost trail. Ô số animate được có nút ♪ (Gắn nhạc nhanh) như mục Thiết lập; chỉnh tiếp ở Timeline (nhóm Nhân bản và vệt).
import type { ReactNode } from 'react';
import {
  CLONE_LIMITS, CLONE_MODES, DEFAULT_CLONE, DEFAULT_ECHO, ECHO_LIMITS, MAX_EXTRA_RENDERS, STAGGER_ORDERS, extraRendersOf, particlesInCanvasSpace,
  type Animation, type WidgetClone, type WidgetEcho, type WidgetSpec,
} from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { animFields } from '../lib/animateFields.ts';
import { InspectorSection, ResetButton } from './Inspector.tsx';
import { NumberField } from './NumberField.tsx';
import { OptionField } from './OptionField.tsx';
import { QuickMusicButton } from './QuickMusic.tsx';

const row = 'grid grid-cols-[minmax(0,1fr)_1.5rem_4.5rem] reset-left items-center gap-2 text-xs text-muted';
type CloneNum = 'count' | 'cols' | 'rows' | 'gapX' | 'gapY' | 'radius' | 'startAngle' | 'offsetX' | 'offsetY' | 'rotate' | 'scale' | 'opacityEnd' | 'scaleEnd';
/** Một ô số: khoá, hệ số hiển thị, đơn vị, bước, khoảng kéo thường dùng, giới hạn lưu. */
type Num<K extends string> = [K, number, string, number, [number, number], readonly [number, number]];
const L = CLONE_LIMITS, E = ECHO_LIMITS;
const BY_MODE: Record<WidgetClone['mode'], Num<CloneNum>[]> = {
  GRID: [['cols', 1, '', 1, [1, 8], L.cols], ['rows', 1, '', 1, [1, 8], L.rows], ['gapX', 1, 'pt', 1, [-200, 400], L.gap], ['gapY', 1, 'pt', 1, [-200, 400], L.gap]],
  RADIAL: [['count', 1, '', 1, [2, 24], L.count], ['radius', 1, 'pt', 1, [0, 800], L.radius], ['startAngle', 1, '°', 1, [-180, 180], L.startAngle]],
  LINEAR: [['count', 1, '', 1, [2, 24], L.count], ['offsetX', 1, 'pt', 1, [-400, 400], L.offset], ['offsetY', 1, 'pt', 1, [-400, 400], L.offset], ['rotate', 1, '°', 1, [-90, 90], L.rotate], ['scale', 1, '%', 1, [50, 150], L.scale]],
};
const ENDS: Num<CloneNum>[] = [['opacityEnd', 100, '%', 1, [0, 100], L.opacityEnd], ['scaleEnd', 100, '%', 1, [0, 200], L.scaleEnd]];
const ECHO_NUMS: Num<'count' | 'interval' | 'decay'>[] = [['count', 1, '', 1, [1, 8], E.count], ['interval', 1, 's', 0.01, [0.02, 0.5], E.interval], ['decay', 100, '%', 1, [0, 100], E.decay]];
const INTS = new Set(['count', 'cols', 'rows']);

export function CloneSection({ n, widget, isMatte, disabled, onClone, onEcho, onAnimate }: {
  n: number; widget: WidgetSpec; isMatte?: boolean; disabled?: boolean;
  onClone(v: WidgetClone | null, key?: string): void; onEcho(v: WidgetEcho | null, key?: string): void;
  /** Gắn nhạc nhanh cho một ô (`clone.*`/`echo.*`); thiếu thì không có nút ♪. */
  onAnimate?(path: string, anim: Animation | null): void;
}) {
  const { i18n } = useI18n();
  const c = widget.clone, e = widget.echo, particles = particlesInCanvasSpace(widget), off = disabled || particles || isMatte;
  const fields = new Map(animFields(widget.type).map((f) => [f.path, f] as const));
  const music = (path: string, label: string) => { const f = fields.get(path); return f && onAnimate ? <QuickMusicButton widget={widget} field={f} label={label} disabled={off} onAnimate={onAnimate} /> : null; };
  const numRow = <K extends string>([k, scale, unit, step, range, [lo, hi]]: Num<K>, path: string, value: number, def: number, put: (v: number) => void, labelKey: string): ReactNode => {
    const label = i18n.t(labelKey), int = INTS.has(k);
    return (
      <div key={path} className={row}>
        <span className="flex min-w-0 items-center justify-between gap-1"><span className="min-w-0 break-words leading-tight">{label}</span>{!int && music(path, label)}</span>
        <NumberField label={label} value={Math.round(value * scale * 100) / 100} spec={{ min: lo * scale, max: hi * scale, step, ...(unit ? { units: { [unit]: 1 } } : {}) }} range={range} disabled={off}
          testId={`${path.replace(/\./g, '-')}`} onChange={(v) => put(int ? Math.round(v) : v / scale)} />
        <ResetButton label={label} changed={value !== def} disabled={off} onReset={() => put(def)} />
      </div>
    );
  };
  const putC = (patch: Partial<WidgetClone>, key: string) => c && onClone({ ...c, ...patch }, key);
  const putE = (patch: Partial<WidgetEcho>, key: string) => e && onEcho({ ...e, ...patch }, key);
  const tick = (label: string, checked: boolean, testId: string, set: (v: boolean) => void) => (
    <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={checked} disabled={off} data-testid={testId} onChange={(ev) => set(ev.target.checked)} />{label}</label>
  );
  const over = extraRendersOf(widget) > MAX_EXTRA_RENDERS;
  return (
    <InspectorSection n={n} id="clone" title={i18n.t('web.clone.title')}>
      {particles && <p className="text-xs leading-snug text-muted" role="status" data-testid="clone-particles">{i18n.t('web.clone.particles')}</p>}
      {isMatte && !particles && <p className="text-xs leading-snug text-muted" role="status" data-testid="clone-is-matte">{i18n.t('web.clone.isMatte')}</p>}
      {tick(i18n.t('web.clone.on'), !!c, 'clone-on', (v) => onClone(v ? { ...DEFAULT_CLONE, stagger: { ...DEFAULT_CLONE.stagger } } : null, 'on'))}
      {c && (<>
        <OptionField kind="seg" label={i18n.t('web.clone.mode')} aria={i18n.t('web.clone.mode')} value={c.mode} disabled={off} testId="clone-mode"
          options={CLONE_MODES.map((m) => ({ value: m, label: i18n.t(`web.clone.mode.${m}`) }))} onChange={(m) => putC({ mode: m as WidgetClone['mode'] }, 'mode')} />
        {BY_MODE[c.mode].map((f) => numRow(f, `clone.${f[0]}`, c[f[0]], DEFAULT_CLONE[f[0]], (v) => putC({ [f[0]]: v }, f[0]), `web.clone.${f[0]}`))}
        {c.mode === 'RADIAL' && tick(i18n.t('web.clone.orient'), c.orient, 'clone-orient', (v) => putC({ orient: v }, 'orient'))}
        {numRow(['sec', 1, 's', 0.05, [0, 2], L.sec], 'clone.stagger.sec', c.stagger.sec, DEFAULT_CLONE.stagger.sec, (v) => putC({ stagger: { ...c.stagger, sec: v } }, 'stagger.sec'), 'web.clone.stagger.sec')}
        <OptionField kind="select" label={i18n.t('web.clone.stagger.order')} aria={i18n.t('web.clone.stagger.order')} value={c.stagger.order} disabled={off} testId="clone-stagger-order"
          options={STAGGER_ORDERS.map((o) => ({ value: o, label: i18n.t(`web.clone.stagger.order.${o}`) }))} onChange={(o) => putC({ stagger: { ...c.stagger, order: o as WidgetClone['stagger']['order'] } }, 'stagger.order')}
          reset={<ResetButton label={i18n.t('web.clone.stagger.order')} changed={c.stagger.order !== DEFAULT_CLONE.stagger.order} disabled={off} onReset={() => putC({ stagger: { ...c.stagger, order: DEFAULT_CLONE.stagger.order } }, 'stagger.order')} />} />
        {c.stagger.order === 'RANDOM' && numRow(['count', 1, '', 1, [0, 100], L.seed], 'clone.stagger.seed', c.stagger.seed, DEFAULT_CLONE.stagger.seed, (v) => putC({ stagger: { ...c.stagger, seed: v } }, 'stagger.seed'), 'web.clone.stagger.seed')}
        {ENDS.map((f) => numRow(f, `clone.${f[0]}`, c[f[0]], DEFAULT_CLONE[f[0]], (v) => putC({ [f[0]]: v }, f[0]), `web.clone.${f[0]}`))}
        {tick(i18n.t('web.clone.includeOriginal'), c.includeOriginal, 'clone-include-original', (v) => putC({ includeOriginal: v }, 'includeOriginal'))}
      </>)}
      {tick(i18n.t('web.clone.echoOn'), !!e, 'echo-on', (v) => onEcho(v ? { ...DEFAULT_ECHO } : null, 'on'))}
      {e && (<>
        {ECHO_NUMS.map((f) => numRow(f, `echo.${f[0]}`, e[f[0]], DEFAULT_ECHO[f[0]], (v) => putE({ [f[0]]: v }, f[0]), `web.echo.${f[0]}`))}
        {tick(i18n.t('web.echo.front'), e.front, 'echo-front', (v) => putE({ front: v }, 'front'))}
      </>)}
      {over && <p className="text-xs leading-snug text-muted" role="status" data-testid="clone-limit">{i18n.t('web.clone.limit')}</p>}
    </InspectorSection>
  );
}
