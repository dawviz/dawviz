// Mục "Hiệu ứng" của một widget (T-34a): bộ lọc màu và làm mờ cả lớp, tối góc, loé sáng theo nhịp, phản chiếu (0.15.0). Giá trị tĩnh; muốn đổi theo thời gian hoặc theo nhạc
// thì animate đường dẫn `effects.<tên>` (preset JSON hoặc AI agent).
import { DEFAULT_FLASH, DEFAULT_REFLECT, EFFECT_LIMITS, NEUTRAL_EFFECTS, isNeutralEffects, type EffectNumberKey, type WidgetEffects } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { canvasFilterSupported } from '../lib/canvasFilter.ts';
import { InspectorSection, ResetButton } from './Inspector.tsx';
import { NumberField } from './NumberField.tsx';

const row = 'grid grid-cols-[minmax(0,1fr)_1.5rem_4.5rem] reset-left items-center gap-2 text-xs text-muted';
const L = EFFECT_LIMITS;
/** Các ô số: [khoá, hệ số hiển thị, đơn vị, khoảng kéo thường dùng]. Độ sáng/tương phản/bão hoà hiện theo %, độ mờ theo pt, màu theo độ. */
const FIELDS: readonly [EffectNumberKey, number, string, [number, number]][] = [
  ['blur', 1, 'pt', [0, 30]], ['brightness', 100, '%', [0, 200]], ['contrast', 100, '%', [0, 200]], ['saturate', 100, '%', [0, 200]], ['hue', 1, '°', [-180, 180]], ['vignette', 100, '%', [0, 100]],
];

export function EffectsSection({ n, value, disabled, supported = canvasFilterSupported(), onChange }: { n: number; value: WidgetEffects | undefined; disabled?: boolean; supported?: boolean; onChange(v: WidgetEffects | null, key?: string): void }) {
  const { i18n } = useI18n();
  const cur = value ?? NEUTRAL_EFFECTS;
  const put = (patch: Partial<WidgetEffects>, key: string) => { const next = { ...cur, ...patch }; onChange(isNeutralEffects(next) ? null : next, key); };
  const f = cur.flash, rf = cur.reflect ?? null;
  /** Ba ô của Phản chiếu: [khoá, nhãn, hệ số hiển thị, đơn vị, giới hạn, khoảng kéo]. */
  const RF: readonly ['opacity' | 'length' | 'gap', number, string, readonly [number, number], [number, number]][] = [
    ['opacity', 100, '%', L.reflectOpacity, [0, 100]], ['length', 100, '%', L.reflectLength, [5, 100]], ['gap', 1, 'pt', L.reflectGap, [-50, 200]],
  ];
  return (
    <InspectorSection n={n} id="effects" title={i18n.t('web.effects.title')}>
      {!supported && <p className="text-xs leading-snug text-muted" role="status" data-testid="effects-unsupported">{i18n.t('web.effects.unsupported')}</p>}
      {FIELDS.map(([k, scale, unit, range]) => {
        const label = i18n.t(`web.effects.${k}`), [lo, hi] = L[k];
        return (
          <div key={k} className={row}>
            <span className="min-w-0 break-words leading-tight">{label}</span>
            <NumberField label={label} value={Math.round(cur[k] * scale * 100) / 100} spec={{ min: lo * scale, max: hi * scale, step: k === 'blur' || k === 'hue' ? 0.5 : 1, units: { [unit]: 1 } }} range={range} disabled={disabled} testId={`effects-${k}`} onChange={(v) => put({ [k]: v / scale }, k)} />
            <ResetButton label={label} changed={cur[k] !== NEUTRAL_EFFECTS[k]} disabled={disabled} onReset={() => put({ [k]: NEUTRAL_EFFECTS[k] }, k)} />
          </div>
        );
      })}
      <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={!!f} disabled={disabled} data-testid="effects-flash" onChange={(e) => put({ flash: e.target.checked ? { ...DEFAULT_FLASH } : null }, 'flash')} />{i18n.t('web.effects.flash')}</label>
      {f && (
        <>
          <div className={row}>
            <span className="min-w-0 break-words leading-tight">{i18n.t('web.effects.flashAmount')}</span>
            <NumberField label={i18n.t('web.effects.flashAmount')} value={Math.round(f.amount * 100)} spec={{ min: 0, max: 100, step: 1, units: { '%': 1 } }} range={[0, 100]} disabled={disabled} testId="effects-flash-amount" onChange={(v) => put({ flash: { ...f, amount: v / 100 } }, 'flash.amount')} />
            <ResetButton label={i18n.t('web.effects.flashAmount')} changed={f.amount !== DEFAULT_FLASH.amount} disabled={disabled} onReset={() => put({ flash: { ...f, amount: DEFAULT_FLASH.amount } }, 'flash.amount')} />
          </div>
          <div className={row}>
            <span className="min-w-0 break-words leading-tight">{i18n.t('web.effects.flashEvery')}</span>
            <NumberField label={i18n.t('web.effects.flashEvery')} value={f.every} spec={{ min: L.every[0], max: L.every[1], step: 0.25 }} range={[0.25, 8]} disabled={disabled} testId="effects-flash-every" onChange={(v) => put({ flash: { ...f, every: v } }, 'flash.every')} />
            <ResetButton label={i18n.t('web.effects.flashEvery')} changed={f.every !== DEFAULT_FLASH.every} disabled={disabled} onReset={() => put({ flash: { ...f, every: DEFAULT_FLASH.every } }, 'flash.every')} />
          </div>
          <div className="seg w-full" role="radiogroup" aria-label={i18n.t('web.motion.unit')}>
            {(['BEATS', 'SECONDS'] as const).map((u) => <button key={u} type="button" role="radio" aria-checked={f.unit === u} disabled={disabled} className="seg-btn flex-1" onClick={() => put({ flash: { ...f, unit: u } }, 'flash.unit')} data-testid={`effects-flash-unit-${u}`}>{i18n.t(`web.motion.unit.${u}`)}</button>)}
          </div>
        </>
      )}
      <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={!!rf} disabled={disabled} data-testid="effects-reflect" onChange={(e) => put({ reflect: e.target.checked ? { ...DEFAULT_REFLECT } : null }, 'reflect')} />{i18n.t('web.effects.reflect')}</label>
      {rf && RF.map(([k, scale, unit, [lo, hi], range]) => {
        const label = i18n.t(`web.effects.reflect.${k}`);
        return (
          <div key={k} className={row}>
            <span className="min-w-0 break-words leading-tight">{label}</span>
            <NumberField label={label} value={Math.round(rf[k] * scale * 100) / 100} spec={{ min: lo * scale, max: hi * scale, step: 1, units: { [unit]: 1 } }} range={range} disabled={disabled} testId={`effects-reflect-${k}`} onChange={(v) => put({ reflect: { ...rf, [k]: v / scale } }, `reflect.${k}`)} />
            <ResetButton label={label} changed={rf[k] !== DEFAULT_REFLECT[k]} disabled={disabled} onReset={() => put({ reflect: { ...rf, [k]: DEFAULT_REFLECT[k] } }, `reflect.${k}`)} />
          </div>
        );
      })}
    </InspectorSection>
  );
}
