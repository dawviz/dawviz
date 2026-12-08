// Kiểm thử thành phần bằng Vitest + Testing Library (chạy: npm run test:components -w @dawviz/web; cần đã `npm install`).
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, act, waitFor, within, cleanup } from '@testing-library/react';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { musicPos, Transport } from '../src/components/Transport.tsx';
import { Notices } from '../src/components/Notices.tsx';
import { LanguageSelect } from '../src/components/LanguageSelect.tsx';
import { AppearanceSettings, ThemeToggle, useTheme } from '../src/components/ThemeSelect.tsx';
import { AspectSwitch } from '../src/components/AspectSwitch.tsx';
import { VideoStyles } from '../src/components/VideoStyles.tsx';
import { NOTE_PRESETS, PAPER_SCENE } from '../src/lib/videoScenes.ts';
import { createPlayback } from '../src/lib/playback.ts';
import { useFlip } from '../src/lib/useFlip.ts';
import { FrameSizeFields } from '../src/components/FrameSizeFields.tsx';
import { lockedFrameSize, frameRatioLabel, matchFramePreset, swapFrameSize } from '../src/lib/frameSize.ts';
import { NumberField } from '../src/components/NumberField.tsx';
import { StylePanel } from '../src/components/StylePanel.tsx';
import { TextPanel } from '../src/components/TextPanel.tsx';
import { ExportDialog } from '../src/components/ExportDialog.tsx';
import { DeviceLatency } from '../src/components/DeviceLatency.tsx';
import { BackgroundSection } from '../src/components/BackgroundSection.tsx';
import { CameraSection } from '../src/components/CameraSection.tsx';
import { EffectsSection } from '../src/components/EffectsSection.tsx';
import { CloneSection } from '../src/components/CloneSection.tsx';
import { DrawToolbar, DEFAULT_DRAW_OPTS, type DrawTool } from '../src/components/DrawLayer.tsx';
import { summarize, addProfile, DEFAULT_DEVICE_PREFS, serializeProfile, type DevicePrefs } from '../src/lib/latencyCalibration.ts';
import type { Calibration, CalStatus } from '../src/lib/calibrationRunner.ts';
import { synthAst } from '../../../packages/render-core/test/helpers.ts';
import { defaultStyleConfig, DEFAULT_KEYBOARD_STYLE, STYLE_PRESETS } from '@dawviz/render-core';

const wrap = (ui: React.ReactElement) => render(<I18nProvider>{ui}</I18nProvider>);
/** Gõ giá trị vào ô số rồi Enter (ô số thay thanh trượt, D-57). */
const typeIn = (el: HTMLElement, v: string) => { fireEvent.focus(el); fireEvent.change(el, { target: { value: v } }); fireEvent.keyDown(el, { key: 'Enter' }); fireEvent.blur(el); };

describe('Transport', () => {
  it('bấm nút gọi onToggle; kéo thanh gọi onSeek', () => {
    const pb = createPlayback({ request: () => 1, cancel: () => {}, now: () => 0 }); pb.reset(10);
    wrap(<Transport playback={pb} duration={10} />);
    fireEvent.click(screen.getByRole('button', { name: /^(Play|Phát)$/ }));
    expect(pb.get().playing).toBe(true);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '4.5' } });
    expect(pb.get().t).toBe(4.5);
    expect((screen.getByTestId('transport-time') as HTMLInputElement).value).toBe('0:04.500');
    fireEvent.click(screen.getByRole('button', { name: /Forward 5|Tới 5/ })); expect(pb.get().t).toBe(9.5);
    fireEvent.click(screen.getByRole('button', { name: /Back 5|Lùi 5/ })); expect(pb.get().t).toBe(4.5);
  });
  it('gõ thời gian vào ô thời gian rồi Enter thì tua tới đó; sai hoặc quá độ dài bài thì báo và giữ chỗ cũ; Esc huỷ', () => {
    const pb = createPlayback({ request: () => 1, cancel: () => {}, now: () => 0 }); pb.reset(100);
    wrap(<Transport playback={pb} duration={100} />);
    const box = screen.getByTestId('transport-time') as HTMLInputElement;
    fireEvent.focus(box); fireEvent.change(box, { target: { value: '1:05.25' } }); fireEvent.keyDown(box, { key: 'Enter' });
    expect(pb.get().t).toBe(65.25);
    fireEvent.focus(box); fireEvent.change(box, { target: { value: '9:99:99' } }); fireEvent.keyDown(box, { key: 'Enter' });
    expect(pb.get().t).toBe(65.25); expect(box).toHaveAttribute('aria-invalid', 'true');
    fireEvent.change(box, { target: { value: '500' } }); fireEvent.keyDown(box, { key: 'Enter' });
    expect(pb.get().t).toBe(65.25);
    fireEvent.change(box, { target: { value: '12' } }); fireEvent.keyDown(box, { key: 'Escape' });
    expect(pb.get().t).toBe(65.25); expect(box.value).toBe('1:05.250');
    fireEvent.focus(box); fireEvent.change(box, { target: { value: '7' } }); fireEvent.blur(box);
    expect(pb.get().t).toBe(7);
  });
  // Đồng hồ giả: t chỉ tiến khi test gọi khung hình.
  const liveClock = () => {
    let cb: ((now: number) => void) | null = null;
    const pb = createPlayback({ request: (f) => { cb = f; return 1; }, cancel: () => { cb = null; }, now: () => 0 });
    return { pb, frame: (ms: number) => act(() => { const f = cb; cb = null; f?.(ms); }) };
  };
  it('đang phát mà bấm vào ô thời gian: ô vẫn chạy theo đồng hồ; rời ô khi chưa gõ thì không tua về chỗ cũ', () => {
    const { pb, frame } = liveClock(); pb.reset(100);
    wrap(<Transport playback={pb} duration={100} />);
    const box = screen.getByTestId('transport-time') as HTMLInputElement;
    act(() => pb.toggle()); frame(2000);
    expect(pb.get().t).toBe(2);
    act(() => box.focus()); fireEvent.focus(box);
    frame(5000);
    expect(pb.get().t).toBe(5); expect(box.value).toBe('0:05.000');
    fireEvent.keyDown(box, { key: 'Enter' }); // Enter khi chưa sửa: không tua
    expect(pb.get().t).toBe(5);
    act(() => box.focus()); fireEvent.focus(box); frame(7000);
    act(() => box.blur()); fireEvent.blur(box);
    expect(pb.get().t).toBe(7); expect(pb.get().playing).toBe(true);
    // Đã gõ thì mới tua (blur theo quy ước của ô thời gian).
    fireEvent.focus(box); fireEvent.change(box, { target: { value: '1:00' } }); frame(9000);
    expect(box.value).toBe('1:00'); fireEvent.blur(box);
    expect(pb.get().t).toBe(60);
  });
  it('D-86: thanh tua (lớn và gọn) chỉ có đường sin khi đã nạp âm thanh', () => {
    const { pb } = liveClock(); pb.reset(100);
    const ast = synthAst({ duration: 100 }), wave = { peaks: Float32Array.from([-0.5, 0.5, -0.2, 0.9]), durationSec: 100 };
    const r = wrap(<Transport playback={pb} duration={100} ast={ast} />);
    expect(screen.getByTestId('barcode')).toHaveAttribute('data-sine', 'off');
    r.unmount();
    const r2 = wrap(<Transport playback={pb} duration={100} ast={ast} wave={wave} />);
    expect(screen.getByTestId('barcode')).toHaveAttribute('data-sine', 'on');
    r2.unmount();
    const r3 = wrap(<Transport compact playback={pb} duration={100} ast={ast} wave={wave} />);
    expect(screen.getByTestId('barcode')).toHaveAttribute('data-sine', 'on');
    r3.unmount();
    wrap(<Transport compact playback={pb} duration={100} ast={ast} />);
    expect(screen.getByTestId('barcode')).toHaveAttribute('data-sine', 'off');
  });
  it('chuyển tiêu điểm qua lại giữa ô thời gian và ô vị trí nhạc khi đang phát: không tua, kể cả khi bộ gõ bắn lại input với chuỗi cũ', () => {
    const { pb, frame } = liveClock(); pb.reset(100);
    const ast = synthAst({ duration: 100 });
    wrap(<Transport playback={pb} duration={100} ast={ast} />);
    const time = screen.getByTestId('transport-time') as HTMLInputElement, pos = screen.getByTestId('transport-pos') as HTMLInputElement;
    act(() => pb.toggle()); frame(1000);
    const seeks: number[] = []; const seek = pb.seek; pb.seek = (t) => { seeks.push(t); seek(t); };
    for (let i = 0; i < 3; i++) {
      for (const box of [time, pos]) {
        act(() => box.focus()); fireEvent.focus(box);
        const stale = box.value; frame(1100 + i * 400 + (box === pos ? 100 : 0));
        fireEvent.change(box, { target: { value: stale } }); // echo của bộ gõ với chuỗi đã hiện lúc nhận tiêu điểm
        act(() => box.blur()); fireEvent.blur(box);
      }
    }
    expect(seeks).toEqual([]);
    expect(pb.get().playing).toBe(true);
  });
  it('ô vị trí nhạc: gõ ô.phách.phần tư phách hoặc +=/-= rồi Enter để tua theo nhịp; sai thì viền lỗi; Esc huỷ; đang phát vẫn chạy khi chưa gõ', () => {
    const { pb, frame } = liveClock(); pb.reset(60);
    // 120 BPM 4/4 (ô = 2 s) tới ô 5 (8 s), rồi 3/4 (ô = 1,5 s).
    const ast = synthAst({ duration: 60, tempoMap: [{ tick: 0, timeSeconds: 0, bpm: 120, timeSigNumerator: 4, timeSigDenominator: 4 }, { tick: 15360, timeSeconds: 8, bpm: 120, timeSigNumerator: 3, timeSigDenominator: 4 }] as never });
    wrap(<Transport playback={pb} duration={60} ast={ast} />);
    const box = screen.getByTestId('transport-pos') as HTMLInputElement;
    expect(box).toHaveAccessibleName(/bar\.beat\.quarter|ô\.phách\.phần tư phách/);
    expect(box.value).toBe('001.1.1');
    fireEvent.focus(box); fireEvent.change(box, { target: { value: '2.3' } }); fireEvent.keyDown(box, { key: 'Enter' });
    expect(pb.get().t).toBe(3); expect(box.value).toBe('002.3.1');
    fireEvent.focus(box); fireEvent.change(box, { target: { value: '+=3' } }); fireEvent.keyDown(box, { key: 'Enter' });
    expect(pb.get().t).toBeCloseTo(9); // ô 2 + 1 s → ô 5 (3/4, bắt đầu 8 s) + 1 s
    fireEvent.focus(box); fireEvent.change(box, { target: { value: '-=0.1.2' } }); fireEvent.keyDown(box, { key: 'Enter' });
    expect(pb.get().t).toBeCloseTo(8.25); // lùi 1 phách (0,5 s) + 2 phần tư phách (0,25 s)
    fireEvent.focus(box); fireEvent.change(box, { target: { value: '5.4' } }); fireEvent.keyDown(box, { key: 'Enter' });
    expect(box).toHaveAttribute('aria-invalid', 'true'); expect(pb.get().t).toBeCloseTo(8.25);
    fireEvent.change(box, { target: { value: '999' } }); fireEvent.keyDown(box, { key: 'Enter' });
    expect(pb.get().t).toBe(60); // kẹp ở cuối bài
    fireEvent.focus(box); fireEvent.change(box, { target: { value: '3' } }); fireEvent.keyDown(box, { key: 'Escape' });
    expect(pb.get().t).toBe(60);
    act(() => pb.seek(0)); act(() => pb.toggle()); frame(0);
    act(() => box.focus()); fireEvent.focus(box); frame(2500);
    expect(box.value).toBe('002.2.1'); // vẫn chạy (2,5 s = ô 2 phách 2)
    act(() => box.blur()); fireEvent.blur(box);
    expect(pb.get().t).toBe(2.5);
  });
  it('thanh phát gọn ở Editor cũng có ô vị trí nhạc gõ được', () => {
    const pb = createPlayback({ request: () => 1, cancel: () => {}, now: () => 0 }); pb.reset(20);
    wrap(<Transport playback={pb} duration={20} ast={synthAst({ duration: 20 })} compact />);
    const box = screen.getByTestId('transport-pos') as HTMLInputElement;
    fireEvent.focus(box); fireEvent.change(box, { target: { value: '4' } }); fireEvent.blur(box);
    expect(pb.get().t).toBe(6);
  });
  // T-128: jsdom không dàn trang nên chỉ kiểm cấu trúc (luật CSS kiểm ở lib/useStageWidth.test.ts); đo thật (không chữ số nào tràn khung ở 260–700 px) cần kiểm tay trên trình duyệt.
  it('thời gian rộng theo nội dung, không xuống dòng; thanh tua 56 px phủ kín bằng ô trượt (Datamatics, UI-DIRECTION 8.7)', () => {
    const pb = createPlayback({ request: () => 1, cancel: () => {}, now: () => 0 }); pb.reset(754.5);
    wrap(<Transport playback={pb} duration={754.5} />);
    const dur = screen.getByTestId('transport-duration'), clock = screen.getByTestId('transport-time') as HTMLInputElement;
    expect(dur.textContent).toBe('12:34.500');
    expect(dur.className).not.toMatch(/\bw-\[/); expect(dur.className).toMatch(/\btabular-nums\b/);
    expect(dur.parentElement!.className).toMatch(/\bwhitespace-nowrap\b/);
    expect(clock.className).not.toMatch(/\bw-\[/); expect(clock.style.width).toMatch(/^calc\(9ch \+/); // "12:34.500" = 9 ký tự
    const bar = screen.getByRole('slider').parentElement!;
    expect(bar.className).toMatch(/\btp-scrub\b/); expect(bar.className).toMatch(/\bh-14\b/);
  });
  it('vị trí nhạc dạng 036.2.1 và lùi/tới theo ô nhịp khi có dự án', () => {
    expect(musicPos({ bar: 36, beat: 2, beatPhase: 0.1 })).toBe('036.2.1');
    expect(musicPos({ bar: 7, beat: 4, beatPhase: 0.99 })).toBe('007.4.4');
  });
});
describe('Notices', () => {
  it('hiện văn bản đã dịch và chi tiết kỹ thuật', () => {
    wrap(<Notices problems={[{ kind: 'warning', code: 'WARN_X', text: 'Cảnh báo X', technical: 'raw' }]} />);
    expect(screen.getByText('Cảnh báo X')).toBeInTheDocument();
    expect(screen.getByText(/WARN_X: raw/)).toBeInTheDocument();
  });
});
describe('LanguageSelect', () => {
  it('liệt kê en và vi, đổi ngôn ngữ cập nhật thuộc tính lang của <html>', () => {
    wrap(<LanguageSelect />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'vi' } });
    expect(document.documentElement.lang).toBe('vi');
  });
});

describe('StylePanel', () => {
  it('ô số phát ra StyleConfig mới; không còn ô tick Bàn phím (nằm ở tiêu đề nhóm Thiết lập, T-125)', () => {
    let st = defaultStyleConfig();
    wrap(<StylePanel style={st} keyboard={{ ...DEFAULT_KEYBOARD_STYLE }} onStyle={(n) => (st = n)} onKeyboard={() => {}} />);
    typeIn(screen.getByRole('spinbutton', { name: /^(Opacity|Độ đục(?! khi))/ }), '0.4');
    expect(st.base.opacity).toBe(0.4);
    expect(screen.queryByRole('checkbox', { name: /keyboard|bàn phím/i })).toBeNull();
  });
  it('Cơ bản ẩn dòng nâng cao (REQ-UI-13); Nâng cao hiện, không có nhãn NC/ADV ở đâu (D-57)', () => {
    const props = { style: defaultStyleConfig(), keyboard: { ...DEFAULT_KEYBOARD_STYLE }, onStyle: () => {}, onKeyboard: () => {} };
    const v = wrap(<StylePanel {...props} advanced={false} />);
    expect(screen.queryByRole('spinbutton', { name: /^(Glow size|Cỡ quầng sáng)/i })).toBeNull();
    expect(screen.getByRole('spinbutton', { name: /^(Glow|Phát sáng)$/i })).toBeInTheDocument();
    v.unmount();
    wrap(<StylePanel {...props} advanced />);
    expect(screen.getByRole('spinbutton', { name: /^(Glow size|Cỡ quầng sáng)/i })).toBeInTheDocument();
    expect(screen.queryAllByTitle(/Advanced setting|Thiết lập nâng cao/).length).toBe(0);
  });
});
describe('StylePanel: ô vạch phát ẩn khi bật bàn phím (T-71)', () => {
  it('bàn phím tắt: chỉnh được, gửi tỉ lệ 0..1; bàn phím bật: ô Vị trí vạch phát ẩn; ô Hiện vạch phát không ở đây (T-125)', () => {
    let ratio = 0.3, visible = true;
    const props = { style: defaultStyleConfig(), onStyle: () => {}, onKeyboard: () => {}, playhead: { ratio, visible, scrollMode: 'SCROLL' as const, onScrollMode: () => {}, visibleSeconds: 4, onVisibleSeconds: () => {}, onChange: (r: number) => (ratio = r), onVisible: (v: boolean) => (visible = v) } };
    const v = wrap(<StylePanel {...props} keyboard={{ ...DEFAULT_KEYBOARD_STYLE, enabled: false }} />);
    const slider = () => document.getElementById('st-playhead') as HTMLInputElement | null;
    expect(slider()!.disabled).toBe(false);
    typeIn(slider()!, '45');
    expect(ratio).toBe(0.45);
    expect(screen.queryByTestId('playhead-visible')).toBeNull();
    v.rerender(<I18nProvider><StylePanel {...props} keyboard={{ ...DEFAULT_KEYBOARD_STYLE, enabled: true }} /></I18nProvider>);
    expect(slider()).toBeNull();
    expect(screen.queryByTestId('playhead-visible')).toBeNull();
    expect(screen.queryByTestId('playhead-locked')).toBeNull();
  });
});

