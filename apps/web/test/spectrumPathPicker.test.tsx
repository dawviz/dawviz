// T-53 (1.1): Phổ tần hình Đường vẽ lấy đường nền từ một lớp Hình vẽ bằng Bút; chỉ liệt kê lớp Hình có đường dùng được.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DEFAULT_SHAPE, type WidgetSpec } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { SpectrumPathPicker } from '../src/components/SpectrumPathPicker.tsx';

const layout = { x: 0, y: 0, width: 400, height: 200, rotation: 0, anchor: { x: 0.5, y: 0.5 } };
const shape = (id: string, kind: string, d: number[]): WidgetSpec => ({ id, type: 'SHAPE', zIndex: 1, visible: true, layout, trackMappingMode: 'ALL', assignedTrackIndices: [],
  properties: { ...DEFAULT_SHAPE, kind, paths: [{ d, closed: false }] } } as unknown as WidgetSpec);

describe('SpectrumPathPicker', () => {
  it('liệt kê lớp Hình có đường ≥ 2 điểm neo; chọn là gọi onPick một lần', () => {
    const onPick = vi.fn();
    const widgets = [shape('a', 'PATH', [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]), shape('b', 'ELLIPSE', []), shape('c', 'PATH', [0, 0, 0, 0, 0, 0])];
    render(<I18nProvider><SpectrumPathPicker widgets={widgets} onPick={onPick} /></I18nProvider>);
    const sel = screen.getByTestId('ws-sp-path-from') as HTMLSelectElement;
    expect([...sel.options].map((o) => o.value)).toEqual(['', 'a']);
    expect(screen.queryByTestId('ws-sp-path-none')).toBeNull();
    fireEvent.change(sel, { target: { value: 'a' } });
    expect(onPick).toHaveBeenCalledWith('a');
    expect(sel.value).toBe('');
  });
  it('chưa có lớp Hình dùng được: ô chọn tắt và có thông báo', () => {
    render(<I18nProvider><SpectrumPathPicker widgets={[shape('b', 'ELLIPSE', [])]} onPick={() => {}} /></I18nProvider>);
    expect((screen.getByTestId('ws-sp-path-from') as HTMLSelectElement).disabled).toBe(true);
    expect(screen.getByTestId('ws-sp-path-none')).toBeTruthy();
  });
});
