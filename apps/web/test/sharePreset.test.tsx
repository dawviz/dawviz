// T-24: "Chia sẻ thành preset…" dùng chung cho cột Phong cách video, kiểu nốt, đường cong easing và hạt; hậu tố `kind` giữ data-testid không trùng.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { SharePreset } from '../src/components/SharePreset.tsx';

describe('SharePreset', () => {
  it('mở biểu mẫu, bắt buộc tên và tác giả, rồi gọi onShare với giấy phép đã chọn', async () => {
    const onShare = vi.fn(async () => {});
    render(<I18nProvider><SharePreset kind="particle" defaultName="Hạt A" onShare={onShare} /></I18nProvider>);
    fireEvent.click(screen.getByTestId('preset-share-particle'));
    expect((screen.getByTestId('share-name-particle') as HTMLInputElement).value).toBe('Hạt A');
    fireEvent.submit(screen.getByTestId('preset-share-form-particle'));
    expect(await screen.findByTestId('share-error-particle')).toBeTruthy();
    expect(onShare).not.toHaveBeenCalled();
    fireEvent.change(screen.getByTestId('share-author-particle'), { target: { value: 'Tester' } });
    fireEvent.submit(screen.getByTestId('preset-share-form-particle'));
    await waitFor(() => expect(onShare).toHaveBeenCalledTimes(1));
    expect(onShare).toHaveBeenCalledWith({ name: 'Hạt A', author: 'Tester', license: 'CC-BY-4.0', description: '' });
  });
  it('không có kind thì giữ data-testid gốc của cột Phong cách video', () => {
    render(<I18nProvider><SharePreset defaultName="" onShare={async () => {}} /></I18nProvider>);
    expect(screen.getByTestId('preset-share')).toBeTruthy();
  });
});