describe('StylePanel: cách nốt chạy Cuộn/Trang', () => {
  it('chọn Trang gửi PAGE; chế độ Trang: ô vị trí vạch phát ẩn; ô thời gian đổi nhãn thành độ dài trang', () => {
    let mode: 'SCROLL' | 'PAGE' = 'SCROLL', secs = 4;
    const base = { ratio: 0.3, visible: true, onScrollMode: (m: 'SCROLL' | 'PAGE') => (mode = m), visibleSeconds: 4, onVisibleSeconds: (n: number) => (secs = n), onChange: () => {}, onVisible: () => {} };
    const props = { style: defaultStyleConfig(), onStyle: () => {}, onKeyboard: () => {}, keyboard: { ...DEFAULT_KEYBOARD_STYLE, enabled: true } };
    const v = wrap(<StylePanel {...props} playhead={{ ...base, scrollMode: 'SCROLL' }} />);
    fireEvent.click(screen.getByTestId('scroll-PAGE')); expect(mode).toBe('PAGE');
    v.rerender(<I18nProvider><StylePanel {...props} playhead={{ ...base, scrollMode: 'PAGE' }} /></I18nProvider>);
    expect(document.getElementById('st-playhead')).toBeNull();
    typeIn(document.getElementById('st-visible') as HTMLInputElement, '2.5'); expect(secs).toBe(2.5);
    expect(screen.getByTestId('field-st-visible').textContent).toMatch(/Page length|Độ dài trang/);
  });
  it('chế độ Cuộn có widthPt: hiện "Tốc độ ≈ N px/giây" và ô Tốc độ đổi visibleSeconds (width / tốc độ, kẹp 0,5–60); chế độ Trang thì ẩn', () => {
    let secs = 0;
    const base = { ratio: 0.3, visible: true, onScrollMode: () => {}, visibleSeconds: 4, widthPt: 1000, onVisibleSeconds: (n: number) => (secs = n), onChange: () => {}, onVisible: () => {} };
    const props = { style: defaultStyleConfig(), onStyle: () => {}, onKeyboard: () => {}, keyboard: { ...DEFAULT_KEYBOARD_STYLE, enabled: true } };
    const v = wrap(<StylePanel {...props} playhead={{ ...base, scrollMode: 'SCROLL' }} />);
    expect(screen.getByTestId('st-speed-readout').textContent).toMatch(/250/);
    typeIn(document.getElementById('st-speed') as HTMLInputElement, '500'); expect(secs).toBe(2);
    typeIn(document.getElementById('st-speed') as HTMLInputElement, '10'); expect(secs).toBeLessThanOrEqual(60); expect(secs).toBeGreaterThan(55); // ô bị kẹp ở tốc độ nhỏ nhất (≈ width / 60), visibleSeconds không vượt 60
    v.rerender(<I18nProvider><StylePanel {...props} playhead={{ ...base, scrollMode: 'PAGE' }} /></I18nProvider>);
    expect(screen.queryByTestId('st-speed-readout')).toBeNull();
  });
  it('ô "Đậm dần khi tới gần" chỉ hiện ở chế độ Trang khi Hiện nốt trước > 0 và gửi giá trị tick', () => {
    let fade: boolean | undefined;
    const page = (reveal: number, f = false) => ({ unit: 'SECONDS' as const, bars: 4, reveal, fade: f, onUnit: () => {}, onBars: () => {}, onReveal: () => {}, onFade: (v: boolean) => (fade = v) });
    const base = { ratio: 0.3, visible: true, onScrollMode: () => {}, visibleSeconds: 4, onVisibleSeconds: () => {}, onChange: () => {}, onVisible: () => {} };
    const props = { style: defaultStyleConfig(), onStyle: () => {}, onKeyboard: () => {}, keyboard: { ...DEFAULT_KEYBOARD_STYLE, enabled: true } };
    const v = wrap(<StylePanel {...props} playhead={{ ...base, scrollMode: 'PAGE', page: page(0) }} />);
    expect(screen.queryByTestId('st-reveal-fade')).toBeNull();
    v.rerender(<I18nProvider><StylePanel {...props} playhead={{ ...base, scrollMode: 'SCROLL', page: page(2) }} /></I18nProvider>);
    expect(screen.queryByTestId('st-reveal-fade')).toBeNull();
    v.rerender(<I18nProvider><StylePanel {...props} playhead={{ ...base, scrollMode: 'PAGE', page: page(2) }} /></I18nProvider>);
    fireEvent.click(screen.getByTestId('st-reveal-fade')); expect(fade).toBe(true);
  });
});

describe('VideoStyles', () => {
  it('cột chỉ chứa phong cách video (scene): Paper và Mặc định, không có kiểu nốt; "đã chỉnh" hiện ở mục đang chọn', () => {
    let picked = '';
    const v = wrap(<VideoStyles value="paper" edited={false} onPick={(id) => (picked = id)} />);
    expect(screen.getAllByRole('radio').length).toBe(2);
    expect(screen.queryByRole('radio', { name: /Neon|Flat|Outline/ })).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: /Dark|Tối/ })); expect(picked).toBe('default');
    v.rerender(<I18nProvider><VideoStyles value="default" edited onPick={() => {}} /></I18nProvider>);
    expect(screen.getByRole('radio', { name: /Dark|Tối/ }).textContent).toMatch(/edited|đã chỉnh/);
  });
});

describe('VideoStyles: bộ preset (T-111, D-66)', () => {
  const base = { items: [{ id: 'u1', name: 'Mở đầu' }, { id: 'u2', name: 'Điệp khúc' }], dirty: [], onPick: () => {}, onAddFile: () => {}, onDownload: () => {}, onDuplicate: () => {}, onRevert: () => {}, onDelete: () => {}, problems: [] };
  it('xuất bộ: chọn preset, bắt buộc tên và tác giả; trả đúng các id đã chọn', async () => {
    const calls: { ids: string[]; name: string }[] = [];
    wrap(<VideoStyles value="paper" edited={false} onPick={() => {}} presets={{ ...base, onExportCollection: async (info, ids) => { calls.push({ ids, name: info.name }); } }} />);
    fireEvent.click(screen.getByTestId('collection-open'));
    fireEvent.click(screen.getByTestId('collection-pick-u2')); // bỏ chọn Điệp khúc
    fireEvent.change(screen.getByTestId('collection-name'), { target: { value: 'Bộ của tôi' } });
    fireEvent.change(screen.getByTestId('collection-author'), { target: { value: 'An' } });
    fireEvent.submit(screen.getByTestId('collection-form'));
    await waitFor(() => expect(calls).toEqual([{ ids: ['u1'], name: 'Bộ của tôi' }]));
  });
  it('xuất bộ: không chọn preset nào thì báo, không gọi onExport', () => {
    let n = 0;
    wrap(<VideoStyles value="paper" edited={false} onPick={() => {}} presets={{ ...base, onExportCollection: async () => { n++; } }} />);
    fireEvent.click(screen.getByTestId('collection-open'));
    fireEvent.click(screen.getByTestId('collection-pick-u1')); fireEvent.click(screen.getByTestId('collection-pick-u2'));
    fireEvent.submit(screen.getByTestId('collection-form'));
    expect(screen.getByTestId('collection-error')).toBeTruthy(); expect(n).toBe(0);
  });
  it('tên trùng: mặc định là đổi tên (không ghi đè thầm lặng); chọn ghi đè rồi nhập thì trả đúng lựa chọn; huỷ gọi onCancel', () => {
    const got: Record<string, string>[] = []; let cancelled = 0;
    wrap(<VideoStyles value="paper" edited={false} onPick={() => {}} presets={{ ...base, pendingCollection: { conflicts: ['Mở đầu', 'Điệp khúc'] }, onResolveCollection: (c) => got.push(c), onCancelCollection: () => cancelled++ }} />);
    fireEvent.click(screen.getByTestId('collection-apply'));
    expect(got[0]).toEqual({ 'Mở đầu': 'rename', 'Điệp khúc': 'rename' });
    fireEvent.click(screen.getByTestId('conflict-overwrite-1')); fireEvent.click(screen.getByTestId('collection-apply'));
    expect(got[1]).toEqual({ 'Mở đầu': 'rename', 'Điệp khúc': 'overwrite' });
    fireEvent.click(screen.getByTestId('collection-cancel')); expect(cancelled).toBe(1);
  });
});

describe('StylePanel: kiểu nốt dựng sẵn thuộc mục Hình thức', () => {
  it('chọn Neon đổi NoteStyle; kiểu đã chỉnh tay hiện "Tuỳ chỉnh"', () => {
    let picked = '';
    const props = { style: defaultStyleConfig(), keyboard: { ...DEFAULT_KEYBOARD_STYLE }, onStyle: () => {}, onKeyboard: () => {}, notePresets: NOTE_PRESETS, onNotePreset: (id: string) => (picked = id) };
    const v = wrap(<StylePanel {...props} />);
    fireEvent.change(screen.getByTestId('note-preset'), { target: { value: 'neon' } }); expect(picked).toBe('neon');
    expect((screen.getByTestId('note-preset') as HTMLSelectElement).value).toBe('default');
    const st = { ...defaultStyleConfig(), base: { ...defaultStyleConfig().base, opacity: 0.123 } };
    v.rerender(<I18nProvider><StylePanel {...props} style={st} /></I18nProvider>);
    expect((screen.getByTestId('note-preset') as HTMLSelectElement).value).toBe('custom');
    expect(STYLE_PRESETS.neon).toBeTruthy();
  });
});

describe('VideoStyles: ảnh thu nhỏ (T-69)', () => {
  it('có ảnh thu nhỏ thì hiện trong từng mục, ảnh trang trí (alt rỗng) và không đổi tên truy cập; không có thì chỉ chữ', () => {
    const thumbs: Record<string, string> = { paper: 'data:image/png;base64,AAAA' };
    wrap(<VideoStyles value="paper" edited={false} onPick={() => {}} thumb={(id) => thumbs[id]} />);
    expect(screen.getByTestId('style-thumb-paper')).toHaveAttribute('src', thumbs.paper);
    expect(screen.getByTestId('style-thumb-paper')).toHaveAttribute('alt', '');
    expect(screen.queryByTestId('style-thumb-default')).toBeNull();
    expect(screen.getByRole('radio', { name: /^(Paper|Bản in)$/ })).toBeInTheDocument();
  });
});

describe('NumberField trong StylePanel (REQ-UI-15)', () => {
  it('gõ phép tính rồi Enter áp giá trị; ngoài giới hạn cứng thì kẹp; ↑ bước theo step; Esc huỷ; sai cú pháp giữ giá trị cũ', () => {
    let st = defaultStyleConfig();
    const view = wrap(<StylePanel style={st} keyboard={{ ...DEFAULT_KEYBOARD_STYLE }} onStyle={(n) => (st = n)} onKeyboard={() => {}} />);
    const rerender = () => view.rerender(<I18nProvider><StylePanel style={st} keyboard={{ ...DEFAULT_KEYBOARD_STYLE }} onStyle={(n) => (st = n)} onKeyboard={() => {}} /></I18nProvider>);
    const box = () => screen.getByRole('spinbutton', { name: /^(Glow size|Cỡ quầng sáng)/i });
    fireEvent.focus(box()); fireEvent.change(box(), { target: { value: '10*3' } }); fireEvent.keyDown(box(), { key: 'Enter' });
    expect(st.base.glowRadius).toBe(30); rerender();
    fireEvent.change(box(), { target: { value: '500' } }); fireEvent.keyDown(box(), { key: 'Enter' });
    expect(st.base.glowRadius).toBe(64); rerender();
    fireEvent.keyDown(box(), { key: 'ArrowDown', shiftKey: true });
    expect(st.base.glowRadius).toBe(54); rerender();
    fireEvent.change(box(), { target: { value: 'abc' } }); fireEvent.keyDown(box(), { key: 'Enter' });
    expect(box()).toHaveAttribute('aria-invalid', 'true'); expect(st.base.glowRadius).toBe(54);
    fireEvent.keyDown(box(), { key: 'Escape' });
    expect((box() as HTMLInputElement).value).toBe('54');
  });
});

import { TrackPanel, TrackLayoutBar, effectiveColumns } from '../src/components/TrackPanel.tsx';
import { DEFAULT_BRIGHTNESS } from '@dawviz/render-core';
describe('TrackPanel: Track Info và ngưỡng độ sáng (T-03)', () => {
  const tr = { id: 't1', index: 0, name: 'Piano', color: '#4aa8f5', isMuted: true, isVisible: true, pitchRange: { min: 48, max: 72 },
    notes: [{ id: 'n', pitch: 60, startTick: 0, endTick: 960, startTimeSeconds: 0, endTimeSeconds: 0.5, velocity: 100 }],
    mix: { volumeDb: -12, pan: 0 } };
  const tempo = [{ tick: 0, timeSeconds: 0, bpm: 120 }];
  it('hiện tầm cao độ, fader, trạng thái tắt tiếng; độ sáng hiện tại theo ngưỡng; ô nhập đổi sàn dB', () => {
    let patches: any[] = [];
    const cfg = { t1: { ...DEFAULT_BRIGHTNESS, source: 'static' as const, floorDb: -24, ceilDb: 0 } };
    wrap(<TrackPanel tracks={[tr as any]} config={cfg} overrides={{}} onChange={(_, p) => patches.push(p)} onStyle={() => {}} t={0.1} tempoMap={tempo} advanced />);
    const box = screen.getByTestId('track-details-t1');
    expect(box.textContent).toMatch(/C3 – C5/);
    expect(box.textContent).toMatch(/-12 dB/);
    // -12 dB giữa sàn -24 và trần 0 → u = 0.5 → 0.25 + 0.75*0.5 = 62.5% → hiển thị 63%
    expect(screen.getByTestId('brightness-now-t1').textContent).toMatch(/63\s?%/);
    const floor = screen.getByRole('spinbutton', { name: /^(Floor|Sàn)/ });
    fireEvent.focus(floor); fireEvent.change(floor, { target: { value: '-30' } }); fireEvent.keyDown(floor, { key: 'Enter' });
    expect(patches.at(-1)).toEqual({ floorDb: -30 });
  });
  it('nguồn off thì ẩn các thanh ngưỡng', () => {
    wrap(<TrackPanel tracks={[tr as any]} config={{ t1: { ...DEFAULT_BRIGHTNESS, source: 'off' } }} overrides={{}} onChange={() => {}} onStyle={() => {}} advanced />);
    expect(screen.queryByRole('spinbutton', { name: /^(Floor|Sàn)/ })).toBeNull();
    expect(screen.queryByTestId('brightness-now-t1')).toBeNull(); // "đều nhau": không có số độ sáng
  });
  it('mỗi dòng track có mã vạch nốt (aria-hidden) khi có dữ liệu dự án (T-160 d)', () => {
    const ast = { meta: { totalDurationSeconds: 4 }, tracks: [{ ...(tr as object), notes: [{ startTimeSeconds: 0.5, endTimeSeconds: 1 }] }] } as never;
    wrap(<TrackPanel tracks={[tr as any]} config={{ t1: { ...DEFAULT_BRIGHTNESS, source: 'off' } }} overrides={{}} onChange={() => {}} onStyle={() => {}} barcodeAst={ast} layout={{ mode: 'list', columns: 'auto' }} />);
    const strip = screen.getByTestId('track-barcode-t1');
    expect(strip.querySelector('[data-testid="barcode"]')?.getAttribute('aria-hidden')).toBe('true');
  });
});

