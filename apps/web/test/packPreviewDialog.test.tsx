// T-31: hộp "xem trước khi áp" gói preset: tóm tắt (tên, tác giả, giấy phép, loại, số tài nguyên, cảnh báo trùng băm), ảnh xem trước, Áp dụng / Huỷ.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { PackPreviewDialog, type PackPreviewData } from '../src/components/PackPreviewDialog.tsx';

const base: PackPreviewData = { info: { name: 'Neon dọc', author: 'An', license: 'CC-BY-4.0', description: 'Thử' }, kind: 'scene', assetCount: 3, reused: 0, sameName: 0, missing: 0, previewUrl: 'data:image/png;base64,AAAA', embedded: true };
const mk = (data: Partial<PackPreviewData> = {}) => {
  const onApply = vi.fn(), onCancel = vi.fn();
  render(<I18nProvider><PackPreviewDialog data={{ ...base, ...data }} onApply={onApply} onCancel={onCancel} /></I18nProvider>);
  return { onApply, onCancel };
};
const t = (id: string) => screen.getByTestId(id).textContent;

describe('PackPreviewDialog', () => {
  it('tóm tắt tên, tác giả, giấy phép, loại, số tài nguyên; ảnh kèm trong gói có chú thích riêng', () => {
    mk();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect([t('pack-preview-name'), t('pack-preview-author'), t('pack-preview-license'), t('pack-preview-assets')]).toEqual(['Neon dọc', 'An', 'CC-BY-4.0', '3']);
    expect(t('pack-preview-kind')).toMatch(/cả khung|whole frame/);
    expect(screen.getByTestId('pack-preview-image').getAttribute('src')).toBe(base.previewUrl);
    expect(t('pack-preview-caption')).toMatch(/tác giả|author/);
    expect(screen.queryByTestId('pack-preview-reused')).toBeNull();
  });
  it('ảnh dựng tại chỗ thì chú thích khác; không có ảnh thì không có ô ảnh', () => {
    mk({ embedded: false });
    expect(t('pack-preview-caption')).toMatch(/dựng tại chỗ|drawn here/);
  });
  it('gói scene hiện nơi sẽ áp (T-168); không truyền thì không có dòng đó', () => {
    const { unmount } = render(<I18nProvider><PackPreviewDialog data={base} destination="Precomp 1" onApply={vi.fn()} onCancel={vi.fn()} /></I18nProvider>);
    expect(t('pack-preview-destination')).toBe('Precomp 1');
    unmount();
    mk(); expect(screen.queryByTestId('pack-preview-destination')).toBeNull();
  });
  it('không có ảnh: không hiện <img>', () => { mk({ previewUrl: undefined }); expect(screen.queryByTestId('pack-preview-image')).toBeNull(); });
  it('cảnh báo trùng băm, trùng tên, thiếu ảnh hiện kèm số lượng', () => {
    mk({ reused: 2, sameName: 1, missing: 4 });
    expect(t('pack-preview-reused')).toContain('2'); expect(t('pack-preview-samename')).toContain('1'); expect(t('pack-preview-missing')).toContain('4');
  });
  it('tiêu điểm vào Huỷ; Esc và Huỷ gọi onCancel, Áp dụng gọi onApply; Tab xoay vòng', () => {
    const { onApply, onCancel } = mk();
    const cancel = screen.getByTestId('pack-preview-cancel'), apply = screen.getByTestId('pack-preview-apply');
    expect(cancel).toHaveFocus();
    apply.focus(); fireEvent.keyDown(apply, { key: 'Tab' }); expect(cancel).toHaveFocus();
    fireEvent.keyDown(cancel, { key: 'Tab', shiftKey: true }); expect(apply).toHaveFocus();
    fireEvent.keyDown(screen.getByTestId('pack-preview'), { key: 'Escape' }); fireEvent.click(cancel);
    expect(onCancel).toHaveBeenCalledTimes(2); expect(onApply).not.toHaveBeenCalled();
    fireEvent.click(apply); expect(onApply).toHaveBeenCalledTimes(1);
  });
});
