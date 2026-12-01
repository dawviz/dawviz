// Gập chi tiết mục "Bài" ở chế độ Nâng cao (1.0): mặc định gập, dòng tóm tắt hiện tên tệp âm thanh và độ lệch. Mẫu `details` + `.disclosure` như tempo-fold.
// Đang tìm thiết lập thì mở ra để chữ khớp thấy được; người dùng đóng/mở bằng tay thì giữ lựa chọn đó.
import { useState, type ReactNode } from 'react';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { useSettingsSearch } from './SettingsSearch.tsx';
import { queryTerms } from '../lib/settingsSearch.ts';

/** Dòng tóm tắt: tên tệp âm thanh (hoặc "Chưa có âm thanh") và độ lệch khi khác 0. Hàm thuần để test. */
export function songSummary(t: (k: string, v?: Record<string, string | number>) => string, audioName: string | null, offsetMs: number): string {
  const name = audioName ?? t('web.song.fold.none');
  return offsetMs !== 0 && audioName ? `${name} · ${t('web.song.fold.offset', { ms: (offsetMs > 0 ? '+' : '') + offsetMs })}` : name;
}

export function SongFold({ audioName, offsetMs, children }: { audioName: string | null; offsetMs: number; children: ReactNode }) {
  const { i18n } = useI18n();
  const [open, setOpen] = useState(false);
  const { query } = useSettingsSearch();
  const searching = queryTerms(query).length > 0;
  return (
    <details open={open || searching} onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)} data-testid="song-fold">
      <summary className="disclosure text-xs" title={i18n.t('web.song.fold.title')} data-testid="song-fold-summary">
        <span className="min-w-0 truncate">{songSummary(i18n.t.bind(i18n), audioName, offsetMs)}</span>
      </summary>
      <div className="space-y-2.5 pt-2">{children}</div>
    </details>
  );
}