import { MissingMidiPanel } from '../src/components/MissingMidiPanel.tsx';
describe('MissingMidiPanel (REQ-UI-08)', () => {
  it('liệt kê file thiếu, nạp thêm chỉ nhận .mid; chỉ còn tệp không dùng thì không có nút nạp', () => {
    let added: File[] = [];
    const v = wrap(<MissingMidiPanel info={{ referenced: ['Oboe MIDI 001.mid'], missing: ['Oboe MIDI 001.mid'], unused: [] }} level="error" busy={false} onAdd={(f) => (added = f)} />);
    expect(screen.getByTestId('missing-midi').textContent).toMatch(/Oboe MIDI 001\.mid/);
    fireEvent.change(screen.getByTestId('missing-midi-input'), { target: { files: [new File(['x'], 'a.mid'), new File(['x'], 'b.png')] } });
    expect(added.map((f) => f.name)).toEqual(['a.mid']);
    v.unmount();
    wrap(<MissingMidiPanel info={{ referenced: ['a.mid'], missing: [], unused: ['x.mid'] }} level="warning" busy={false} onAdd={() => {}} />);
    expect(screen.getByTestId('missing-midi-unused').textContent).toMatch(/x\.mid/);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('Danh sách track: lưới N cột / danh sách gọn (REQ-UI-14 sửa)', () => {
  const mkTr = (i: number) => ({ id: `t${i}`, index: i, name: `Track ${i}`, color: '#4aa8f5', isMuted: false, isVisible: true, pitchRange: { min: 60, max: 72 }, notes: [] });
  const trs = [0, 1, 2, 3, 4].map(mkTr) as any[];
  const cfg = Object.fromEntries(trs.map((t) => [t.id, { ...DEFAULT_BRIGHTNESS }]));
  it('effectiveColumns: theo người dùng chọn, không vượt số thẻ vừa bề rộng; tự động = vừa bề rộng nhưng không quá số track', () => {
    expect(effectiveColumns(3, 1000, 15)).toEqual({ cols: 3, limited: false });
    expect(effectiveColumns(8, 1000, 15)).toEqual({ cols: 4, limited: true });   // 1000 px chỉ vừa 4 thẻ 224 px
    expect(effectiveColumns(20, 6000, 30).cols).toBe(20);                        // không có trần cứng
    expect(effectiveColumns('auto', 1000, 2)).toEqual({ cols: 2, limited: false });
  });
  it('lưới đặt số cột theo lựa chọn; danh sách: dòng gọn, bấm/Enter mở phần chỉnh', () => {
    const v = wrap(<TrackPanel tracks={trs} config={cfg} overrides={{}} onChange={() => {}} onStyle={() => {}} layout={{ mode: 'grid', columns: 2 }} />);
    expect(screen.getByTestId('track-grid').getAttribute('data-cols')).toBe('2');
    v.unmount();
    wrap(<TrackPanel tracks={trs} config={cfg} overrides={{}} onChange={() => {}} onStyle={() => {}} layout={{ mode: 'list', columns: 'auto' }} />);
    expect(screen.getByTestId('track-list')).toBeInTheDocument();
    expect(screen.queryByTestId('track-details-t2')).toBeNull();
    const row = screen.getAllByRole('button', { expanded: false }).filter((b) => b.hasAttribute('data-track-focus'))[2];
    fireEvent.keyDown(row, { key: 'Enter' });
    expect(screen.getByTestId('track-details-t2')).toBeInTheDocument();
  });
  it('danh sách >6 track: một trạng thái cho giới hạn 6 dòng; mở chi tiết thì "Thu gọn"; không có nút nào bấm mà không tác dụng', () => {
    const many = Array.from({ length: 10 }, (_, i) => mkTr(i)) as any[];
    const cfgM = Object.fromEntries(many.map((t) => [t.id, { ...DEFAULT_BRIGHTNESS }]));
    wrap(<TrackPanel tracks={many} config={cfgM} overrides={{}} onChange={() => {}} onStyle={() => {}} layout={{ mode: 'list', columns: 'auto' }} />);
    const list = screen.getByTestId('track-list');
    const btn = () => screen.getByTestId('track-list-all');
    const capped = () => list.style.maxHeight !== '';
    const rowBtn = (i: number) => screen.getAllByRole('button').filter((b) => b.hasAttribute('data-track-focus'))[i];
    expect(capped()).toBe(true);
    expect(btn().textContent).toMatch(/10/);
    expect(btn().className).toMatch(/min-h-\[var\(--hit\)\]/);        // vùng bấm ≥ 24 px (DESIGN.md, 24-Pixel Hit Rule)
    // Hiện tất cả <-> Thu gọn
    fireEvent.click(btn()); expect(capped()).toBe(false); expect(btn().getAttribute('aria-expanded')).toBe('true'); expect(btn().textContent).not.toMatch(/10/);
    fireEvent.click(btn()); expect(capped()).toBe(true); expect(btn().getAttribute('aria-expanded')).toBe('false');
    // Mở chi tiết khi đang thu gọn -> "hiện tất cả", nút thành "Thu gọn"
    fireEvent.click(rowBtn(3));
    expect(screen.getByTestId('track-details-t3')).toBeInTheDocument();
    expect(capped()).toBe(false); expect(btn().getAttribute('aria-expanded')).toBe('true');
    const labelOpen = btn().textContent;
    // Đóng chi tiết bằng tay giữ nguyên trạng thái danh sách
    fireEvent.click(rowBtn(3));
    expect(capped()).toBe(false); expect(btn().textContent).toBe(labelOpen);
    // Mở lại rồi bấm "Thu gọn": về 6 dòng, đóng dòng đang mở, nút đổi chữ
    fireEvent.click(rowBtn(3));
    fireEvent.click(btn());
    expect(capped()).toBe(true);
    expect(btn().getAttribute('aria-expanded')).toBe('false'); expect(btn().textContent).not.toBe(labelOpen); expect(btn().textContent).toMatch(/10/);
    expect(rowBtn(3).getAttribute('aria-expanded')).toBe('false');
    // Nút luôn có tác dụng: mỗi lần bấm đổi trạng thái
    for (let i = 0; i < 3; i++) { const before = capped(); fireEvent.click(btn()); expect(capped()).toBe(!before); }
  });
  it('thanh trình bày: đổi kiểu, bỏ "tự động" rồi gõ số cột (tối đa = số track)', () => {
    let v: any = { mode: 'grid', columns: 'auto' };
    const r = wrap(<TrackLayoutBar value={v} onChange={(n) => (v = n)} count={15} />);
    fireEvent.click(screen.getByRole('checkbox')); expect(v.columns).toBe(3);
    r.rerender(<I18nProvider><TrackLayoutBar value={v} onChange={(n) => (v = n)} count={15} /></I18nProvider>);
    const box = screen.getByRole('spinbutton'); fireEvent.focus(box); fireEvent.change(box, { target: { value: '99' } }); fireEvent.keyDown(box, { key: 'Enter' });
    expect(v.columns).toBe(15);
    fireEvent.click(screen.getByRole('radio', { name: /List|Danh sách/ })); expect(v.mode).toBe('list');
  });
  it('dòng track: mắt và S bật/tắt (REQ-UI-12); tay nắm đổi thứ tự bằng Alt+↓ ở cả Cơ bản lẫn Nâng cao; không có khoá', () => {
    const calls: string[] = [];
    const base = { tracks: trs, config: cfg, overrides: {}, onChange: () => {}, onStyle: () => {}, layout: { mode: 'list' as const, columns: 'auto' as const },
      view: { hidden: new Set(['t1']), solo: new Set<string>() },
      onToggleHidden: (id: string) => calls.push(`hide:${id}`), onToggleSolo: (id: string) => calls.push(`solo:${id}`), onMove: (id: string, to: number) => calls.push(`move:${id}:${to}`) };
    wrap(<TrackPanel {...base} />);
    expect(screen.getByRole('button', { name: /(Hide|Ẩn) Track 1/ })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /(Hide|Ẩn) Track 0/ }));
    fireEvent.click(screen.getByRole('button', { name: /Solo Track 2/ }));
    expect(screen.queryByRole('button', { name: /lock|khoá/i })).toBeNull();
    fireEvent.keyDown(screen.getByRole('button', { name: /(Reorder|Đổi thứ tự) Track 3/ }), { key: 'ArrowDown', altKey: true });
    expect(calls).toEqual(['hide:t0', 'solo:t2', 'move:t3:4']);
  });
  it('kéo qua các mắt: đặt cùng một giá trị cho mọi track đi qua, một cử chỉ; bấm chuột không đảo hai lần', () => {
    const calls: string[] = [], g: string[] = [];
    const base = { tracks: trs, config: cfg, overrides: {}, onChange: () => {}, onStyle: () => {}, layout: { mode: 'list' as const, columns: 'auto' as const },
      view: { hidden: new Set<string>(), solo: new Set<string>() }, onToggleHidden: (id: string) => calls.push(`toggle:${id}`), onToggleSolo: () => {},
      onPaint: (k: string, id: string, on: boolean) => calls.push(`${k}:${id}:${on}`), gesture: { begin: () => g.push('b'), end: () => g.push('e') } };
    wrap(<TrackPanel {...base} />);
    const eye = (n: number) => screen.getByRole('button', { name: new RegExp(`(Hide|Ẩn) Track ${n}`) });
    fireEvent.pointerDown(eye(0), { button: 0, isPrimary: true, clientX: 0, clientY: 0 });
    fireEvent.pointerUp(window);
    fireEvent.click(eye(0), { detail: 1 }); // chuột: pointerdown đã xử lý
    expect(calls).toEqual(['hide:t0:true']);
    expect(g).toEqual(['b', 'e']);
    fireEvent.click(eye(1), { detail: 0 }); // bàn phím
    expect(calls).toEqual(['hide:t0:true', 'toggle:t1']);
  });
  it('hàng đầu: mắt hiện hết trước khi còn track ẩn, ẩn hết khi đã hiện hết; S bỏ mọi solo (mờ khi không có solo); chỉ biểu tượng + chú thích', () => {
    const calls: string[] = [];
    const base = { tracks: trs, config: cfg, overrides: {}, onChange: () => {}, onStyle: () => {}, layout: { mode: 'list' as const, columns: 'auto' as const },
      onToggleHidden: () => {}, onToggleSolo: () => {}, onToggleAllHidden: () => calls.push('all'), onClearSolo: () => calls.push('clear') };
    const v = wrap(<TrackPanel {...base} view={{ hidden: new Set(['t1']), solo: new Set<string>() }} />);
    const eye = screen.getByTestId('track-all-hidden');
    expect(eye).toHaveAttribute('aria-pressed', 'mixed');
    expect(eye.getAttribute('title')).toMatch(/Show all|Hiện tất cả/);
    expect(eye.textContent).toBe('');
    expect(screen.getByTestId('track-clear-solo')).toBeDisabled();
    fireEvent.click(eye);
    v.rerender(<I18nProvider><TrackPanel {...base} view={{ hidden: new Set<string>(), solo: new Set(['t2']) }} /></I18nProvider>);
    expect(screen.getByTestId('track-all-hidden').getAttribute('title')).toMatch(/Hide all|Ẩn tất cả/);
    fireEvent.click(screen.getByTestId('track-clear-solo'));
    expect(calls).toEqual(['all', 'clear']);
  });
  it('hàng đầu: cột số nốt hiện tổng số nốt; nút "Hiện tất cả N track" nằm ở hàng đầu khi có hơn 6 track', () => {
    const many = Array.from({ length: 8 }, (_, i) => ({ ...trs[0], id: `m${i}`, name: `M${i}`, notes: trs[0].notes.slice(0, i + 1) }));
    const total = many.reduce((n, t) => n + t.notes.length, 0);
    wrap(<TrackPanel tracks={many as any} config={{}} overrides={{}} onChange={() => {}} onStyle={() => {}} layout={{ mode: 'list', columns: 'auto' }}
      onToggleHidden={() => {}} onToggleSolo={() => {}} onToggleAllHidden={() => {}} onClearSolo={() => {}} />);
    const head = screen.getByTestId('track-head');
    expect(screen.getByTestId('track-total-notes').textContent).toMatch(new RegExp(`^${total}`));
    expect(head.contains(screen.getByTestId('track-list-all'))).toBe(true);
  });
});

describe('Ô số kéo được và nút ↺ (D-57)', () => {
  it('kéo lên tăng, kéo xuống giảm theo phạm vi mềm; nhấp không kéo thì vào chế độ gõ; chạm thì không kéo', () => {
    let v = 0.5;
    const r = wrap(<NumberField label="Độ đục" value={v} range={[0, 1]} spec={{ min: 0, max: 1, step: 0.05 }} onChange={(n) => (v = n)} />);
    const box = screen.getByRole('spinbutton', { name: 'Độ đục' });
    box.setPointerCapture = () => {};
    fireEvent.pointerDown(box, { button: 0, pointerId: 1, pointerType: 'mouse', clientX: 50, clientY: 100 });
    fireEvent.pointerMove(box, { pointerId: 1, clientX: 50, clientY: 80 }); // lên 20 px = 2 bước
    expect(v).toBe(0.6);
    fireEvent.pointerMove(box, { pointerId: 1, clientX: 50, clientY: 130 }); // xuống 30 px so với lúc bắt đầu
    expect(v).toBe(0.35);
    fireEvent.pointerUp(box, { pointerId: 1 });
    expect(document.activeElement).not.toBe(box);
    r.rerender(<I18nProvider><NumberField label="Độ đục" value={v} range={[0, 1]} spec={{ min: 0, max: 1, step: 0.05 }} onChange={(n) => (v = n)} /></I18nProvider>);
    fireEvent.pointerDown(box, { button: 0, pointerId: 2, pointerType: 'mouse', clientX: 50, clientY: 100 });
    fireEvent.pointerUp(box, { pointerId: 2 });
    expect(document.activeElement).toBe(box);
  });
  it('↺ chỉ hiện khi khác giá trị bộ dựng sẵn và đưa đúng về đó', () => {
    let st = defaultStyleConfig();
    const ref = { ...st.base };
    const props = () => ({ style: st, keyboard: { ...DEFAULT_KEYBOARD_STYLE }, onStyle: (n: any) => (st = n), onKeyboard: () => {}, reference: ref, advanced: true });
    const v = wrap(<StylePanel {...props()} />);
    expect(screen.queryByRole('button', { name: /(Reset|Đưa) (Opacity|Độ đục)/ })).toBeNull();
    typeIn(screen.getByRole('spinbutton', { name: /^(Opacity|Độ đục(?! khi))/ }), '0.3');
    v.rerender(<I18nProvider><StylePanel {...props()} /></I18nProvider>);
    fireEvent.click(screen.getByRole('button', { name: /(Reset|Đưa) (Opacity|Độ đục)/ }));
    expect(st.base.opacity).toBe(ref.opacity);
  });
});
describe('Phát sáng động (REQ-GRAPHICS-17)', () => {
  it('mặc định đều nhau; chọn "động khi chạm" hiện nguồn, chọn automation hiện lane', () => {
    let st = defaultStyleConfig();
    const props = () => ({ style: st, keyboard: { ...DEFAULT_KEYBOARD_STYLE }, onStyle: (n: any) => (st = n), onKeyboard: () => {}, lanes: ['volume'] });
    const v = wrap(<StylePanel {...props()} />);
    expect(st.base.glowMode).toBe('uniform');
    expect(screen.queryByRole('combobox', { name: /Driven by|Theo/ })).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: /Dynamic|Động/ })); expect(st.base.glowMode).toBe('dynamic');
    v.rerender(<I18nProvider><StylePanel {...props()} /></I18nProvider>);
    fireEvent.change(screen.getByRole('combobox', { name: /Driven by|Theo/ }), { target: { value: 'automation' } });
    expect(st.base.glowSource).toBe('automation');
    v.rerender(<I18nProvider><StylePanel {...props()} /></I18nProvider>);
    expect(screen.getByRole('combobox', { name: /^Lane/ })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: /Driven by|Theo/ }), { target: { value: 'pan' } });
    v.rerender(<I18nProvider><StylePanel {...props()} /></I18nProvider>);
    fireEvent.change(screen.getByRole('combobox', { name: /Pan reading|Cách đọc pan/ }), { target: { value: 'spread' } });
    expect(st.base.glowPanMode).toBe('spread');
  });
});
function ThemeHarness() { const [p, set] = useTheme(); return <><ThemeToggle pref={p} onChange={set} /><AppearanceSettings pref={p} onChange={set} /></>; }
describe('Giao diện ứng dụng', () => {
  it('Settings đổi sáng/tối và bảng màu áp ngay lên <html> và lưu (REQ-UI-10); nút ở thanh trên đổi sáng/tối', () => {
    localStorage.clear();
    wrap(<ThemeHarness />);
    const root = document.documentElement;
    expect(root.dataset.theme).toBe('dark'); expect(root.dataset.palette).toBe('signal');
    fireEvent.click(screen.getByRole('radio', { name: /^(Light|Sáng)$/ }));
    fireEvent.click(screen.getByRole('radio', { name: /Riso/ }));
    expect(root.dataset.theme).toBe('light'); expect(root.dataset.palette).toBe('riso');
    expect(JSON.parse(localStorage.getItem('dawviz.prefs.v1.theme') ?? '{}')).toEqual({ mode: 'light', palette: 'riso' });
    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(root.dataset.theme).toBe('dark');
  });
});
describe('Notices', () => {
  it('cảnh báo gộp thành một dòng thu gọn; lỗi hiện riêng', () => {
    wrap(<Notices problems={[{ kind: 'warning', code: 'W1', text: 'A' }, { kind: 'warning', code: 'W2', text: 'B' }, { kind: 'error', code: 'E', text: 'Lỗi E' }]} />);
    expect(screen.getByTestId('notices-warnings').textContent).toMatch(/2/);
    expect(screen.getByTestId('notices-warnings')).not.toHaveAttribute('open');
    expect(screen.getByRole('alert').textContent).toMatch(/Lỗi E/);
  });
});
describe('NumberField', () => {
  it('giá trị không đọc được: báo bằng chữ qua aria-describedby, rời ô thì nói đã giữ giá trị cũ (WCAG 1.4.1)', () => {
    let v = 0.5;
    wrap(<NumberField label="Độ đục" value={v} spec={{ min: 0, max: 1, step: 0.05 }} onChange={(x) => (v = x)} />);
    const input = screen.getByRole('spinbutton', { name: 'Độ đục' });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'abc' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const msg = document.getElementById(input.getAttribute('aria-describedby')!)!;
    expect(msg.textContent).toMatch(/1920\/2/);
    fireEvent.blur(input);
    expect(v).toBe(0.5);
    expect((input as HTMLInputElement).value).toBe('0.50');
    expect(msg.textContent).toMatch(/(Kept the previous value|Đã giữ giá trị cũ)/);
    fireEvent.change(input, { target: { value: '0.7' } });
    expect(input).not.toHaveAttribute('aria-describedby');
  });
});

