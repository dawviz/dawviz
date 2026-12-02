// Mục "Camera" của bảng Thuộc tính khi không chọn widget (T-34c): phóng, dời, xoay cả khung; trôi từ đầu đến cuối (Ken Burns); rung theo nhịp.
// Thẻ Chỉnh sửa vẽ khung KHÔNG có camera (để khung chọn và tay nắm khớp với widget); Xem trước và video xuất có camera.
import { CAMERA_LIMITS, DEFAULT_CAMERA, DEFAULT_CAMERA_DRIFT, DEFAULT_CAMERA_SHAKE, isNeutralCamera, type CameraPose, type CameraSpec } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { InspectorSection, ResetButton } from './Inspector.tsx';
import { NumberField } from './NumberField.tsx';

const PCT = { min: 0, max: 0, step: 1, units: { '%': 1 } } as const;
const row = 'grid grid-cols-[minmax(0,1fr)_1.5rem_4.5rem] reset-left items-center gap-2 text-xs text-muted';
const L = CAMERA_LIMITS;

export function CameraSection({ n, cam, onChange }: { n: number; cam: CameraSpec | undefined; onChange(c: CameraSpec | null, key?: string): void }) {
  const { i18n } = useI18n();
  const c = cam ?? DEFAULT_CAMERA;
  const set = (patch: Partial<CameraSpec>, key: string) => { const next = { ...c, ...patch }; onChange(isNeutralCamera(next) ? null : next, key); };
  const pose = (label: string, k: keyof CameraPose, p: CameraPose, put: (v: number) => void, key: string, spec: { min: number; max: number; step: number; units?: Record<string, number> }, scale: number, base: number, range: [number, number], testId: string) => (
    <div className={row}>
      <span className="min-w-0 break-words leading-tight">{label}</span>
      <NumberField label={label} value={Math.round(p[k] * scale * 100) / 100} spec={spec} range={range} testId={testId} onChange={(v) => put(v / scale)} />
      <ResetButton label={label} changed={p[k] !== base} onReset={() => put(base)} />
    </div>
  );
  const poseSpec = { zoom: { min: L.zoom[0] * 100, max: L.zoom[1] * 100, step: 1, units: { '%': 1 } }, x: { min: -100, max: 100, step: 1, units: { '%': 1 } }, rotation: { min: L.rotation[0], max: L.rotation[1], step: 0.5, units: { '°': 1 } } };
  const fields = (p: CameraPose, put: (q: Partial<CameraPose>, key: string) => void, pre: string) => (
    <>
      {pose(i18n.t('web.camera.zoom'), 'zoom', p, (v) => put({ zoom: v }, 'zoom'), pre + 'zoom', poseSpec.zoom, 100, 1, [100, 200], `camera-${pre}zoom`)}
      {pose(i18n.t('web.camera.x'), 'x', p, (v) => put({ x: v }, 'x'), pre + 'x', poseSpec.x, 100, 0, [-50, 50], `camera-${pre}x`)}
      {pose(i18n.t('web.camera.y'), 'y', p, (v) => put({ y: v }, 'y'), pre + 'y', poseSpec.x, 100, 0, [-50, 50], `camera-${pre}y`)}
      {pose(i18n.t('web.camera.rotation'), 'rotation', p, (v) => put({ rotation: v }, 'rotation'), pre + 'rot', poseSpec.rotation, 1, 0, [-45, 45], `camera-${pre}rotation`)}
    </>
  );
  const d = c.drift, s = c.shake;
  return (
    <InspectorSection n={n} id="camera" title={i18n.t('web.camera.title')}>
      <p className="text-xs leading-snug text-muted" data-testid="camera-note">{i18n.t('web.camera.note')}</p>
      {fields(c, (q, key) => set(q, key), '')}
      <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={!!d} data-testid="camera-drift" onChange={(e) => set({ drift: e.target.checked ? { ...DEFAULT_CAMERA_DRIFT, to: { ...DEFAULT_CAMERA_DRIFT.to } } : null }, 'drift')} />{i18n.t('web.camera.drift')}</label>
      {d && (
        <>
          <p className="text-xs leading-snug text-muted">{i18n.t('web.camera.driftTo')}</p>
          {fields(d.to, (q, key) => set({ drift: { ...d, to: { ...d.to, ...q } } }, 'drift.' + key), 'to-')}
          <div className={row}>
            <span className="min-w-0 break-words leading-tight">{i18n.t('web.camera.driftSec')}</span>
            <NumberField label={i18n.t('web.camera.driftSec')} value={d.sec} spec={{ min: L.sec[0], max: L.sec[1], step: 1, units: { s: 1 } }} range={[0, 60]} testId="camera-drift-sec" onChange={(v) => set({ drift: { ...d, sec: v } }, 'drift.sec')} />
            <ResetButton label={i18n.t('web.camera.driftSec')} changed={d.sec !== DEFAULT_CAMERA_DRIFT.sec} onReset={() => set({ drift: { ...d, sec: DEFAULT_CAMERA_DRIFT.sec } }, 'drift.sec')} />
          </div>
        </>
      )}
      <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={!!s} data-testid="camera-shake" onChange={(e) => set({ shake: e.target.checked ? { ...DEFAULT_CAMERA_SHAKE } : null }, 'shake')} />{i18n.t('web.camera.shake')}</label>
      {s && (
        <>
          <div className={row}>
            <span className="min-w-0 break-words leading-tight">{i18n.t('web.camera.shakeAmount')}</span>
            <NumberField label={i18n.t('web.camera.shakeAmount')} value={Math.round(s.amount * 100)} spec={{ ...PCT, min: 0, max: 100 }} range={[0, 100]} testId="camera-shake-amount" onChange={(v) => set({ shake: { ...s, amount: v / 100 } }, 'shake.amount')} />
            <ResetButton label={i18n.t('web.camera.shakeAmount')} changed={s.amount !== DEFAULT_CAMERA_SHAKE.amount} onReset={() => set({ shake: { ...s, amount: DEFAULT_CAMERA_SHAKE.amount } }, 'shake.amount')} />
          </div>
          <div className={row}>
            <span className="min-w-0 break-words leading-tight">{i18n.t('web.camera.shakeEvery')}</span>
            <NumberField label={i18n.t('web.camera.shakeEvery')} value={s.every} spec={{ min: L.every[0], max: L.every[1], step: 0.25 }} range={[0.25, 8]} testId="camera-shake-every" onChange={(v) => set({ shake: { ...s, every: v } }, 'shake.every')} />
            <ResetButton label={i18n.t('web.camera.shakeEvery')} changed={s.every !== DEFAULT_CAMERA_SHAKE.every} onReset={() => set({ shake: { ...s, every: DEFAULT_CAMERA_SHAKE.every } }, 'shake.every')} />
          </div>
          <div className="seg w-full" role="radiogroup" aria-label={i18n.t('web.motion.unit')}>
            {(['BEATS', 'SECONDS'] as const).map((u) => <button key={u} type="button" role="radio" aria-checked={s.unit === u} className="seg-btn flex-1" onClick={() => set({ shake: { ...s, unit: u } }, 'shake.unit')} data-testid={`camera-shake-unit-${u}`}>{i18n.t(`web.motion.unit.${u}`)}</button>)}
          </div>
        </>
      )}
    </InspectorSection>
  );
}
