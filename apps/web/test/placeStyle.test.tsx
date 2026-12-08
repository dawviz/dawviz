// D-87 (T-171): kéo ô phong cách vào chỗ trống của Timeline → hộp thoại Đặt vào đoạn bài (phase có sẵn hoặc phase mới).
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { buildBarGrid } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { PlaceStyleDialog } from '../src/components/PlaceStyleDialog.tsx';

const tm = [{ tick: 0, bpm: 120, timeSeconds: 0, timeSigNumerator: 4, timeSigDenominator: 4 }] as never;
const grid = buildBarGrid(tm, 960); // 120 bpm 4/4: một ô nhịp = 2 s
const wrap = (ui: React.ReactElement) => render(<I18nProvider>{ui}</I18nProvider>);

describe('PlaceStyleDialog (D-87)', () => {
  it('chưa có phase: hỏi tên và Từ/Đến; mặc định đầu ô nhịp chứa điểm thả, dài 8 ô; gõ ô nhịp hoặc thời gian', () => {
    const onConfirm = vi.fn();
    wrap(<PlaceStyleDialog styleName="Neon" phases={[]} duration={100} grid={grid} at={5} hasScene={new Set()} onCancel={() => {}} onConfirm={onConfirm} />);
    expect(screen.queryByRole('radiogroup')).toBeNull();
    expect((screen.getByTestId('place-from') as HTMLInputElement).value).toBe('003.1.1'); // 5 s → ô 3 (bắt đầu 4 s)
    expect((screen.getByTestId('place-to') as HTMLInputElement).value).toBe('011.1.1');
    fireEvent.change(screen.getByTestId('place-name'), { target: { value: 'Intro' } });
    fireEvent.change(screen.getByTestId('place-to'), { target: { value: '0:30' } });
    fireEvent.click(screen.getByTestId('place-ok'));
    expect(onConfirm).toHaveBeenCalledWith({ kind: 'new', name: 'Intro', from: 4, to: 30 });
  });

  it('Đến không sau Từ hoặc gõ sai: viền lỗi và nút Đặt cảnh tắt', () => {
    wrap(<PlaceStyleDialog styleName="Neon" phases={[]} duration={100} grid={grid} at={0} hasScene={new Set()} onCancel={() => {}} onConfirm={() => {}} />);
    fireEvent.change(screen.getByTestId('place-to'), { target: { value: '1' } });
    expect(screen.getByTestId('place-to')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByTestId('place-ok')).toBeDisabled();
    fireEvent.change(screen.getByTestId('place-to'), { target: { value: 'abc' } });
    expect(screen.getByTestId('place-ok')).toBeDisabled();
  });

  it('có phase: phase chứa điểm thả được chọn sẵn, ghi "có cảnh"; chọn Phase mới hiện ô nhập; ↓ đổi lựa chọn; Esc huỷ', () => {
    const onConfirm = vi.fn(), onCancel = vi.fn();
    const phases = [{ name: 'Intro', start: 0 }, { name: 'Verse', start: 16 }, { name: 'Drop', start: 48 }];
    wrap(<PlaceStyleDialog styleName="Neon" phases={phases} duration={100} grid={grid} at={20} hasScene={new Set([2])} onCancel={onCancel} onConfirm={onConfirm} />);
    expect(screen.getByTestId('place-phase-1')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('place-phase-2')).toHaveTextContent('Drop');
    expect(screen.getByTestId('place-phase-2').textContent).toMatch(/cảnh|scene/);
    expect(screen.queryByTestId('place-form')).toBeNull();
    fireEvent.click(screen.getByTestId('place-ok'));
    expect(onConfirm).toHaveBeenLastCalledWith({ kind: 'phase', index: 1 });
    fireEvent.keyDown(screen.getByTestId('place-phase-1'), { key: 'ArrowDown' });
    expect(screen.getByTestId('place-phase-2')).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByTestId('place-new'));
    expect(screen.getByTestId('place-form')).toBeInTheDocument();
    expect((screen.getByTestId('place-to') as HTMLInputElement).value).toBe('019.1.1'); // 8 ô từ ô 11 (20 s), trước phase kế tiếp (48 s)
    fireEvent.keyDown(screen.getByTestId('place-style'), { key: 'Escape' });
    expect(onCancel).toHaveBeenCalled();
  });
});