import { FileDrop } from '../src/components/FileDrop.tsx';
import { isTypingTarget, spaceBelongsToTransport } from '../src/lib/a11y.ts';
import { bindTransportKeys } from '../src/lib/transportKeys.ts';
import { useEffect, useRef, useState } from 'react';
describe('Sau critique T-70', () => {
  it('nhóm radio: một điểm Tab, phím mũi tên chuyển và chọn (WAI-ARIA)', () => {
    let picked = 'paper';
    const v = wrap(<VideoStyles value={picked} edited={false} onPick={(id) => (picked = id)} />);
    const radios = screen.getAllByRole('radio');
    expect(radios.filter((r) => r.tabIndex === 0)).toHaveLength(1);
    expect(radios[0]).toHaveAttribute('aria-checked', 'true'); // Paper là phong cách đầu và mặc định (D-51)
    fireEvent.keyDown(radios[0], { key: 'ArrowDown' });
    expect(picked).toBe('default');
    fireEvent.keyDown(radios[0], { key: 'End' });
    expect(picked).toBe('default');
    v.unmount();
  });
  it('màn đầu tiên nói rõ FL Studio thả thẳng .flp (D-62), không dùng chữ mono', () => {
    wrap(<FileDrop onPick={() => {}} busy={false} />);
    expect(screen.getByTestId('file-drop').textContent).toMatch(/FL Studio/);
    expect(screen.getByTestId('file-drop').querySelector('.font-mono')).toBeNull();
  });
  it('phím tắt toàn cục không nuốt phím khi đang gõ hoặc ở điều khiển', () => {
    const input = document.createElement('input'), btn = document.createElement('button'), div = document.createElement('div');
    expect(isTypingTarget(input)).toBe(true); expect(isTypingTarget(btn)).toBe(true); expect(isTypingTarget(div)).toBe(false);
  });
});

describe('Space làm phím phát/dừng (critique P1)', () => {
  const trs = [0, 1].map((i) => ({ id: `t${i}`, index: i, name: `Track ${i}`, color: '#4aa8f5', isMuted: false, isVisible: true, pitchRange: { min: 60, max: 72 }, notes: [] })) as any[];
  const cfg = Object.fromEntries(trs.map((t) => [t.id, { ...DEFAULT_BRIGHTNESS }]));
  let pb: ReturnType<typeof createPlayback>;
  /** `keyboardFocus`: giả lập kết quả `:focus-visible` (jsdom không có heuristic chuột/bàn phím của trình duyệt). */
  function Harness({ keyboardFocus }: { keyboardFocus: boolean }) {
    const [solo, setSolo] = useState<ReadonlySet<string>>(new Set());
    const playback = useRef(createPlayback({ request: () => 1, cancel: () => {}, now: () => 0 })).current;
    pb = playback;
    useEffect(() => { playback.reset(10); return bindTransportKeys(window, playback, () => keyboardFocus); }, [playback, keyboardFocus]);
    return <TrackPanel tracks={trs} config={cfg} overrides={{}} onChange={() => {}} onStyle={() => {}} layout={{ mode: 'list', columns: 'auto' }}
      view={{ hidden: new Set(), solo }} onToggleSolo={(id) => setSolo((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; })} onToggleHidden={() => {}} />;
  }
  const soloBtn = () => screen.getByRole('button', { name: /Solo Track 0/ });
  /** Nhấn Space như trình duyệt: keydown → (nếu chưa chặn) keyup rồi click lên nút đang focus. */
  const pressSpace = (el: Element) => {
    const notPrevented = fireEvent.keyDown(el, { code: 'Space', key: ' ' });
    const upOk = fireEvent.keyUp(el, { code: 'Space', key: ' ' });
    if (notPrevented && upOk && el instanceof HTMLButtonElement) fireEvent.click(el);
    return notPrevented;
  };

  it('bấm CHUỘT vào S rồi Space: phát nhạc và GIỮ solo (không bấm lại nút)', () => {
    wrap(<Harness keyboardFocus={false} />);
    const b = soloBtn();
    fireEvent.mouseDown(b); b.focus(); fireEvent.click(b);          // chuột: bật solo
    expect(b).toHaveAttribute('aria-pressed', 'true');
    expect(pb.get().playing).toBe(false);
    expect(pressSpace(b)).toBe(false);                               // keydown bị chặn
    expect(pb.get().playing).toBe(true);
    expect(b).toHaveAttribute('aria-pressed', 'true');               // solo còn nguyên
    pressSpace(b);
    expect(pb.get().playing).toBe(false);
  });

  it('Tab tới S rồi Space: bấm nút như chuẩn (solo bật/tắt), không đụng thanh phát', () => {
    wrap(<Harness keyboardFocus />);
    const b = soloBtn(); b.focus();
    expect(b).toHaveAttribute('aria-pressed', 'false');
    expect(pressSpace(b)).toBe(true);                                // không chặn
    expect(b).toHaveAttribute('aria-pressed', 'true');
    pressSpace(b);
    expect(b).toHaveAttribute('aria-pressed', 'false');
    expect(pb.get().playing).toBe(false);
  });

  it('ô gõ chữ giữ nguyên Space; thân trang (không focus gì) thì phát/dừng; giữ phím không bật/tắt liên tục', () => {
    wrap(<><Harness keyboardFocus={false} /><NumberField label="Độ đục" value={0.5} spec={{ min: 0, max: 1, step: 0.05 }} onChange={() => {}} /></>);
    const box = screen.getByRole('spinbutton', { name: 'Độ đục' }); act(() => box.focus());
    expect(fireEvent.keyDown(box, { code: 'Space', key: ' ' })).toBe(true);
    expect(pb.get().playing).toBe(false);
    expect(fireEvent.keyDown(document.body, { code: 'Space', key: ' ' })).toBe(false);
    expect(pb.get().playing).toBe(true);
    fireEvent.keyDown(document.body, { code: 'Space', key: ' ', repeat: true });
    expect(pb.get().playing).toBe(true);
  });

  it('spaceBelongsToTransport: radio/thẻ/ô đánh dấu theo cùng luật với nút; select và ô gõ không bao giờ', () => {
    const mk = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild as HTMLElement; };
    const radio = mk('<button role="radio" aria-checked="true"></button>'), tab = mk('<button role="tab"></button>');
    const check = mk('<input type="checkbox">'), sel = mk('<select></select>'), text = mk('<input type="text">'), range = mk('<input type="range">');
    for (const el of [radio, tab, check]) {
      expect(spaceBelongsToTransport(el, () => false)).toBe(true);   // focus bằng chuột
      expect(spaceBelongsToTransport(el, () => true)).toBe(false);   // focus bằng bàn phím
    }
    for (const el of [sel, text]) { expect(spaceBelongsToTransport(el, () => false)).toBe(false); expect(spaceBelongsToTransport(el, () => true)).toBe(false); }
    expect(spaceBelongsToTransport(range, () => true)).toBe(true);   // Space không làm gì trên thanh trượt
    expect(spaceBelongsToTransport(null)).toBe(true);
  });
});

describe('TextPanel (T-72)', () => {
  const chord = () => PAPER_SCENE.widgets.find((w) => w.type === 'CHORD_DETECTION')!;
  it('Cơ bản: đổi cỡ thành ghi đè; ↺ bỏ ghi đè; chọn dòng chữ khác; căn lề là thuộc tính widget', () => {
    const calls: [string, unknown, string][] = []; const props: Record<string, unknown>[] = [];
    let w = chord();
    const ui = (adv = false) => <TextPanel widget={w} styles={PAPER_SCENE.textStyles!} advanced={adv} onRef={(f, r, p) => calls.push([f, r, p])} onStyles={() => {}} onProps={(p) => props.push(p)} />;
    const v = wrap(ui());
    typeIn(screen.getByRole('spinbutton', { name: /^(Size|Cỡ)$/ }), '48');
    expect(calls.at(-1)).toEqual(['nameStyle', { styleId: 'heading', size: 48 }, 'size']);
    expect(screen.getByTestId('text-style-bar')).toBeTruthy(); // Cơ bản vẫn có thanh Kiểu (T-126)
    w = { ...w, properties: { ...(w.properties as object), nameStyle: { styleId: 'heading', size: 48 } } };
    v.rerender(<I18nProvider>{ui()}</I18nProvider>);
    fireEvent.click(screen.getByTestId('text-size').querySelector('[data-testid="reset"]')!);
    expect(calls.at(-1)).toEqual(['nameStyle', { styleId: 'heading' }, 'size']);
    fireEvent.click(screen.getByRole('radio', { name: /^(Left|Trái)$/ }));
    expect(props.at(-1)).toEqual({ align: 'left' });
    fireEvent.change(screen.getByTestId('text-slot'), { target: { value: 'bassStyle' } });
    expect(screen.queryByTestId('text-styleId')).toBeNull(); // đoạn: không chọn kiểu riêng, theo dòng
    typeIn(screen.getByRole('spinbutton', { name: /^(Size|Cỡ)$/ }), '20');
    expect(calls.at(-1)).toEqual(['bassStyle', { size: 20 }, 'size']);
  });
  it('Nâng cao: bật đổ bóng, Lưu thành kiểu mới gửi bộ kiểu có kiểu mới', () => {
    const calls: unknown[][] = []; const saves: unknown[][] = [];
    const w = { ...chord(), properties: { ...(chord().properties as object), nameStyle: { styleId: 'heading', italic: true } } };
    wrap(<TextPanel widget={w} styles={PAPER_SCENE.textStyles!} advanced onRef={(...a) => calls.push(a)} onStyles={(...a) => saves.push(a)} onProps={() => {}} />);
    fireEvent.click(screen.getByRole('checkbox', { name: /^(Drop shadow|Đổ bóng)$/ }));
    expect(calls.at(-1)).toEqual(['nameStyle', { styleId: 'heading', italic: true, shadow: { enabled: true } }, 'shadow.enabled']);
    fireEvent.click(screen.getByTestId('text-style-menu'));
    fireEvent.click(screen.getByTestId('text-save-style'));
    fireEvent.change(screen.getByTestId('text-new-name'), { target: { value: 'Hợp âm nghiêng' } });
    fireEvent.keyDown(screen.getByTestId('text-new-name'), { key: 'Enter' });
    const [set, field, ref, kind] = saves.at(-1) as [Record<string, { italic: boolean; name: string }>, string, unknown, string];
    expect([field, ref, kind, set['hop-am-nghieng'].italic, set['hop-am-nghieng'].name]).toEqual(['nameStyle', { styleId: 'hop-am-nghieng' }, 'save', true, 'Hợp âm nghiêng']);
  });
});

