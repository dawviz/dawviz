// Phổ tần hình Đường vẽ (T-53, 1.1): chọn một lớp Hình vẽ bằng Bút/Cọ để lấy đường nền. Đường được chép vào Phổ tần (không liên kết)
// và khung Phổ tần đặt trùng khung lớp đó; chọn là áp ngay, một bước hoàn tác (lệnh `spectrumPathFromShape`).
import type { WidgetSpec } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { spectrumPathOf } from '../lib/penPath.ts';
import { useWidgetNames } from './Editor.tsx';
import { Select } from './Select.tsx';

export function SpectrumPathPicker({ widgets, disabled, onPick }: { widgets: readonly WidgetSpec[]; disabled?: boolean; onPick(shapeId: string): void }) {
  const { i18n } = useI18n();
  const name = useWidgetNames(widgets);
  const shapes = widgets.filter((w) => spectrumPathOf(w));
  const label = i18n.t('web.ws.spPathFrom');
  return (
    <div className="mt-2 space-y-1.5" data-testid="ws-sp-path">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,9.5rem)] items-center gap-2 text-xs text-muted">
        <span className="min-w-0 break-words leading-tight">{label}</span>
        <Select value="" disabled={disabled || !shapes.length} aria-label={label} onChange={(e) => { if (e.target.value) onPick(e.target.value); }} className="py-1 pl-2" wrapClassName="min-w-0" data-testid="ws-sp-path-from">
          <option value="">{i18n.t('web.ws.spPathPick')}</option>
          {shapes.map((w) => <option key={w.id} value={w.id}>{name(w.id)}</option>)}
        </Select>
      </div>
      {!shapes.length && <p className="text-xs leading-snug text-muted" data-testid="ws-sp-path-none">{i18n.t('web.ws.spPathNone')}</p>}
    </div>
  );
}
