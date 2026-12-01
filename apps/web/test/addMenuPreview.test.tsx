// T-31: menu "Thêm" có ảnh xem trước cho từng loại widget; tên hiện ngay, ảnh dựng lười sau khi mở và nhớ theo loại.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const built: string[] = [];
vi.mock('../src/lib/widgetPreviews.ts', async () => {
  const { queueWidgetPreviews } = await vi.importActual<typeof import('../src/lib/widgetPreviews.ts')>('../src/lib/widgetPreviews.ts');
  const cache = new Map<string, string>();
  return {
    cachedWidgetPreview: (t: string) => cache.get(t),
    queueWidgetPreviews: (types: string[], onEach: (t: string, u: string) => void) => queueWidgetPreviews(types.filter((t) => !cache.has(t)) as never, onEach as never, { build: ((t: string) => { built.push(t); cache.set(t, `data:image/png;base64,${t}`); return cache.get(t); }) as never }),
  };
});
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { AddMenu } from '../src/components/Editor.tsx';

describe('AddMenu: ảnh xem trước', () => {
  it('mở menu thấy tên ngay, ảnh về dần cho từng loại, đóng rồi mở lại không dựng lại', async () => {
    const onAdd = vi.fn();
    render(<I18nProvider><AddMenu onAdd={onAdd} onText={() => {}} onPsd={() => {}} /></I18nProvider>);
    fireEvent.click(screen.getByTestId('layers-add'));
    expect(screen.getByTestId('add-PIANO_ROLL')).toBeTruthy();
    expect(screen.queryByTestId('add-preview-PIANO_ROLL')).toBeNull(); // chưa tới lượt dựng: menu không bị chặn
    await waitFor(() => expect(screen.getByTestId('add-preview-PIANO_ROLL').getAttribute('src')).toContain('PIANO_ROLL'));
    await waitFor(() => expect(screen.getByTestId('add-preview-SHAPE')).toBeTruthy());
    // Bản nhạc và Ảnh trước kia để trống: nay có ô ảnh như mọi loại khác (T-31).
    await waitFor(() => expect(screen.getByTestId('add-preview-NOTATION')).toBeTruthy());
    await waitFor(() => expect(screen.getByTestId('add-preview-IMAGE')).toBeTruthy());
    const n = built.length;
    expect(new Set(built).size).toBe(n);
    fireEvent.click(screen.getByTestId('add-PIANO_ROLL'));
    expect(onAdd).toHaveBeenCalledWith('PIANO_ROLL');
    fireEvent.click(screen.getByTestId('layers-add'));
    expect(screen.getByTestId('add-preview-PIANO_ROLL')).toBeTruthy(); // có ngay từ bộ đệm
    await new Promise((r) => setTimeout(r, 20));
    expect(built.length).toBe(n);
  });
});