describe('ExportDialog (T-09)', () => {
  const ast = synthAst();
  const derived = { index: {}, brightness: {} } as never;
  /** Mở hộp thoại rồi chờ các dò khả năng bất đồng bộ (VP9 alpha, bộ mã hoá, khoá xuất) cập nhật xong, để không có cập nhật nào nằm ngoài act. */
  const open = async () => { const r = wrap(<ExportDialog scene={PAPER_SCENE} ast={ast} derived={derived} audio={null} offsetMs={0} projectSec={30} fileName="Song.rpp" onClose={() => {}} />); await act(async () => { await new Promise((res) => setTimeout(res, 0)); }); return r; };

  it('hiện kích thước thực, số khung và dung lượng; đổi cỡ/FPS cập nhật ngay', async () => {
    await open();
    const sum = () => screen.getByTestId('export-summary').textContent ?? '';
    expect(sum()).toMatch(/1920.1080.*30 fps.*0:32.*960/); // (30 + 2) s × 30 fps
    fireEvent.change(screen.getByLabelText(/Size|Kích thước/), { target: { value: '720' } });
    fireEvent.change(screen.getByLabelText(/Frame rate|Số khung/), { target: { value: '60' } });
    expect(sum()).toMatch(/1280.720.*60 fps.*1[.,]920/);
  });

  it('T-55: chuỗi PNG trong suốt — ẩn chất lượng/codec, hiện số ảnh và dung lượng ước tính; không cần bộ mã hoá video', async () => {
    await open();
    fireEvent.click(screen.getByTestId('export-kind-png'));
    expect(screen.queryByLabelText(/Quality|Chất lượng/)).toBeNull();
    expect(screen.getByTestId('export-png-summary').textContent).toMatch(/960/); // (30 + 2) s × 30 fps ảnh
    expect(screen.getByTestId('export-png-wav')).toBeDisabled(); // chưa có âm thanh
    expect(screen.getByTestId('export-start')).not.toBeDisabled(); // jsdom không có WebCodecs vẫn xuất PNG được
    expect(await screen.findByTestId('export-vp9-alpha')).toHaveTextContent(/cannot|không/);
  });

  it('trình duyệt không có WebCodecs: báo ERR_NO_SUPPORTED_ENCODER và khoá nút Bắt đầu', async () => {
    await open();
    expect(await screen.findByRole('alert')).toHaveTextContent(/can't encode video|không mã hoá được video/);
    expect(screen.getByTestId('export-start')).toBeDisabled();
  });

  it('Nâng cao: ba ô phụ thuộc nhau (định dạng → codec video → codec âm thanh), chỉ liệt kê codec hợp lệ và máy hỗ trợ; Cơ bản không có ba ô', async () => {
    const g = globalThis as Record<string, unknown>, old = [g.VideoEncoder, g.AudioEncoder];
    g.VideoEncoder = { isConfigSupported: async (c: { codec: string }) => ({ supported: c.codec.startsWith('avc1') || c.codec.startsWith('vp0') }) };
    g.AudioEncoder = { isConfigSupported: async (c: { codec: string }) => ({ supported: c.codec === 'opus' }) };
    try {
      const mk = (advanced: boolean) => wrap(<ExportDialog scene={PAPER_SCENE} ast={ast} derived={derived} audio={null} offsetMs={0} projectSec={30} fileName="Song.rpp" advanced={advanced} onClose={() => {}} />);
      const basic = mk(false);
      expect(await screen.findByText(/MP4 · H\.264/)).toBeInTheDocument();
      expect(screen.queryByTestId('export-format-pickers')).toBeNull();
      basic.unmount();
      mk(true);
      const pickers = await screen.findByTestId('export-format-pickers');
      const opts = (el: HTMLElement) => [...el.querySelectorAll('option')].map((o) => o.textContent);
      const container = screen.getByLabelText(/File format|Định dạng tệp/), video = screen.getByLabelText(/Video codec|Codec video/);
      expect(opts(container)).toEqual(['MP4', 'WebM', 'MOV', 'MKV']);
      expect(opts(video)).toEqual(['H.264', 'VP9']);
      fireEvent.change(container, { target: { value: 'webm' } });
      expect(opts(screen.getByLabelText(/Video codec|Codec video/))).toEqual(['VP9']);
      expect(screen.getByLabelText(/Audio codec|Codec âm thanh/)).toBeDisabled(); // dự án không có âm thanh
      expect(pickers).toBeInTheDocument();
    } finally { g.VideoEncoder = old[0]; g.AudioEncoder = old[1]; }
  });

  it('T-09 D-26: kích thước tuỳ ý rộng × cao, giữ tỉ lệ thì ô kia tự tính; tắt giữ tỉ lệ khác tỉ lệ khung thì báo viền; quá nhỏ thì khoá Bắt đầu', async () => {
    await open();
    fireEvent.click(screen.getByTestId('export-kind-png')); // không cần WebCodecs
    fireEvent.change(screen.getByLabelText(/^(Size|Kích thước)$/), { target: { value: 'custom' } });
    const W = () => screen.getByRole('spinbutton', { name: /^(Width|Rộng)$/ }), H = () => screen.getByRole('spinbutton', { name: /^(Height|Cao)$/ });
    typeIn(W(), '1280');
    expect(H()).toHaveAttribute('aria-valuenow', '720'); // khung 16:9 (PAPER_SCENE)
    expect(screen.getByTestId('export-png-summary').textContent).toMatch(/960/);
    expect(screen.queryByTestId('export-notes')).toBeNull();
    fireEvent.click(screen.getByTestId('export-keep-ratio'));
    typeIn(H(), '801'); // số lẻ làm chẵn xuống; 1280×800 khác tỉ lệ khung 16:9
    expect(W()).toHaveAttribute('aria-valuenow', '1280');
    expect(screen.getByTestId('export-filename').textContent).toMatch(/Song_1280x800_30fps_000001\.png|Song_1280x800_30fps\.zip/);
    expect(screen.getByTestId('export-notes').textContent).toMatch(/background colour|màu nền/);
    expect(screen.getByTestId('export-notes').textContent).toMatch(/even|chẵn/);
    typeIn(H(), '100');
    expect(screen.getByTestId('export-blockers').textContent).toMatch(/128/);
    expect(screen.getByTestId('export-start')).toBeDisabled();
  });

  it('T-09: xuất một đoạn Start→End — số khung, thời lượng, tên tệp theo đoạn; kết thúc trước bắt đầu thì khoá Bắt đầu', async () => {
    await open();
    fireEvent.click(screen.getByTestId('export-kind-png'));
    expect(screen.queryByTestId('export-range-fields')).toBeNull();
    fireEvent.click(screen.getByTestId('export-range-part'));
    const start = screen.getByTestId('export-range-start') as HTMLInputElement, end = screen.getByTestId('export-range-end') as HTMLInputElement;
    expect(end.value).toBe('0:32'); // mặc định tới hết bài (30 s + 2 s)
    fireEvent.change(start, { target: { value: '10' } }); fireEvent.blur(start);
    fireEvent.change(end, { target: { value: '0:20' } }); fireEvent.blur(end);
    expect(screen.getByTestId('export-png-summary').textContent).toMatch(/^300\b/); // 10 s × 30 fps
    expect(screen.getByTestId('export-filename').textContent).toMatch(/Song_1920x1080_30fps_0m10s-0m20s/);
    fireEvent.change(end, { target: { value: '5' } }); fireEvent.blur(end);
    expect(screen.getByTestId('export-blockers').textContent).toMatch(/after the start|sau điểm bắt đầu/);
    expect(screen.getByTestId('export-start')).toBeDisabled();
    fireEvent.click(screen.getByTestId('export-range-all'));
    expect(screen.queryByTestId('export-blockers')).toBeNull();
  });

  it('T-55: chọn lớp cho lần xuất — có ở Chuỗi PNG (cả Cơ bản), mặc định mọi lớp; bỏ hết thì khoá Bắt đầu; Video ở Cơ bản không có', async () => {
    const { createWidget } = await import('@dawviz/render-core');
    const scene = { ...PAPER_SCENE, widgets: [...PAPER_SCENE.widgets, createWidget(PAPER_SCENE, 'TEXT')] };
    wrap(<ExportDialog scene={scene} ast={ast} derived={derived} audio={null} offsetMs={0} projectSec={30} fileName="Song.rpp" onClose={() => {}} layerName={(id) => `L:${id}`} />);
    await act(async () => { await new Promise((res) => setTimeout(res, 0)); });
    expect(screen.queryByTestId('export-layers')).toBeNull();
    fireEvent.click(screen.getByTestId('export-kind-png'));
    const box = screen.getByTestId('export-layers');
    const ticks = [...box.querySelectorAll<HTMLElement>('[role="checkbox"]')];
    expect(ticks.length).toBe(scene.widgets.length);
    expect(ticks.every((t) => t.getAttribute('aria-checked') === 'true')).toBe(true);
    expect(screen.getByTestId('export-layers-all')).toBeDisabled(); // đã chọn hết: tắt nhưng không làm mờ bằng opacity (AA)
    expect(screen.getByTestId('export-layers-all').className).not.toMatch(/opacity/);
    expect(box.textContent).toMatch(new RegExp(`L:${scene.widgets[0].id}`));
    ticks.forEach((t) => fireEvent.click(t));
    expect(screen.getByTestId('export-blockers').textContent).toMatch(/at least one layer|ít nhất một lớp/);
    expect(screen.getByTestId('export-start')).toBeDisabled();
    fireEvent.click(screen.getByTestId('export-layers-all'));
    expect(screen.queryByTestId('export-blockers')).toBeNull();
  });

  it('kéo qua các ô tick lớp: ô đầu đảo, mọi ô kéo qua nhận cùng giá trị; ở cả Video (Nâng cao) và Chuỗi PNG; bàn phím vẫn bật/tắt từng ô', async () => {
    const { createWidget } = await import('@dawviz/render-core');
    let scene = PAPER_SCENE;
    for (let i = 0; i < 3; i++) scene = { ...scene, widgets: [...scene.widgets, createWidget(scene, 'TEXT')] };
    wrap(<ExportDialog scene={scene} ast={ast} derived={derived} audio={null} offsetMs={0} projectSec={30} fileName="Song.rpp" advanced onClose={() => {}} />);
    await act(async () => { await new Promise((res) => setTimeout(res, 0)); });
    const ids = [...scene.widgets].sort((a, b) => b.zIndex - a.zIndex).map((w) => w.id);
    const tick = (i: number) => screen.getByTestId(`export-layer-${ids[i]}`);
    const on = () => ids.map((_, i) => tick(i).getAttribute('aria-checked') === 'true');
    const orig = (document as { elementFromPoint?: unknown }).elementFromPoint;
    (document as { elementFromPoint: (x: number, y: number) => Element | null }).elementFromPoint = (_x, y) => tick(Math.min(ids.length - 1, Math.floor(y / 24)));
    try {
      for (const kind of ['video', 'png'] as const) {
        fireEvent.click(screen.getByTestId(`export-kind-${kind}`));
        expect(on().every(Boolean)).toBe(true);
        // Bỏ chọn ô 1..2 bằng một lần kéo (y 24 → 60).
        fireEvent.pointerDown(tick(1), { button: 0, isPrimary: true, clientX: 0, clientY: 30 });
        fireEvent.pointerMove(window, { clientX: 0, clientY: 60 });
        fireEvent.pointerUp(window);
        fireEvent.click(tick(1), { detail: 1 }); // chuột: pointerdown đã xử lý, click không đảo lần nữa
        expect(on()).toEqual(ids.map((_, i) => i !== 1 && i !== 2));
        // Kéo bắt đầu từ ô đang bỏ: đích = chọn, ô đã chọn kéo qua giữ nguyên.
        fireEvent.pointerDown(tick(2), { button: 0, isPrimary: true, clientX: 0, clientY: 50 });
        fireEvent.pointerMove(window, { clientX: 0, clientY: 0 });
        fireEvent.pointerUp(window);
        expect(on().every(Boolean)).toBe(true);
        // Bàn phím (detail 0): đảo đúng một ô.
        fireEvent.click(tick(0), { detail: 0 });
        expect(on()).toEqual(ids.map((_, i) => i !== 0));
        fireEvent.click(screen.getByTestId('export-layers-all'));
        expect(on().every(Boolean)).toBe(true);
      }
    } finally { (document as { elementFromPoint?: unknown }).elementFromPoint = orig; }
  });

  it('Esc đóng hộp thoại khi chưa xuất', async () => {
    let closed = 0;
    wrap(<ExportDialog scene={PAPER_SCENE} ast={ast} derived={derived} audio={null} offsetMs={0} projectSec={30} fileName="a.rpp" onClose={() => { closed++; }} />);
    await act(async () => { await new Promise((res) => setTimeout(res, 0)); });
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(closed).toBe(1);
  });
});

describe('Độ trễ thiết bị (T-82)', () => {
  /** Bộ đo giả: ghi các lần gõ; `finish` cho `poll()` trả kết quả ở lần gọi kế. */
  function fake(result: ReturnType<typeof summarize>) {
    const f = { taps: [] as number[], aborted: false, done: false, phase: 'idle' as CalStatus['phase'] };
    const cal: Calibration = {
      async start() { f.phase = 'running'; }, tap(ms) { f.taps.push(ms); return true; },
      status: () => ({ phase: f.phase, bar: 2, taps: f.taps.length }),
      poll: () => { if (!f.done) return null; f.phase = 'done'; return result; }, result: () => null, abort() { f.aborted = true; f.phase = 'idle'; },
    };
    return { f, cal };
  }
  function host(initial: DevicePrefs, make: () => Calibration) {
    let prefs = initial; const calls: DevicePrefs[] = [];
    const ui = () => <DeviceLatency prefs={prefs} onChange={(p) => { prefs = p; calls.push(p); view.rerender(<I18nProvider>{ui()}</I18nProvider>); }} makeCalibration={make} />;
    const view = render(<I18nProvider>{ui()}</I18nProvider>);
    return { get prefs() { return prefs; }, calls };
  }
  const OK = summarize([18, 20, 22, 21]);

  it('đo xong thì lưu thành thiết bị mới có tên; thiết bị đó thành thiết bị đang chọn', async () => {
    const { f, cal } = fake(OK); const h = host(DEFAULT_DEVICE_PREFS, () => cal);
    fireEvent.click(screen.getByTestId('latency-start'));
    await screen.findByTestId('latency-pad');
    fireEvent.pointerDown(screen.getByTestId('latency-pad')); expect(f.taps).toHaveLength(1);
    f.done = true;
    await screen.findByTestId('latency-result', undefined, { timeout: 2000 });
    fireEvent.change(screen.getByTestId('latency-name'), { target: { value: 'Tai nghe' } });
    fireEvent.click(screen.getByTestId('latency-save'));
    await waitFor(() => expect(h.prefs.profiles).toHaveLength(1));
    expect(h.prefs.profiles[0]).toMatchObject({ name: 'Tai nghe', offsetMs: 21 }); expect(h.prefs.activeId).toBe(h.prefs.profiles[0].id);
    expect(screen.queryByTestId('latency-result')).toBeNull();
  });

  it('kết quả không ổn định hoặc thiếu lần đo: có cảnh báo; thiếu lần đo thì không cho lưu', async () => {
    const few = fake(summarize([10, null, null, 12])); host(DEFAULT_DEVICE_PREFS, () => few.cal);
    fireEvent.click(screen.getByTestId('latency-start')); await screen.findByTestId('latency-pad'); few.f.done = true;
    const r = await screen.findByTestId('latency-result', undefined, { timeout: 2000 });
    expect(r.textContent).toMatch(/2.*4/); expect(screen.queryByTestId('latency-save')).toBeNull();
  });

  it('có thiết bị đang chọn: kết quả cập nhật chính thiết bị đó (thay hẳn, không cộng dồn)', async () => {
    const start = addProfile(DEFAULT_DEVICE_PREFS, 'Loa', 100, 'a')!;
    const { f, cal } = fake(OK); const h = host(start, () => cal);
    fireEvent.click(screen.getByTestId('latency-start')); await screen.findByTestId('latency-pad'); f.done = true;
    await screen.findByTestId('latency-result', undefined, { timeout: 2000 });
    fireEvent.click(screen.getByTestId('latency-apply'));
    await waitFor(() => expect(h.prefs.profiles[0].offsetMs).toBe(21)); expect(h.prefs.profiles).toHaveLength(1);
  });

  it('huỷ giữa chừng: dừng bộ đo, không đổi gì', async () => {
    const { f, cal } = fake(OK); const h = host(DEFAULT_DEVICE_PREFS, () => cal);
    fireEvent.click(screen.getByTestId('latency-start')); await screen.findByTestId('latency-pad');
    fireEvent.click(screen.getByTestId('latency-cancel'));
    expect(f.aborted).toBe(true); expect(screen.queryByTestId('latency-run')).toBeNull(); expect(h.calls).toHaveLength(0);
  });

  it('sửa tên và độ lệch bằng tay; chọn "Tự động" thì ẩn mục sửa; xoá thiết bị', () => {
    const start = addProfile(DEFAULT_DEVICE_PREFS, 'Loa', 100, 'a')!;
    const h = host(start, () => fake(OK).cal);
    const off = screen.getByRole('spinbutton', { name: /^(Offset|Độ lệch)/ }) as HTMLInputElement;
    typeIn(off, '55'); expect(h.prefs.profiles[0].offsetMs).toBe(55);
    const name = screen.getByTestId('device-name') as HTMLInputElement; fireEvent.change(name, { target: { value: 'Loa bàn' } }); fireEvent.blur(name);
    expect(h.prefs.profiles[0].name).toBe('Loa bàn');
    fireEvent.change(screen.getByTestId('device-select'), { target: { value: '' } });
    expect(h.prefs.activeId).toBeNull(); expect(screen.queryByTestId('device-edit')).toBeNull();
    fireEvent.change(screen.getByTestId('device-select'), { target: { value: 'a' } });
    fireEvent.click(screen.getByTestId('device-delete')); expect(h.prefs.profiles).toHaveLength(0);
  });

  it('mở tệp thiết bị: hợp lệ thì thêm; hỏng thì báo lý do đã dịch', async () => {
    const h = host(DEFAULT_DEVICE_PREFS, () => fake(OK).cal);
    const input = screen.getByTestId('device-file');
    await act(async () => { fireEvent.change(input, { target: { files: [new File([serializeProfile({ name: 'Tai nghe BT', offsetMs: 170 })], 'a.json')] } }); });
    await waitFor(() => expect(h.prefs.profiles).toHaveLength(1)); expect(h.prefs.profiles[0]).toMatchObject({ name: 'Tai nghe BT', offsetMs: 170 });
    await act(async () => { fireEvent.change(input, { target: { files: [new File(['{ không phải json'], 'b.json')] } }); });
    await waitFor(() => expect(screen.getByTestId('latency-note').textContent).toMatch(/(damaged|hỏng)/i)); expect(h.prefs.profiles).toHaveLength(1);
  });
});

describe('Ảnh nền (T-21)', () => {
  const mount = (state: { name: string | null; busy: boolean; error: string | null }, spec?: { fit: 'COVER' | 'CONTAIN' | 'STRETCH'; opacity: number; dim: number }) => {
    const calls = { pick: [] as File[], removed: 0, spec: [] as object[] };
    wrap(<BackgroundSection n={4} state={state} spec={spec} onPick={(f) => calls.pick.push(f)} onRemove={() => { calls.removed++; }} onSpec={(p) => calls.spec.push(p)} />);
    return calls;
  };
  it('chưa có ảnh: chỉ có nút chọn ảnh; chọn tệp gọi onPick; chưa hiện cách đặt', () => {
    const c = mount({ name: null, busy: false, error: null });
    expect(screen.queryByTestId('bg-fit')).toBeNull(); expect(screen.queryByTestId('bg-remove')).toBeNull();
    const f = new File(['x'], 'a.png'); fireEvent.change(screen.getByTestId('bg-input'), { target: { files: [f] } });
    expect(c.pick).toEqual([f]);
  });
  it('có ảnh: hiện tên, cách đặt, độ đục, làm tối; đổi cách đặt/độ đục/làm tối gửi bản vá; bỏ ảnh', () => {
    const c = mount({ name: 'nen.jpg', busy: false, error: null });
    expect(screen.getByTestId('bg-name').textContent).toBe('nen.jpg');
    fireEvent.click(screen.getByTestId('bg-fit-CONTAIN')); expect(c.spec.at(-1)).toEqual({ fit: 'CONTAIN' });
    typeIn(screen.getByRole('spinbutton', { name: /^(Darken|Làm tối)$/ }), '40'); expect(c.spec.at(-1)).toEqual({ dim: 0.4 });
    typeIn(screen.getByRole('spinbutton', { name: /^(Opacity|Độ đục)$/ }), '75'); expect(c.spec.at(-1)).toEqual({ opacity: 0.75 });
    fireEvent.click(screen.getByTestId('bg-remove')); expect(c.removed).toBe(1);
  });
  it('lỗi: báo bằng chữ đã dịch theo mã', () => {
    mount({ name: null, busy: false, error: 'ERR_ASSET_TOO_LARGE' });
    expect(screen.getByTestId('bg-error').textContent).toMatch(/(20 MB)/);
  });
});

describe('AspectSwitch', () => {
  it('đánh dấu tỉ lệ hiện tại, bấm tỉ lệ khác gọi onChange; kích thước tuỳ biến thì không ô nào được chọn nhưng vẫn Tab vào được', () => {
    const calls: string[] = [];
    const v = wrap(<AspectSwitch value="1:1" onChange={(a) => calls.push(a)} />);
    expect(screen.getByTestId('aspect-1:1')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('aspect-9:16')).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(screen.getByTestId('aspect-9:16'));
    expect(calls).toEqual(['9:16']);
    v.rerender(<I18nProvider><AspectSwitch value="1000:700" onChange={() => {}} /></I18nProvider>);
    expect(['9:16', '1:1', '16:9'].map((a) => screen.getByTestId(`aspect-${a}`).getAttribute('aria-checked'))).toEqual(['false', 'false', 'false']);
    expect(screen.getByTestId('aspect-9:16')).toHaveAttribute('tabindex', '0');
  });
});

describe('Panel đổi cỡ và mục thu gọn (Editor)', () => {
  it('Splitter: phím mũi tên đổi 8 px (Shift 32) theo chiều lớn lên, Home/End, Enter thu gọn, nhấp đúp về mặc định', async () => {
    const { Splitter } = await import('../src/components/Splitter.tsx');
    const calls: number[] = []; let toggled = 0, reset = 0;
    render(<Splitter axis="x" grow={-1} label="Đổi cỡ" value={300} min={200} max={500} controls="p" onResize={(v) => calls.push(v)} onReset={() => { reset++; }} onToggle={() => { toggled++; }} />);
    const sep = screen.getByRole('separator', { name: 'Đổi cỡ' });
    expect(sep).toHaveAttribute('aria-valuenow', '300');
    expect(sep).toHaveAttribute('aria-orientation', 'vertical');
    fireEvent.keyDown(sep, { key: 'ArrowLeft' }); // panel bên phải: sang trái là lớn lên
    fireEvent.keyDown(sep, { key: 'ArrowRight', shiftKey: true });
    fireEvent.keyDown(sep, { key: 'Home' }); fireEvent.keyDown(sep, { key: 'End' });
    expect(calls).toEqual([308, 268, 200, 500]);
    fireEvent.keyDown(sep, { key: 'Enter' }); fireEvent.doubleClick(sep);
    expect(toggled).toBe(1); expect(reset).toBe(1);
  });
  it('InspectorSection: nhấp tiêu đề gấp/mở mục, aria-expanded đúng, nhớ trạng thái cho mục cùng id', async () => {
    const { InspectorSection } = await import('../src/components/Inspector.tsx');
    const ui = () => <I18nProvider><InspectorSection n={3} id="test-fold" title="Mục thử"><p>nội dung</p></InspectorSection></I18nProvider>;
    const { unmount } = render(ui());
    const head = screen.getByTestId('section-toggle-test-fold');
    expect(head).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('nội dung')).toBeInTheDocument();
    fireEvent.click(head);
    expect(head).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('nội dung')).toBeNull();
    unmount(); render(ui());
    expect(screen.getByTestId('section-toggle-test-fold')).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(screen.getByTestId('section-toggle-test-fold'));
    expect(screen.getByText('nội dung')).toBeInTheDocument();
  });
});

