// Cỡ khung kiểu After Effects (Composition Settings): Cỡ dựng sẵn, Rộng/Cao, Khoá tỉ lệ, Đổi ngang/dọc, tỉ lệ rút gọn.
// Khoá tỉ lệ chỉ là trạng thái giao diện (không vào preset). Mọi thay đổi gọi một lần `onSize(w, h)` → một bước Hoàn tác.
import { useState } from 'react';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { NumberField } from './NumberField.tsx';
import { Select } from './Select.tsx';
import { ResetButton } from './Inspector.tsx';
import { FRAME_MAX, FRAME_MIN, FRAME_PRESETS, frameRatioLabel, lockedFrameSize, matchFramePreset, swapFrameSize } from '../lib/frameSize.ts';

const ROW = 'grid grid-cols-[minmax(0,1fr)_1.5rem_4.5rem] reset-left items-center gap-2 text-xs text-muted';

export function FrameSizeFields({ width, height, onSize }: { width: number; height: number; onSize(w: number, h: number): void }) {
  const { i18n } = useI18n();
  const [lock, setLock] = useState(true);
  const spec = { min: FRAME_MIN, max: FRAME_MAX, step: 1 };
  const preset = matchFramePreset(width, height);
  const setW = (v: number) => (lock ? onSize(...lockedFrameSize(width, height, 'w', v)) : onSize(v, height));
  const setH = (v: number) => (lock ? onSize(...lockedFrameSize(width, height, 'h', v)) : onSize(width, v));
  // ↺ về cỡ chuẩn của tỉ lệ đang dùng (vd. 16:9 → 1920 × 1080); tỉ lệ lạ thì 1920 × 1080.
  const ref = FRAME_PRESETS.find((p) => p.width * height === p.height * width) ?? { width: 1920, height: 1080 };
  return (
    <>
      <div className="flex items-center gap-2 text-xs text-muted">
        <span className="min-w-0 shrink-0">{i18n.t('web.editor.framePreset')}</span>
        <Select wrapClassName="min-w-0 flex-1" className="truncate" value={preset} aria-label={i18n.t('web.editor.framePreset')} data-testid="frame-preset"
          onChange={(e) => { const p = FRAME_PRESETS.find((q) => q.id === e.target.value); if (p) onSize(p.width, p.height); }}>
          {preset === 'custom' && <option value="custom">{i18n.t('web.editor.frameCustom')}</option>}
          {FRAME_PRESETS.map((p) => <option key={p.id} value={p.id}>{`${p.width} × ${p.height} · ${i18n.t(p.label)}`}</option>)}
        </Select>
      </div>
      <div className={ROW}>
        <span className="min-w-0 break-words leading-tight">{i18n.t('web.editor.frameW')}</span>
        <div className="min-w-0"><NumberField label={i18n.t('web.editor.frameW')} value={width} spec={spec} onChange={setW} testId="frame-width" /></div>
        <ResetButton label={i18n.t('web.editor.frameW')} changed={width !== ref.width} onReset={() => setW(ref.width)} />
      </div>
      <div className={ROW}>
        <span className="min-w-0 break-words leading-tight">{i18n.t('web.editor.frameH')}</span>
        <div className="min-w-0"><NumberField label={i18n.t('web.editor.frameH')} value={height} spec={spec} onChange={setH} testId="frame-height" /></div>
        <ResetButton label={i18n.t('web.editor.frameH')} changed={height !== ref.height} onReset={() => setH(ref.height)} />
      </div>
      <div className="flex items-center gap-2 text-xs text-muted">
        <label className="flex min-w-0 flex-1 items-center gap-2">
          <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} data-testid="frame-lock" />{i18n.t('web.editor.frameLock')}
        </label>
        <span className="shrink-0 tabular-nums text-fg" data-testid="frame-ratio" title={i18n.t('web.editor.frameRatio')}>{frameRatioLabel(width, height)}</span>
        <button type="button" className="tog shrink-0" title={i18n.t('web.editor.frameSwap')} aria-label={i18n.t('web.editor.frameSwap')} data-testid="frame-swap" onClick={() => onSize(...swapFrameSize(width, height))}>⇄</button>
      </div>
    </>
  );
}
