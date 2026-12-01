// 1.0 (ui-polish): nút "Đặt lại cả widget" trong Thuộc tính widget và mục Bài gập lại ở Nâng cao (SongFold).
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { SongFold, songSummary } from '../src/components/SongFold.tsx';
import { WidgetSettings } from '../src/components/WidgetSettings.tsx';
import { SettingsSearchContext } from '../src/components/SettingsSearch.tsx';
import { createWidget, defaultScene } from '@dawviz/render-core';

const widget = () => createWidget(defaultScene('16:9'), 'TIME_BAR');

describe('Đặt lại cả widget (1.0)', () => {
  it('bấm nút gọi onResetAll đúng một lần', () => {
    const onResetAll = vi.fn();
    render(<I18nProvider><WidgetSettings widget={widget()} advanced={false} onProps={() => {}} onResetAll={onResetAll} atDefaults={false} /></I18nProvider>);
    fireEvent.click(screen.getByTestId('reset-all'));
    expect(onResetAll).toHaveBeenCalledTimes(1);
  });
  it('đã ở mặc định hoặc bị khoá: nút tắt; không có onResetAll: không có nút', () => {
    const { rerender } = render(<I18nProvider><WidgetSettings widget={widget()} advanced={false} onProps={() => {}} onResetAll={() => {}} atDefaults /></I18nProvider>);
    expect(screen.getByTestId('reset-all')).toBeDisabled();
    rerender(<I18nProvider><WidgetSettings widget={widget()} advanced={false} disabled onProps={() => {}} onResetAll={() => {}} atDefaults={false} /></I18nProvider>);
    expect(screen.getByTestId('reset-all')).toBeDisabled();
    rerender(<I18nProvider><WidgetSettings widget={widget()} advanced={false} onProps={() => {}} /></I18nProvider>);
    expect(screen.queryByTestId('reset-all')).toBeNull();
  });
  it('đang tìm thiết lập: ẩn nút', () => {
    render(<I18nProvider><SettingsSearchContext.Provider value={{ query: 'màu', setQuery: () => {} }}><WidgetSettings widget={widget()} advanced onProps={() => {}} onResetAll={() => {}} atDefaults={false} /></SettingsSearchContext.Provider></I18nProvider>);
    expect(screen.queryByTestId('reset-all')).toBeNull();
  });
});

describe('Mục Bài gập ở Nâng cao (1.0)', () => {
  const t = (k: string, v?: Record<string, string | number>) => (k === 'web.song.fold.none' ? 'Chưa có âm thanh' : `lệch ${v?.ms} ms`);
  it('songSummary: tên tệp, kèm độ lệch khi khác 0; không có âm thanh thì chỉ báo chưa có', () => {
    expect(songSummary(t, 'bai.wav', 0)).toBe('bai.wav');
    expect(songSummary(t, 'bai.wav', 120)).toBe('bai.wav · lệch +120 ms');
    expect(songSummary(t, 'bai.wav', -40)).toBe('bai.wav · lệch -40 ms');
    expect(songSummary(t, null, 120)).toBe('Chưa có âm thanh');
  });
  it('mặc định gập, hiện tóm tắt một dòng; bấm tóm tắt thì mở', () => {
    render(<I18nProvider><SongFold audioName="bai.wav" offsetMs={50}><p>nội dung</p></SongFold></I18nProvider>);
    const fold = screen.getByTestId('song-fold') as HTMLDetailsElement;
    expect(fold.open).toBe(false);
    expect(screen.getByTestId('song-fold-summary').textContent).toMatch(/bai\.wav/);
    expect(screen.getByTestId('song-fold-summary').textContent).toMatch(/50/);
    fold.open = true; fireEvent(fold, new Event('toggle'));
    expect(fold.open).toBe(true);
  });
  it('đang tìm thiết lập: mở ra', () => {
    render(<I18nProvider><SettingsSearchContext.Provider value={{ query: 'tempo', setQuery: () => {} }}><SongFold audioName={null} offsetMs={0}><p>nội dung</p></SongFold></SettingsSearchContext.Provider></I18nProvider>);
    expect((screen.getByTestId('song-fold') as HTMLDetailsElement).open).toBe(true);
  });
});