describe('Graph Editor cơ bản (T-33)', () => {
  const widgetWith = (animate: Record<string, unknown>) => ({ id: 'w1', type: 'TIME_BAR', zIndex: 1, visible: true, layout: { x: 0, y: 0, width: 300, height: 100, rotation: 0, anchor: { x: 0.5, y: 0.5 } }, trackMappingMode: 'ALL', assignedTrackIndices: [], properties: {}, animate }) as never;
  const scale = { keys: [{ at: { sec: 0 }, value: 100 }, { at: { sec: 2 }, value: 200 }, { at: { sec: 4 }, value: 150 }] };
  const tm = [{ tick: 0, bpm: 120, num: 4, den: 4 }] as never;
  it('vẽ đường cong của dòng chọn; chọn keyframe hiện ô vận tốc/ảnh hưởng; đổi ảnh hưởng ghi cubicBezier vào easing của đoạn', async () => {
    const { GraphEditor } = await import('../src/components/GraphEditor.tsx');
    const edits: Record<string, unknown>[] = [];
    let sel = { keys: [] as string[], row: 'scale' as string | null };
    const ui = () => <I18nProvider><GraphEditor widget={widgetWith({ scale })} tempoMap={tm} duration={10} playback={createPlayback()} locked={false}
      sel={sel} onSel={(s) => { sel = s; }} onAnimateMany={(ch) => edits.push(ch)} gesture={{ begin() {}, end() {} }} /></I18nProvider>;
    const { rerender } = render(ui());
    expect(screen.getByTestId('graph-curve-scale')).toBeInTheDocument();
    expect(screen.getAllByTestId('graph-key')).toHaveLength(3);
    fireEvent.pointerDown(screen.getAllByTestId('graph-key')[1], { button: 0, clientX: 0, clientY: 0 });
    expect(sel.keys).toEqual(['scale#1']);
    rerender(ui());
    const box = screen.getByTestId('graph-velocity');
    const fields = box.querySelectorAll('input');
    expect(fields).toHaveLength(4); // vào: vận tốc, ảnh hưởng; ra: vận tốc, ảnh hưởng
    expect((fields[0] as HTMLInputElement).value).toBe('50'); // đoạn đều: (200 − 100) / 2 s
    fireEvent.change(fields[1], { target: { value: '60' } }); fireEvent.keyDown(fields[1], { key: 'Enter' });
    const last = edits.at(-1) as { scale: { keys: { ease?: { cubicBezier: number[] } }[] } };
    expect(last.scale.keys[1].ease?.cubicBezier[2]).toBeCloseTo(0.4);
  });
  it('dán easing áp cho đoạn kết thúc ở keyframe chọn; thuộc tính màu không có đồ thị', async () => {
    const { GraphEditor } = await import('../src/components/GraphEditor.tsx');
    const { easeClipboard } = await import('../src/lib/graphEditor.ts');
    const edits: Record<string, unknown>[] = [];
    const anim = { keys: [{ at: { sec: 0 }, value: 100 }, { at: { sec: 2 }, value: 200, ease: 'easeInQuad' }, { at: { sec: 4 }, value: 150 }] };
    easeClipboard.clear();
    const ui = (keys: string[]) => <I18nProvider><GraphEditor widget={widgetWith({ scale: anim })} tempoMap={tm} duration={10} playback={createPlayback()} locked={false}
      sel={{ keys, row: 'scale' }} onSel={() => {}} onAnimateMany={(ch) => edits.push(ch)} gesture={{ begin() {}, end() {} }} /></I18nProvider>;
    const { rerender, unmount } = render(ui(['scale#1']));
    expect(screen.getByTestId('graph-paste-ease')).toBeDisabled();
    fireEvent.click(screen.getByTestId('graph-copy-ease'));
    rerender(ui(['scale#2']));
    fireEvent.click(screen.getByTestId('graph-paste-ease'));
    expect((edits.at(-1) as { scale: { keys: { ease?: unknown }[] } }).scale.keys[2].ease).toBe('easeInQuad');
    unmount();
    render(<I18nProvider><GraphEditor widget={widgetWith({ color: { kind: 'color', keys: [{ at: { sec: 0 }, value: '#ffffff' }] } })} tempoMap={tm} duration={10} playback={createPlayback()} locked={false}
      sel={{ keys: [], row: null }} onSel={() => {}} onAnimateMany={() => {}} gesture={{ begin() {}, end() {} }} /></I18nProvider>);
    expect(screen.getByTestId('graph-empty')).toBeInTheDocument();
  });
});

describe('Graph Editor đầy đủ (T-33 bản 1.1)', () => {
  const widgetWith = (animate: Record<string, unknown>) => ({ id: 'w1', type: 'TIME_BAR', zIndex: 1, visible: true, layout: { x: 0, y: 0, width: 300, height: 100, rotation: 0, anchor: { x: 0.5, y: 0.5 } }, trackMappingMode: 'ALL', assignedTrackIndices: [], properties: {}, animate }) as never;
  const scale = { keys: [{ at: { sec: 0 }, value: 100 }, { at: { sec: 2 }, value: 200 }, { at: { sec: 4 }, value: 150 }] };
  const opacity = { keys: [{ at: { sec: 1 }, value: 0 }, { at: { sec: 3 }, value: 1 }] };
  const tm = [{ tick: 0, bpm: 120, num: 4, den: 4, timeSeconds: 0 }] as never;
  type Anim = { keys: { at: { sec: number }; value: number; interp?: string; ease?: unknown }[] };
  const setup = async (animate: Record<string, unknown>, sel0: { keys: string[]; row: string | null }, extra: Record<string, unknown> = {}) => {
    const { GraphEditor } = await import('../src/components/GraphEditor.tsx');
    const edits: Record<string, unknown>[] = [];
    let sel = sel0, anim = animate;
    const ui = () => <I18nProvider><GraphEditor widget={widgetWith(anim)} tempoMap={tm} duration={10} playback={createPlayback()} locked={false}
      sel={sel} onSel={(s) => { sel = s; }} onAnimateMany={(ch) => { edits.push(ch); anim = { ...anim, ...ch }; }} gesture={{ begin() {}, end() {} }} {...extra} /></I18nProvider>;
    const r = render(ui());
    return { edits, rerender: () => r.rerender(ui()), sel: () => sel, setSel: (s: typeof sel) => { sel = s; } };
  };
  it('vẽ chồng thuộc tính thứ hai (nhãn mép phải, kiểu nét khác); Chuẩn hoá đổi trục sang %; Gia tốc vẽ đường, không có tay cầm', async () => {
    const t = await setup({ scale, opacity }, { keys: ['scale#1'], row: 'scale' });
    expect(screen.queryByTestId('graph-curve-opacity')).toBeNull();
    fireEvent.click(screen.getByTestId('graph-props'));
    expect(screen.getByTestId('graph-prop-scale')).toBeDisabled();
    fireEvent.click(screen.getByTestId('graph-prop-opacity'));
    const c2 = screen.getByTestId('graph-curve-opacity');
    expect(c2.getAttribute('stroke-dasharray')).toBe('5 3');
    expect(screen.getByTestId('graph-curve-scale').getAttribute('stroke-dasharray')).toBeNull();
    expect(screen.getByTestId('graph-label-opacity')).toBeInTheDocument();
    expect(screen.getByTestId('graph-label-scale')).toBeInTheDocument();
    expect(screen.queryAllByText(/%$/)).toHaveLength(0);
    fireEvent.click(screen.getByTestId('graph-normalize'));
    expect(screen.getByTestId('graph-normalize')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByText(/^-?\d+%$/).length).toBeGreaterThan(1);
    expect(screen.getAllByTestId('graph-handle-0').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByTestId('graph-mode-accel'));
    expect(screen.getByTestId('graph-curve-scale')).toBeInTheDocument();
    expect(screen.queryAllByTestId(/graph-handle-/)).toHaveLength(0);
    void t;
  });
  it('Làm phẳng ghi vận tốc 0 hai phía; Cách đi đổi hàng loạt cho mọi keyframe đang chọn', async () => {
    const { keyVelocity } = await import('../src/lib/graphEditor.ts');
    const t = await setup({ scale }, { keys: ['scale#1'], row: 'scale' });
    fireEvent.click(screen.getByTestId('graph-flatten'));
    const kv = keyVelocity((t.edits.at(-1) as { scale: Anim }).scale as never, tm, 1);
    expect(kv.inVel).toBe(0); expect(kv.outVel).toBe(0);
    t.setSel({ keys: ['scale#0', 'scale#1'], row: 'scale' }); t.rerender();
    fireEvent.change(screen.getByTestId('graph-interp'), { target: { value: 'hold' } });
    const keys = (t.edits.at(-1) as { scale: Anim }).scale.keys;
    expect(keys[0].interp).toBe('hold'); expect(keys[1].interp).toBe('hold'); expect(keys[2].interp).toBeUndefined();
  });
  it('khung kéo chọn lấy mọi keyframe; kéo mép phải khung bao co giãn thời gian quanh mép trái; đường "ma" hiện khi kéo', async () => {
    const t = await setup({ scale }, { keys: [], row: 'scale' });
    const svg = screen.getByTestId('graph-plot').querySelector('svg')!;
    fireEvent.pointerDown(svg, { button: 0, clientX: 45, clientY: 24 });
    fireEvent.pointerMove(window, { clientX: 639, clientY: 179 });
    expect(screen.getByTestId('graph-marquee')).toBeInTheDocument();
    fireEvent.pointerUp(window, { clientX: 639, clientY: 179 });
    expect(t.sel().keys.sort()).toEqual(['scale#0', 'scale#1', 'scale#2']);
    t.rerender();
    const grip = screen.getByTestId('graph-scale-r');
    // khung nhìn vừa đường cong: t0 = −0,32 s, 125 px mỗi giây, lề trái 48 px → x(4 s) = 588, x(6 s) = 838
    fireEvent.pointerDown(grip, { button: 0, clientX: 596, clientY: 100 });
    fireEvent.pointerMove(window, { clientX: 600, clientY: 100 }); // cú di đầu chỉ ghi điểm xuất phát (ngưỡng kéo)
    fireEvent.pointerMove(window, { clientX: 846, clientY: 100 });
    t.rerender();
    expect(screen.getByTestId('graph-ghost-scale')).toBeInTheDocument();
    fireEvent.pointerUp(window);
    const keys = (t.edits.at(-1) as { scale: Anim }).scale.keys;
    expect(keys.map((k) => k.at)).toEqual([{ sec: 0 }, { sec: 3 }, { sec: 6 }]);
    t.rerender();
    expect(screen.queryByTestId('graph-ghost-scale')).toBeNull();
    fireEvent.click(screen.getByTestId('graph-ghost-toggle'));
    expect(screen.getByTestId('graph-ghost-scale')).toBeInTheDocument();
  });
  it('Bake dòng biểu thức thành keyframe bằng bộ lấy mẫu; không có bộ lấy mẫu thì nút tắt', async () => {
    const t = await setup({ opacity: { expr: 't / 10' } }, { keys: [], row: 'opacity' }, { sample: (_p: string, x: number) => x / 10 });
    expect(screen.getByTestId('graph-empty')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('graph-bake'));
    const op = (t.edits.at(-1) as { opacity: Anim }).opacity;
    expect(op.keys.map((k) => [k.at, k.value])).toEqual([[{ sec: 0 }, 0], [{ sec: 10 }, 1]]);
    expect(screen.getByTestId('graph-baked')).toBeInTheDocument();
    cleanup();
    await setup({ opacity: { expr: 't / 10' } }, { keys: [], row: 'opacity' });
    expect(screen.getByTestId('graph-bake')).toBeDisabled();
  });
});

