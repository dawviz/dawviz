// Thanh công cụ thu gọn (CompactGroup) và thẻ báo thiết bị chưa hỗ trợ (DeviceNotice).
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { CompactGroup } from '../src/components/CompactGroup.tsx';
import { DeviceNotice } from '../src/components/DeviceNotice.tsx';

const group = (compact: boolean) => render(
  <I18nProvider><CompactGroup compact={compact} label="Tỉ lệ" summary="16:9" testId="g"><button role="radio" aria-checked="false" data-testid="opt">1:1</button></CompactGroup></I18nProvider>);

describe('CompactGroup', () => {
  it('không gọn: trả nguyên nhóm, không có nút tóm tắt', () => {
    group(false);
    expect(screen.getByTestId('opt')).toBeTruthy(); expect(screen.queryByTestId('g-trigger')).toBeNull();
  });
  it('gọn: chỉ có nút tóm tắt; bấm hoặc focus bung bảng, chọn một mục thì đóng, Esc đóng', () => {
    group(true);
    expect(screen.queryByTestId('opt')).toBeNull();
    const t = screen.getByTestId('g-trigger');
    expect(t).toHaveTextContent('16:9'); expect(t).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(t);
    expect(screen.getByTestId('opt')).toBeTruthy(); expect(t).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByTestId('opt'));
    expect(screen.queryByTestId('opt')).toBeNull();
    fireEvent.focus(t);
    expect(screen.getByTestId('opt')).toBeTruthy();
    fireEvent.keyDown(screen.getByTestId('g'), { key: 'Escape' });
    expect(screen.queryByTestId('opt')).toBeNull();
  });
});

describe('CompactGroup: chuột đang rê', () => {
  it('rê chuột bung bảng rồi bấm nút tóm tắt thì bảng giữ nguyên (không đóng ngay); rời chuột thì đóng', async () => {
    group(true);
    const t = screen.getByTestId('g-trigger');
    fireEvent.mouseEnter(screen.getByTestId('g'));
    expect(screen.getByTestId('opt')).toBeTruthy();
    fireEvent.click(t);
    expect(screen.getByTestId('opt')).toBeTruthy();
    fireEvent.mouseLeave(screen.getByTestId('g'));
    await new Promise((r) => setTimeout(r, 260));
    expect(screen.queryByTestId('opt')).toBeNull();
  });
});

describe('DeviceNotice', () => {
  beforeEach(() => sessionStorage.clear());
  it('show=true: hiện thẻ cảnh báo có nút đóng; đóng rồi không hiện lại trong phiên', () => {
    const { unmount } = render(<I18nProvider><DeviceNotice show /></I18nProvider>);
    expect(screen.getByRole('alert')).toHaveTextContent(/chưa được hỗ trợ|not supported/i);
    fireEvent.click(screen.getByTestId('device-notice-close'));
    expect(screen.queryByTestId('device-notice')).toBeNull();
    unmount();
    render(<I18nProvider><DeviceNotice show /></I18nProvider>);
    expect(screen.queryByTestId('device-notice')).toBeNull();
  });
  it('show=false: không hiện', () => {
    render(<I18nProvider><DeviceNotice show={false} /></I18nProvider>);
    expect(screen.queryByTestId('device-notice')).toBeNull();
  });
});
