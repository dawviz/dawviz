// Hộp "xem trước khi áp" gói preset (T-31): mở gói bằng ô dấu cộng thì chưa đổi gì trong dự án; hộp tóm tắt gói (tên, tác giả, giấy phép, loại,
// số tài nguyên, cảnh báo trùng băm) kèm ảnh xem trước rồi hỏi Áp dụng hoặc Huỷ. Huỷ không đổi scene, không thêm bước hoàn tác, không thêm tài nguyên.
// Dùng khung của ConfirmDialog (nền phủ, tiêu điểm vào Huỷ, Esc = Huỷ, Tab xoay vòng) nhưng role="dialog" vì có nội dung để đọc.
import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/I18nProvider.tsx';
import type { PresetInfo, PresetKind } from '../lib/presetPack.ts';

export interface PackPreviewData {
  info: PresetInfo; kind: PresetKind;
  /** Số tệp tài nguyên trong gói. */
  assetCount: number;
  /** Số tệp trùng băm với tệp đã có trong phiên (sẽ dùng lại), số tệp cùng tên nhưng khác nội dung, số ảnh scene cần mà gói không mang theo. */
  reused: number; sameName: number; missing: number;
  /** Data URL ảnh xem trước; undefined = không có và cũng không dựng được. `embedded`: ảnh do tác giả kèm trong gói (true) hay dựng tại chỗ bằng Render Core (false). */
  previewUrl?: string; embedded: boolean;
}

export function PackPreviewDialog({ data, onApply, onCancel, destination }: { data: PackPreviewData; onApply(): void; onCancel(): void; /** Gói scene: nơi sẽ áp (tên cảnh đang chọn hoặc "Cả bài (n cảnh)", T-168). */ destination?: string }) {
  const { i18n } = useI18n();
  const box = useRef<HTMLDivElement>(null), cancel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    cancel.current?.focus();
    return () => { back?.focus?.(); };
  }, []);
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onCancel(); return; }
    if (e.key !== 'Tab') return;
    const f = [...(box.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? [])]; if (!f.length) return;
    const first = f[0], last = f[f.length - 1], at = document.activeElement;
    if (e.shiftKey && at === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  };
  const { info } = data, row = 'grid grid-cols-[7rem_1fr] gap-2 text-xs', warn = 'text-xs text-warning';
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-page/60 p-4" data-testid="pack-preview" onKeyDown={keys}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="pack-preview-title" className="max-h-full w-full max-w-md space-y-3 overflow-y-auto border border-line-strong bg-page p-5 text-fg">
        <h2 id="pack-preview-title" className="text-sm font-bold">{i18n.t('web.pack.title')}</h2>
        {data.previewUrl && (
          <figure className="space-y-1 bg-tray p-2">
            <img src={data.previewUrl} decoding="async" alt={i18n.t('web.pack.previewAlt', { name: info.name })} className="mx-auto block max-h-48 w-auto max-w-full border border-line-strong" data-testid="pack-preview-image" />
            <figcaption className="text-center text-xs text-muted" data-testid="pack-preview-caption">{i18n.t(data.embedded ? 'web.pack.previewEmbedded' : 'web.pack.previewBuilt')}</figcaption>
          </figure>
        )}
        <dl className="space-y-1" data-testid="pack-preview-summary">
          <div className={row}><dt className="text-muted">{i18n.t('web.share.name')}</dt><dd className="min-w-0 break-words font-medium" data-testid="pack-preview-name">{info.name}</dd></div>
          <div className={row}><dt className="text-muted">{i18n.t('web.share.author')}</dt><dd className="min-w-0 break-words" data-testid="pack-preview-author">{info.author || '—'}</dd></div>
          <div className={row}><dt className="text-muted">{i18n.t('web.share.license')}</dt><dd data-testid="pack-preview-license">{info.license}</dd></div>
          <div className={row}><dt className="text-muted">{i18n.t('web.pack.kind')}</dt><dd data-testid="pack-preview-kind">{i18n.t(`web.pack.kind.${data.kind}`)}</dd></div>
          {destination && <div className={row}><dt className="text-muted">{i18n.t('web.target.label')}</dt><dd className="min-w-0 break-words font-medium" data-testid="pack-preview-destination">{destination}</dd></div>}
          <div className={row}><dt className="text-muted">{i18n.t('web.pack.assets')}</dt><dd data-testid="pack-preview-assets">{data.assetCount}</dd></div>
          {info.description && <div className={row}><dt className="text-muted">{i18n.t('web.share.description')}</dt><dd className="min-w-0 break-words">{info.description}</dd></div>}
        </dl>
        <div className="space-y-1" data-testid="pack-preview-warnings">
          {data.reused > 0 && <p role="note" className={warn} data-testid="pack-preview-reused">{i18n.t('web.pack.reused', { count: data.reused })}</p>}
          {data.sameName > 0 && <p role="note" className={warn} data-testid="pack-preview-samename">{i18n.t('web.pack.sameName', { count: data.sameName })}</p>}
          {data.missing > 0 && <p role="note" className={warn} data-testid="pack-preview-missing">{i18n.t('web.pack.missing', { count: data.missing })}</p>}
          <p className="text-xs text-muted">{i18n.t('web.pack.unreviewed')}</p>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button ref={cancel} type="button" className="btn" onClick={onCancel} data-testid="pack-preview-cancel">{i18n.t('web.pack.cancel')}</button>
          <button type="button" className="btn btn-primary" onClick={onApply} data-testid="pack-preview-apply">{i18n.t('web.pack.apply')}</button>
        </div>
      </div>
    </div>
  );
}