describe('Tài nguyên của phiên (T-21)', () => {
  it('widget Ảnh: chọn tệp thêm vào phiên và gán cho widget; tệp bị từ chối báo theo mã; danh sách Tệp của phiên bỏ được', async () => {
    const { WidgetSettings } = await import('../src/components/WidgetSettings.tsx');
    const { SessionSettings } = await import('../src/components/SessionSettings.tsx');
    const { AssetsContext } = await import('../src/lib/assetsRuntime.ts');
    const { AssetError } = await import('../src/lib/sessionAssets.ts');
    const { createWidget, defaultScene } = await import('@dawviz/render-core');
    const id = 'sha256:' + 'a'.repeat(64);
    let list = [] as { id: string; kind: 'image'; name: string; size: number }[];
    const removed: string[] = [];
    const api = {
      get list() { return list; },
      add: async (f: File) => { if (f.name.endsWith('.exe')) throw new AssetError('ERR_ASSET_UNSUPPORTED', 'x'); const m = { id, kind: 'image' as const, name: f.name, size: 1234567 }; list = [m]; return m; },
      remove: (x: string) => { removed.push(x); }, exportPayload: async () => ({ images: [], fonts: [] }),
    };
    const w = createWidget(defaultScene('16:9'), 'IMAGE'), patches: Record<string, unknown>[] = [];
    const ui = () => wrap(<AssetsContext.Provider value={api}><WidgetSettings widget={w} advanced={false} onProps={(p) => patches.push(p)} /><SessionSettings hasProject busy={false} state={{ kind: 'idle' }} missing={[]} onSavePack={() => {}} onOpenPack={() => {}} onDiscard={() => {}} /></AssetsContext.Provider>);
    const { unmount } = ui();
    expect(screen.getByTestId('session-files').textContent).toMatch(/No images|Chưa thêm/);
    const file = screen.getByTestId('ws-asset-file');
    fireEvent.change(file, { target: { files: [new File(['x'], 'virus.exe')] } });
    expect(await screen.findByTestId('ws-asset-error')).toHaveTextContent(/not supported|không dùng được/);
    fireEvent.change(file, { target: { files: [new File(['x'], 'logo.png')] } });
    await waitFor(() => expect(patches.at(-1)).toEqual({ asset: id }));
    unmount(); ui();
    const row = screen.getByTestId('session-files');
    expect(row.textContent).toMatch(/logo\.png/); expect(row.textContent).toMatch(/1[.,]2 MB/);
    fireEvent.click(screen.getByRole('button', { name: /Remove logo.png|Bỏ logo.png/ }));
    expect(removed).toEqual([id]);
  });
});

describe('Tìm thiết lập (T-60, REQ-UI-13)', () => {
  const setup = async (advanced: boolean, query: string) => {
    const { WidgetSettings } = await import('../src/components/WidgetSettings.tsx');
    const { InspectorSection } = await import('../src/components/Inspector.tsx');
    const { SettingsSearchContext, SearchEmpty } = await import('../src/components/SettingsSearch.tsx');
    const { createWidget, defaultScene } = await import('@dawviz/render-core');
    const w = createWidget(defaultScene('16:9'), 'TIME_BAR');
    w.properties = { ...(w.properties as Record<string, unknown>), showBars: true } as typeof w.properties;
    const ui = (q: string) => (
      <I18nProvider><SettingsSearchContext.Provider value={{ query: q, setQuery: () => {} }}><div>
        <InspectorSection n={1} id="s-settings" title="Thiết lập" more={advanced ? undefined : { open: false, edited: false, onToggle: () => {} }}>
          <WidgetSettings widget={w} advanced={advanced} onProps={() => {}} />
        </InspectorSection>
        <InspectorSection n={2} id="s-other" title="Mục khác"><p>nội dung khác</p></InspectorSection>
        <SearchEmpty />
      </div></SettingsSearchContext.Provider></I18nProvider>
    );
    const r = render(ui(query));
    return { ...r, again: (q: string) => r.rerender(ui(q)) };
  };
  const colorRe = /^(Bar colour|Màu vạch)(: #[0-9A-F]{6,8})?$/; // tên truy cập kèm giá trị màu đang hiện

  for (const advanced of [false, true]) {
    it(`${advanced ? 'Nâng cao' : 'Cơ bản'}: gõ nhãn ô nâng cao thì hiện đúng ô đó, ẩn ô và mục không khớp; xoá chữ thì về như cũ`, async () => {
      const { again } = await setup(advanced, '');
      expect(!!screen.queryByLabelText(colorRe)).toBe(advanced); // Cơ bản: ô nâng cao ẩn
      expect(screen.getByTestId('section-s-other')).toBeVisible();
      again('mau vach'); // không dấu vẫn khớp "Màu vạch"
      const hit = screen.queryByLabelText(/^(Màu vạch)(: #[0-9A-F]{6,8})?$/) ?? screen.queryByLabelText(colorRe);
      // nhãn theo ngôn ngữ đang dùng: thử cả câu tìm tiếng Anh
      if (!hit) again('bar colour');
      expect(screen.getByLabelText(colorRe)).toBeInTheDocument();
      expect(screen.queryByRole('checkbox', { name: /^(Show bars|Hiện thanh)/ })).toBeNull(); // ô không khớp bị ẩn
      expect(screen.getByTestId('section-s-other')).not.toBeVisible(); // mục không khớp bị ẩn
      expect(screen.queryByRole('button', { name: /More options|Thêm tuỳ chọn/ })).toBeNull(); // đang tìm: không cần nút này
      again('');
      expect(!!screen.queryByLabelText(colorRe)).toBe(advanced);
      expect(screen.getByTestId('section-s-other')).toBeVisible();
    });
  }

  it('tên mục khớp thì giữ cả mục; không gì khớp thì báo "không có thiết lập nào khớp"', async () => {
    const { again } = await setup(false, 'mục khác');
    expect(screen.getByTestId('section-s-other')).toBeVisible();
    expect(screen.getByText('nội dung khác')).toBeInTheDocument();
    again('zzqq');
    await waitFor(() => expect(screen.getByTestId('settings-search-none')).toBeVisible());
    expect(screen.getByTestId('settings-search-none').textContent).toMatch(/zzqq/);
  });
});

describe('Đổi track theo đoạn (T-52)', () => {
  const setup = async (ranges: unknown, props: { advanced?: boolean; type?: string } = {}) => {
    const { WidgetSettings } = await import('../src/components/WidgetSettings.tsx');
    const { createWidget, defaultScene } = await import('@dawviz/render-core');
    const w = { ...createWidget(defaultScene('16:9'), (props.type ?? 'NOTE_GRID') as 'NOTE_GRID'), ...(ranges ? { trackRanges: ranges } : {}) } as ReturnType<typeof createWidget>;
    const got: unknown[] = [];
    wrap(<WidgetSettings widget={w} advanced={props.advanced ?? true} onProps={() => {}} tracks={[{ index: 0, name: 'Piano' }, { index: 1, name: 'Bass' }, { index: 2, name: 'Drums' }]} onTracks={() => {}} onTrackRanges={(r) => got.push(r)} />);
    return got;
  };

  it('Nâng cao: Thêm đoạn tạo đoạn đầu từ 0 s với mọi track', async () => {
    const got = await setup(undefined);
    fireEvent.click(screen.getByTestId('track-range-add'));
    expect(got.at(-1)).toEqual([{ from: 0, to: null, tracks: [0, 1, 2] }]);
  });
  it('không hiện ở Cơ bản', async () => {
    await setup(undefined, { advanced: false });
    expect(screen.queryByTestId('widget-track-ranges')).toBeNull();
  });
  it('bật/tắt track, xoá đoạn, báo chồng nhau, đặt mốc Đến', async () => {
    const ranges = [{ from: 0, to: 20, tracks: [0] }, { from: 10, to: null, tracks: [1] }];
    const got = await setup(ranges);
    expect(screen.getByTestId('track-ranges-overlap')).toBeInTheDocument();
    fireEvent.click(within(screen.getByTestId('track-range-0')).getByRole('button', { name: 'Bass', pressed: false }));
    expect(got.at(-1)).toEqual([{ from: 0, to: 20, tracks: [0, 1] }, ranges[1]]);
    fireEvent.click(screen.getByTestId('track-range-remove-1'));
    expect(got.at(-1)).toEqual([ranges[0]]);
    const to = screen.getByTestId('track-range-to-0') as HTMLInputElement;
    fireEvent.change(to, { target: { value: '0:08' } }); fireEvent.blur(to);
    expect((got.at(-1) as { to: number }[])[0].to).toBe(8);
  });
});

describe('Phông tên nốt trên phím (T-51)', () => {
  it('ô Phông tên nốt chỉ hiện khi có tên nốt; chọn phông ghi vào keyboard.labelFont, Mặc định về rỗng', async () => {
    const { WidgetSettings } = await import('../src/components/WidgetSettings.tsx');
    const { createWidget, defaultScene, DEFAULT_KEYBOARD_STYLE } = await import('@dawviz/render-core');
    const w = createWidget(defaultScene('16:9'), 'PIANO_ROLL');
    const mk = (labels: string, labelFont = '') => ({ ...w, properties: { ...(w.properties as object), keyboard: { ...DEFAULT_KEYBOARD_STYLE, enabled: true, labels, labelFont } } }) as typeof w;
    const patches: Record<string, unknown>[] = [];
    const v = wrap(<WidgetSettings widget={mk('NONE')} advanced onProps={(p) => patches.push(p)} />);
    expect(screen.queryByTestId('ws-font')).toBeNull();
    v.unmount();
    wrap(<WidgetSettings widget={mk('ALL')} advanced onProps={(p) => patches.push(p)} />);
    const sel = screen.getByTestId('ws-font') as HTMLSelectElement;
    expect(sel.value).toBe('');
    const fam = [...sel.options].map((o) => o.value).find((x) => x);
    expect(fam).toBeTruthy();
    fireEvent.change(sel, { target: { value: fam } });
    expect((patches.at(-1) as { keyboard: { labelFont: string } }).keyboard.labelFont).toBe(fam);
  });
});

describe('Nhóm thiết lập (D-71, T-124)', () => {
  const setup = async (props: Record<string, unknown>, animate?: Record<string, unknown>) => {
    const { WidgetSettings } = await import('../src/components/WidgetSettings.tsx');
    const { createWidget, defaultScene } = await import('@dawviz/render-core');
    const w = createWidget(defaultScene('16:9'), 'TEMPO_INFO');
    w.properties = { ...(w.properties as Record<string, unknown>), ...props } as typeof w.properties;
    if (animate) (w as { animate?: unknown }).animate = animate;
    const patches: Record<string, unknown>[] = [];
    wrap(<WidgetSettings widget={w} advanced onProps={(p) => patches.push(p)} />);
    return patches;
  };
  const heightRe = /^(Curve height|Chiều cao đường cong)$/;

  it('nhóm có công tắc ở tiêu đề: tắt thì ẩn ô con, bấm công tắc thì bật lại', async () => {
    const patches = await setup({ showCurve: false });
    expect(screen.getByTestId('ws-sec-curve')).toBeInTheDocument();
    expect(screen.queryByLabelText(heightRe)).toBeNull();
    fireEvent.click(screen.getByTestId('ws-sec-toggle-showCurve'));
    expect(patches.at(-1)).toEqual({ showCurve: true });
  });

  it('bật thì hiện ô con; gấp nhóm thì ẩn, mở lại thì hiện', async () => {
    await setup({ showCurve: true });
    expect(screen.getByLabelText(heightRe)).toBeInTheDocument();
    const toggle = within(screen.getByTestId('ws-sec-curve')).getByRole('button', { expanded: true });
    fireEvent.click(toggle);
    expect(screen.queryByLabelText(heightRe)).toBeNull();
    fireEvent.click(within(screen.getByTestId('ws-sec-curve')).getByRole('button', { expanded: false }));
    expect(screen.getByLabelText(heightRe)).toBeInTheDocument();
  });

  it('ô đang có hoạt hình vẫn hiện khi nhóm tắt (không giấu hoạt hình của người dùng)', async () => {
    await setup({ showCurve: false }, { curveHeight: { keys: [{ at: { sec: 0 }, value: 20 }] } });
    expect(screen.getByLabelText(heightRe)).toBeInTheDocument();
  });
});

describe('Rà nhóm từng widget (T-125, D-71/D-72)', () => {
  const setup = async (type: string, props: Record<string, unknown>) => {
    const { WidgetSettings } = await import('../src/components/WidgetSettings.tsx');
    const { createWidget, defaultScene } = await import('@dawviz/render-core');
    const w = createWidget(defaultScene('16:9'), type as Parameters<typeof createWidget>[1]);
    w.properties = { ...(w.properties as Record<string, unknown>), ...props } as typeof w.properties;
    const patches: Record<string, unknown>[] = [];
    wrap(<WidgetSettings widget={w} advanced onProps={(p) => patches.push(p)} />);
    return patches;
  };
  const shapeRe = /^(Shape|Hình dạng)$/, radiusRe = /^(Circle radius|Bán kính vòng)$/, lengthRe = /^(Line length|Chiều dài đường)$/;

  it('Phổ tần: nhóm Kiểu, Hình học, Cột, Đỉnh (công tắc), Màu, Phản hồi; hình Tròn có bán kính, không có chiều dài đường', async () => {
    const patches = await setup('AUDIO_SPECTRUM', { style: 'BARS', shape: 'CIRCLE', peakCap: false });
    for (const id of ['style', 'geometry', 'columns', 'peaks', 'colour', 'response']) expect(screen.getByTestId(`ws-sec-${id}`)).toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: radiusRe })).toBeInTheDocument();
    expect(screen.queryByRole('spinbutton', { name: lengthRe })).toBeNull();
    fireEvent.click(screen.getByTestId('ws-sec-toggle-peakCap'));
    expect(patches.at(-1)).toEqual({ peakCap: true });
  });

  it('Phổ tần kiểu Đồng hồ: không có ô Hình dạng và bán kính (kể cả khi đang chọn Tròn), không có nhóm Đỉnh và Phản hồi chỉ còn sàn/trần dB', async () => {
    await setup('AUDIO_SPECTRUM', { style: 'METER', shape: 'CIRCLE' });
    expect(screen.queryByRole('radiogroup', { name: shapeRe })).toBeNull();
    expect(screen.queryByRole('spinbutton', { name: radiusRe })).toBeNull();
    expect(screen.getByRole('spinbutton', { name: lengthRe })).toBeInTheDocument(); // đồng hồ luôn vẽ theo đường thẳng
    expect(screen.queryByTestId('ws-sec-peaks')).toBeNull();
    expect(within(screen.getByTestId('ws-sec-response')).getAllByRole('spinbutton')).toHaveLength(2);
  });

  it('Piano Roll: tắt bàn phím ở tiêu đề nhóm thì ẩn ô của bàn phím; công tắc ghi keyboard.enabled', async () => {
    const patches = await setup('PIANO_ROLL', {});
    const kb = () => within(screen.getByTestId('ws-sec-keyboard'));
    expect(kb().getAllByRole('combobox').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByTestId('ws-sec-toggle-keyboard.enabled'));
    expect((patches.at(-1)!.keyboard as { enabled: boolean }).enabled).toBe(false);
    expect(screen.getByTestId('ws-sec-playhead')).toBeInTheDocument();
  });
});

describe('useFlip (T-127): hàng trượt khi đổi thứ tự', () => {
  function List({ order }: { order: string[] }) {
    const ref = useRef<HTMLUListElement>(null);
    useFlip(ref, order.join(), 'data-row');
    return <ul ref={ref}>{order.map((id) => <li key={id} data-row={id}>{id}</li>)}</ul>;
  }
  const setup = (reduce: boolean) => {
    const calls: { id: string; frames: Keyframe[]; ms: unknown }[] = [];
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
    const old = { rect: proto.getBoundingClientRect, animate: proto.animate, mm: window.matchMedia };
    // Vị trí theo thứ tự trong DOM: hàng thứ i ở y = 20·i.
    proto.getBoundingClientRect = function (this: HTMLElement) { const i = this.parentElement ? [...this.parentElement.children].indexOf(this) : 0; return { top: this.tagName === 'LI' ? i * 20 : 0 } as DOMRect; };
    proto.animate = function (this: HTMLElement, frames: Keyframe[], o: KeyframeAnimationOptions) { calls.push({ id: this.dataset.row!, frames, ms: o.duration }); return { cancel() {}, onfinish: null } as unknown as Animation; };
    window.matchMedia = ((q: string) => ({ matches: reduce && q.includes('reduce'), media: q })) as unknown as typeof window.matchMedia;
    return { calls, restore: () => { proto.getBoundingClientRect = old.rect; proto.animate = old.animate; window.matchMedia = old.mm; } };
  };
  it('đổi thứ tự: hàng dời chỗ được dịch về chỗ cũ rồi trượt về 0 trong 90 ms; thứ tự giữ nguyên thì không trượt', () => {
    const { calls, restore } = setup(false);
    try {
      const { rerender } = render(<List order={['a', 'b', 'c']} />);
      rerender(<List order={['a', 'b', 'c']} />);
      expect(calls).toHaveLength(0);
      rerender(<List order={['c', 'a', 'b']} />);
      const by = Object.fromEntries(calls.map((c) => [c.id, c]));
      expect(Object.keys(by).sort()).toEqual(['a', 'b', 'c']);
      expect(by.c.frames).toEqual([{ transform: 'translateY(40px)' }, { transform: 'translateY(0)' }]);
      expect(by.a.frames[0]).toEqual({ transform: 'translateY(-20px)' });
      expect(by.a.ms).toBe(90);
    } finally { restore(); }
  });
  it('người dùng bật giảm chuyển động: không trượt', () => {
    const { calls, restore } = setup(true);
    try {
      const { rerender } = render(<List order={['a', 'b']} />);
      rerender(<List order={['b', 'a']} />);
      expect(calls).toHaveLength(0);
    } finally { restore(); }
  });
});

