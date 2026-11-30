// Thẻ vàng báo thiết bị chưa được hỗ trợ (điện thoại, máy tính bảng). Nổi ở đầu màn hình, đóng được; đóng rồi thì không hiện lại trong phiên làm việc này.
// Kiểu cảnh báo như Notices: viền warning/60, nền warning/10 trên nền đặc (thẻ nổi phải đục), luôn kèm biểu tượng (DESIGN.md "Danger-Is-Not-Accent").
import { useState } from 'react';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { isUnsupportedDevice, readDeviceSignals } from '../lib/device.ts';
import { Close } from './Icons.tsx';
import { StatusIcon } from './StatusIcon.tsx';

const KEY = 'dawviz.deviceNotice.dismissed';
const dismissed = (): boolean => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };

export function DeviceNotice({ show }: { show?: boolean }) {
  const { i18n } = useI18n();
  const [open, setOpen] = useState(() => (show ?? isUnsupportedDevice(readDeviceSignals())) && !dismissed());
  if (!open) return null;
  const close = () => { try { sessionStorage.setItem(KEY, '1'); } catch { /* chặn lưu: chỉ ẩn lúc này */ } setOpen(false); };
  return (
    <div className="pointer-events-none fixed inset-x-3 top-3 z-[60] mx-auto max-w-md" data-testid="device-notice">
      <div role="alert" className="pointer-events-auto rounded border border-warning/60 bg-surface text-sm text-fg">
        <div className="flex items-start gap-2 rounded bg-warning/10 px-3 py-2.5">
          <StatusIcon kind="warning" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-semibold">{i18n.t('web.device.title')}</p>
            <p className="text-[13px] leading-snug text-muted">{i18n.t('web.device.body')}</p>
          </div>
          <button type="button" className="btn-ghost h-6 w-6 shrink-0 justify-center px-0" aria-label={i18n.t('web.device.dismiss')} title={i18n.t('web.device.dismiss')} onClick={close} data-testid="device-notice-close">
            <Close className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