describe('Thanh công cụ vẽ (T-135)', () => {
  it('năm công cụ là radio có phím tắt; ô màu/độ dày chỉ hiện khi đang vẽ; Lớp mới chỉ với Bút/Cọ khi có lớp nhận nét', () => {
    const picked: DrawTool[] = [];
    const ui = (tool: DrawTool, canNewLayer = false) => <I18nProvider><DrawToolbar tool={tool} onTool={(t) => picked.push(t)} opts={DEFAULT_DRAW_OPTS} onOpts={() => {}} canNewLayer={canNewLayer} onNewLayer={() => {}} /></I18nProvider>;
    const r = render(ui('select'));
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByTestId('tool-pen').getAttribute('aria-keyshortcuts')).toBe('P');
    expect(screen.queryByTestId('draw-width')).toBeNull();
    fireEvent.click(screen.getByTestId('tool-brush')); expect(picked).toEqual(['brush']);
    r.rerender(ui('brush', true));
    expect(screen.getByTestId('tool-brush').getAttribute('aria-checked')).toBe('true');
    expect(screen.getByTestId('draw-width')).toBeTruthy(); expect(screen.getByTestId('draw-new-layer')).toBeTruthy();
    r.rerender(ui('rect', true));
    expect(screen.queryByTestId('draw-new-layer')).toBeNull();
  });
});

describe('Camera 2D (T-34c)', () => {
  const mount = (cam?: object) => { const calls: [unknown, string | undefined][] = []; wrap(<CameraSection n={5} cam={cam as never} onChange={(c, k) => calls.push([c, k])} />); return calls; };
  it('chưa có camera: chỉ các ô phóng/dời/xoay; bật Trôi và Rung mới hiện thêm ô', () => {
    const c = mount();
    expect(screen.getByTestId('camera-note').textContent).toMatch(/(without the camera|không có camera)/);
    expect(screen.queryByTestId('camera-to-zoom')).toBeNull(); expect(screen.queryByTestId('camera-shake-amount')).toBeNull();
    typeIn(screen.getByRole('spinbutton', { name: /^(Zoom|Phóng to)$/ }), '150');
    expect(c[0][0]).toMatchObject({ zoom: 1.5, x: 0, y: 0, rotation: 0, drift: null, shake: null }); expect(c[0][1]).toBe('zoom');
    fireEvent.click(screen.getByTestId('camera-drift')); expect(c.at(-1)![0]).toMatchObject({ drift: { sec: 0, to: { zoom: 1.2 } } });
    fireEvent.click(screen.getByTestId('camera-shake')); expect(c.at(-1)![0]).toMatchObject({ shake: { amount: 0.3, every: 1, unit: 'BEATS' } });
  });
  it('có camera: sửa đích trôi và rung gửi bản đầy đủ; về trung tính thì gửi null', () => {
    const cam = { zoom: 1.3, x: 0, y: 0, rotation: 0, drift: { to: { zoom: 1.6, x: 0.1, y: 0, rotation: 0 }, sec: 0, ease: 'linear' }, shake: { amount: 0.5, every: 2, unit: 'SECONDS' } };
    const c = mount(cam);
    typeIn(screen.getByTestId('camera-to-zoom'), '200'); expect(c.at(-1)![0]).toMatchObject({ drift: { to: { zoom: 2, x: 0.1 } }, zoom: 1.3 });
    fireEvent.click(screen.getByTestId('camera-shake-unit-BEATS')); expect(c.at(-1)![0]).toMatchObject({ shake: { unit: 'BEATS', every: 2 } });
    fireEvent.click(screen.getByTestId('camera-drift')); expect(c.at(-1)![0]).toMatchObject({ drift: null });
  });
  it('tắt hết mọi thứ về trung tính thì gửi null (bỏ camera)', () => {
    const c = mount({ zoom: 1.2, x: 0, y: 0, rotation: 0, drift: null, shake: null });
    typeIn(screen.getByRole('spinbutton', { name: /^(Zoom|Phóng to)$/ }), '100'); expect(c.at(-1)![0]).toBeNull();
  });
});

describe('Hiệu ứng lớp (T-34a)', () => {
  const mount = (value?: object, supported = true) => { const calls: [unknown, string | undefined][] = []; wrap(<EffectsSection n={5} value={value as never} supported={supported} onChange={(v, k) => calls.push([v, k])} />); return calls; };
  it('chưa có hiệu ứng: gõ độ sáng 150% gửi đủ bộ giá trị với khoá ô; bật Loé sáng hiện thêm ô', () => {
    const c = mount();
    expect(screen.queryByTestId('effects-flash-amount')).toBeNull(); expect(screen.queryByTestId('effects-unsupported')).toBeNull();
    typeIn(screen.getByRole('spinbutton', { name: /^(Brightness|Độ sáng)$/ }), '150');
    expect(c[0][0]).toMatchObject({ brightness: 1.5, blur: 0, contrast: 1, flash: null }); expect(c[0][1]).toBe('brightness');
    fireEvent.click(screen.getByTestId('effects-flash')); expect(c.at(-1)![0]).toMatchObject({ flash: { amount: 0.5, every: 1, unit: 'BEATS' } });
  });
  it('có hiệu ứng: sửa Loé sáng giữ nguyên các giá trị khác; đưa mọi thứ về trung tính thì gửi null', () => {
    const c = mount({ blur: 0, brightness: 1.2, contrast: 1, saturate: 1, hue: 0, vignette: 0, flash: { amount: 0.5, every: 2, unit: 'SECONDS' } });
    fireEvent.click(screen.getByTestId('effects-flash-unit-BEATS')); expect(c.at(-1)![0]).toMatchObject({ brightness: 1.2, flash: { unit: 'BEATS', every: 2 } });
    fireEvent.click(screen.getByTestId('effects-flash')); expect(c.at(-1)![0]).toMatchObject({ flash: null, brightness: 1.2 });
    typeIn(screen.getByRole('spinbutton', { name: /^(Brightness|Độ sáng)$/ }), '100'); expect(c.at(-1)![0]).toMatchObject({ brightness: 1 });
  });
  it('Phản chiếu: bật gửi mặc định, ba ô hiện thêm; sửa độ đục giữ độ dài; tắt (còn lại trung tính) gửi null', () => {
    const c = mount();
    expect(screen.queryByTestId('effects-reflect-opacity')).toBeNull();
    fireEvent.click(screen.getByTestId('effects-reflect')); expect(c.at(-1)![0]).toMatchObject({ reflect: { opacity: 0.35, length: 0.5, gap: 0 } }); expect(c.at(-1)![1]).toBe('reflect');
    const c2 = mount({ blur: 0, brightness: 1, contrast: 1, saturate: 1, hue: 0, vignette: 0, flash: null, reflect: { opacity: 0.35, length: 0.5, gap: 0 } });
    typeIn(screen.getByTestId('effects-reflect-opacity') as HTMLElement, '60'); expect(c2.at(-1)![0]).toMatchObject({ reflect: { opacity: 0.6, length: 0.5, gap: 0 } }); expect(c2.at(-1)![1]).toBe('reflect.opacity');
    typeIn(screen.getByTestId('effects-reflect-gap') as HTMLElement, '20'); expect(c2.at(-1)![0]).toMatchObject({ reflect: { gap: 20 } });
    fireEvent.click(screen.getAllByTestId('effects-reflect').at(-1)!); expect(c2.at(-1)![0]).toBeNull();
  });
  it('trình duyệt không vẽ được bộ lọc: hiện lời báo', () => { mount(undefined, false); expect(screen.getByTestId('effects-unsupported').textContent).toMatch(/(cannot draw blur|không vẽ được làm mờ)/); });
});

describe('Nhân bản và vệt (D-81 phần B, T-164)', () => {
  const W0 = { id: 's', type: 'SHAPE', zIndex: 1, visible: true, layout: { x: 0, y: 0, width: 100, height: 100, rotation: 0, anchor: { x: 0.5, y: 0.5 } }, trackMappingMode: 'ALL', assignedTrackIndices: [], properties: { kind: 'RECT' } };
  const mount = (extra: object = {}, isMatte = false) => {
    const calls: { clone: [unknown, string | undefined][]; echo: [unknown, string | undefined][]; anim: [string, unknown][] } = { clone: [], echo: [], anim: [] };
    wrap(<CloneSection n={6} widget={{ ...W0, ...extra } as never} isMatte={isMatte} onClone={(v, k) => calls.clone.push([v, k])} onEcho={(v, k) => calls.echo.push([v, k])} onAnimate={(p, a) => calls.anim.push([p, a])} />);
    return calls;
  };
  const clone = { mode: 'GRID', count: 6, cols: 3, rows: 2, gapX: 20, gapY: 20, radius: 200, startAngle: 0, orient: true, offsetX: 80, offsetY: 0, rotate: 0, scale: 100, stagger: { sec: 0, order: 'INDEX', seed: 1 }, opacityEnd: 1, scaleEnd: 1, includeOriginal: true };
  it('chưa nhân bản: chỉ hai ô tick; bật Nhân bản gửi mặc định, bật Vệt gửi mặc định', () => {
    const c = mount();
    expect(screen.queryByTestId('clone-gapX')).toBeNull();
    fireEvent.click(screen.getByTestId('clone-on')); expect(c.clone.at(-1)![0]).toMatchObject({ mode: 'GRID', cols: 3, rows: 2, stagger: { order: 'INDEX' } });
    fireEvent.click(screen.getByTestId('echo-on')); expect(c.echo.at(-1)![0]).toEqual({ count: 4, interval: 0.08, decay: 0.6, front: false });
  });
  it('Lưới: ô Số cột, Khe ngang (có ô nhập và ♪); đổi kiểu sang Vòng hiện Bán kính và Xoay bản theo vòng; gõ giá trị gửi đủ bộ với khoá ô', () => {
    const c = mount({ clone });
    typeIn(screen.getByTestId('clone-gapX') as HTMLElement, '40'); expect(c.clone.at(-1)).toEqual([{ ...clone, gapX: 40 }, 'gapX']);
    expect(screen.getByTestId('qm-clone.gapX')).toBeTruthy();
    expect(screen.queryByTestId('qm-clone.cols')).toBeNull(); // số bản không animate
    const radial = mount({ clone: { ...clone, mode: 'RADIAL' } });
    expect(screen.getByTestId('clone-radius')).toBeTruthy(); expect(screen.getByTestId('clone-orient')).toBeTruthy();
    typeIn(screen.getAllByTestId('clone-opacityEnd').at(-1) as HTMLElement, '25'); expect(radial.clone.at(-1)![0]).toMatchObject({ opacityEnd: 0.25 });
  });
  it('thứ tự trễ Ngẫu nhiên hiện ô Số ngẫu nhiên; vệt: gõ Độ mờ dần theo %, tắt vệt gửi null', () => {
    mount({ clone: { ...clone, stagger: { sec: 0.2, order: 'RANDOM', seed: 5 } } });
    expect(screen.getByTestId('clone-stagger-seed')).toBeTruthy();
    const c = mount({ echo: { count: 4, interval: 0.08, decay: 0.6, front: false } });
    typeIn(screen.getAllByTestId('echo-decay').at(-1) as HTMLElement, '30'); expect(c.echo.at(-1)).toEqual([{ count: 4, interval: 0.08, decay: 0.3, front: false }, 'decay']);
    fireEvent.click(screen.getAllByTestId('echo-on').at(-1)!); expect(c.echo.at(-1)![0]).toBeNull();
  });
  it('lớp làm mặt nạ hoặc hạt theo nốt: lời báo và ô tắt', () => {
    mount({}, true); expect(screen.getByTestId('clone-is-matte')).toBeTruthy(); expect((screen.getByTestId('clone-on') as HTMLInputElement).disabled).toBe(true);
    mount({ type: 'PARTICLES', properties: { originX: 'NOTE' } }); expect(screen.getByTestId('clone-particles').textContent).toMatch(/(cannot be cloned|không nhân bản được)/);
  });
});

describe('Cỡ khung kiểu After Effects', () => {
  const mount = (w: number, h: number) => { const calls: [number, number][] = []; wrap(<FrameSizeFields width={w} height={h} onSize={(a, b) => calls.push([a, b])} />); return calls; };
  it('hàm thuần: tỉ lệ rút gọn, khớp preset, khoá tỉ lệ có làm tròn và kẹp, đổi ngang/dọc', () => {
    expect(frameRatioLabel(1920, 1080)).toBe('16:9'); expect(frameRatioLabel(1080, 1920)).toBe('9:16'); expect(frameRatioLabel(1366, 768)).toBe('1.78:1');
    expect(matchFramePreset(1080, 1350)).toBe('portrait45'); expect(matchFramePreset(1000, 1000)).toBe('custom');
    expect(lockedFrameSize(1920, 1080, 'w', 1280)).toEqual([1280, 720]);
    expect(lockedFrameSize(1920, 1080, 'h', 541)).toEqual([962, 541]);
    expect(lockedFrameSize(1920, 1080, 'w', 9000)).toEqual([4096, 2304]);
    expect(lockedFrameSize(1920, 1080, 'w', 10)).toEqual([456, 257]);
    expect(swapFrameSize(1920, 1080)).toEqual([1080, 1920]);
  });
  it('Preset chọn cỡ có sẵn; cỡ lạ thì hiện Tuỳ chỉnh và tỉ lệ rút gọn', () => {
    const c = mount(1000, 1000);
    expect((screen.getByTestId('frame-preset') as HTMLSelectElement).value).toBe('custom');
    expect(screen.getByTestId('frame-ratio').textContent).toBe('1:1');
    fireEvent.change(screen.getByTestId('frame-preset'), { target: { value: 'vertical' } });
    expect(c).toEqual([[1080, 1920]]);
  });
  it('Khoá tỉ lệ (mặc định bật): đổi rộng thì cao theo; tắt khoá thì chỉ đổi cạnh đã gõ; mỗi thao tác gọi onSize một lần với cả hai cạnh', () => {
    const c = mount(1920, 1080);
    expect((screen.getByTestId('frame-lock') as HTMLInputElement).checked).toBe(true);
    typeIn(screen.getByTestId('frame-width'), '1280'); expect(new Set(c.map(String))).toEqual(new Set(['1280,720']));
    fireEvent.click(screen.getByTestId('frame-lock'));
    typeIn(screen.getByTestId('frame-height'), '1000'); expect(c.at(-1)).toEqual([1920, 1000]);
  });
  it('Đổi ngang/dọc hoán rộng và cao trong một lần', () => {
    const c = mount(1920, 1080);
    fireEvent.click(screen.getByTestId('frame-swap')); expect(c).toEqual([[1080, 1920]]);
  });
});

describe('Lớp Hình D-81 phần A (T-162, 0.16.0)', () => {
  const setup = async (props: Record<string, unknown>) => {
    const { WidgetSettings } = await import('../src/components/WidgetSettings.tsx');
    const { createWidget, defaultScene } = await import('@dawviz/render-core');
    const w = createWidget(defaultScene('16:9'), 'SHAPE');
    w.properties = { ...(w.properties as Record<string, unknown>), ...props } as typeof w.properties;
    const patches: Record<string, unknown>[] = [];
    wrap(<WidgetSettings widget={w} advanced onProps={(p) => patches.push(p)} />);
    return patches;
  };
  it('Repeater hiện nhóm ô riêng có ô nhập; chế độ khác thì ẩn; Đa giác có ô bo góc, nét đứt có ô dời', async () => {
    const patches = await setup({ kind: 'POLYGON', repeat: 'REPEATER', stroke: { width: 2, color: '#ffffff', cap: 'round', join: 'round', dash: [6, 4], dashOffset: 0 } });
    const rot = screen.getByLabelText(/^(Rotation per copy|Xoay mỗi bản)$/) as HTMLElement;
    typeIn(rot, '30');
    expect(patches.at(-1)).toMatchObject({ repeater: { rotate: 30, copies: 6 } });
    expect(screen.getByLabelText(/^(Corner radius|Bo góc)$/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^(Dash offset|Dời nét đứt)$/)).toBeInTheDocument();
  });
  it('chế độ lặp khác: không có ô Repeater; chữ nhật chỉ có ô bo góc cũ; nét liền không có ô dời nét đứt', async () => {
    await setup({ kind: 'RECT', repeat: 'GRID' });
    expect(screen.queryByLabelText(/^(Rotation per copy|Xoay mỗi bản)$/)).toBeNull();
    expect(screen.queryByLabelText(/^(Dash offset|Dời nét đứt)$/)).toBeNull();
    expect(screen.getAllByLabelText(/^(Corner radius|Bo góc)$/)).toHaveLength(1); // chữ nhật: ô radius cũ
  });
});
