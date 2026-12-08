// Mã vạch nốt (D-82/D-84, UI-DIRECTION 8.5 và 8.7 mục 2): canvas 2D, vạch dọc 1 px CSS, một Path2D cho cả lớp tĩnh.
// Hai lớp canvas: lớp tĩnh (mực) vẽ một lần khi đổi dữ liệu, bề rộng, theme; lớp phủ (màu nhấn) cắt theo `played` nên mỗi khung phát chỉ tô lại lớp này.
// Hình trang trí có thông tin: aria-hidden, không nhận focus (số nốt vẫn có ở dạng chữ ở nơi dùng). Không chuyển động riêng nên prefers-reduced-motion
// chỉ ảnh hưởng chuyển mờ của `dim` (tắt bằng motion-safe).
// Đường sin mảnh (`sine`) chỉ vẽ khi có `envelope` từ sóng âm đã nạp (D-86 mục 1): không có âm thanh thì không vẽ, không lấy mật độ nốt thay thế.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { UnifiedProjectAST } from '@dawviz/render-core';
import { barHeight, rangeBarcode, sinePoints, songBarcode, trackBarcode, type Barcode as BarcodeData, type ShownFn } from '../lib/barcode.ts';
import { useElementWidth } from '../lib/useElementWidth.ts';
import { usePlayback, type Playback } from '../lib/playback.ts';

export interface BarcodeProps {
  ast: Pick<UnifiedProjectAST, 'tracks'> & { meta: Pick<UnifiedProjectAST['meta'], 'totalDurationSeconds'> };
  /** Một track; bỏ trống = cả bài (chỉ track đang hiện, theo `shown`). */
  trackId?: string;
  shown?: ShownFn;
  /** Đổi khi tập track hiện đổi (vd. id ẩn nối lại); đệm theo khoá này. */
  shownKey?: string;
  /** Phần đã phát 0..1 (tô màu nhấn). Bỏ trống = không tô. */
  played?: number;
  height?: number;
  /** Mờ lại khi một track/làn khác đang được chọn. */
  dim?: boolean;
  /** Đường sin mảnh (thanh tua); chỉ vẽ khi có `envelope` không rỗng. */
  sine?: boolean;
  /** Đường bao biên độ 0..1 của âm thanh, đã căn theo đúng khoảng thời gian của mã vạch. Không có = không vẽ sin (D-86). */
  envelope?: ArrayLike<number>;
  /** Chỉ vẽ đoạn [from, to] giây của cả bài (Timeline phóng to): canvas rộng bằng phần đang thấy, không phải cả bài. */
  range?: { from: number; to: number };
  /** Bước cột (px CSS): vạch 1 px và khe `pitch − 1` px. Mặc định 2; thanh tua dùng 3 cho vạch mảnh như phác thảo. */
  pitch?: number;
  className?: string;
}

const readRgb = (cs: CSSStyleDeclaration, name: string, fallback: string): string => {
  const v = cs.getPropertyValue(name).trim();
  return v ? `rgb(${v})` : fallback;
};

/** Màu mực (`--text`) và nhấn (`--accent`) từ token; vẽ lại khi <html> đổi data-theme hoặc data-palette. */
function useInkColors(): { ink: string; accent: string } {
  const read = () => {
    if (typeof document === 'undefined') return { ink: '#E0E0E0', accent: '#FF3B30' };
    const cs = getComputedStyle(document.documentElement);
    return { ink: readRgb(cs, '--text', '#E0E0E0'), accent: readRgb(cs, '--accent', '#FF3B30') };
  };
  const [c, setC] = useState(read);
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return;
    const mo = new MutationObserver(() => { const n = read(); setC((p) => (p.ink === n.ink && p.accent === n.accent ? p : n)); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });
    return () => mo.disconnect();
  }, []);
  return c;
}

/** Trần bề rộng canvas (điểm ảnh thiết bị): canvas quá lớn làm trình duyệt mất khả năng vẽ cả trang (trang trắng). Vượt thì hạ độ phân giải. */
const MAX_CANVAS_PX = 8192;
function sizeCanvas(c: HTMLCanvasElement, w: number, h: number, dpr0: number): CanvasRenderingContext2D | null {
  const dpr = Math.min(dpr0, MAX_CANVAS_PX / Math.max(1, w), MAX_CANVAS_PX / Math.max(1, h));
  const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; } // đổi cỡ xoá canvas và tốn kém: chỉ khi thật sự đổi
  const ctx = c.getContext('2d'); if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

// Sin 1 px cùng màu với vạch sẽ chìm vào chỗ vạch dày: khoét một rãnh 3 px qua vạch trước (destination-out, không thêm màu) rồi mới vẽ nét.
function strokeSine(ctx: CanvasRenderingContext2D, sp: Path2D, color: string) {
  ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 3; ctx.stroke(sp); ctx.restore();
  ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.stroke(sp);
}

export function Barcode({ ast, trackId, shown, shownKey, played, height = 16, dim = false, sine = false, envelope, pitch = 2, range, className }: BarcodeProps) {
  const box = useRef<HTMLDivElement>(null), base = useRef<HTMLCanvasElement>(null), over = useRef<HTMLCanvasElement>(null);
  const paths = useRef<{ bars: Path2D; sine: Path2D | null } | null>(null);
  const width = useElementWidth(box, null, 0), { ink, accent } = useInkColors();
  const dpr = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
  const data: BarcodeData | null = useMemo(() => {
    const cols = Math.floor(width / Math.max(1, pitch));
    if (cols < 1) return null;
    if (range) return rangeBarcode(ast, cols, range.from, range.to, shown, shownKey);
    return trackId ? trackBarcode(ast, trackId, cols) : songBarcode(ast, cols, shown, shownKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `shown` là hàm; `shownKey` đại diện cho nó
  }, [ast, trackId, width, shownKey, pitch, range?.from, range?.to]);

  // Lớp tĩnh: dựng Path2D một lần, tô bằng mực.
  useLayoutEffect(() => {
    const c = base.current; paths.current = null;
    if (!c || !data || typeof Path2D === 'undefined') return;
    const ctx = sizeCanvas(c, width, height, dpr); if (!ctx) return;
    const bars = new Path2D();
    for (let i = 0; i < data.density.length; i++) {
      const h = Math.max(1, Math.round(barHeight(data.density[i]) * height));
      if (data.density[i] > 0) bars.rect(i * Math.max(1, pitch), height - h, 1, h);
    }
    let sp: Path2D | null = null;
    if (sine && envelope && envelope.length > 0) {
      // Sin mảnh nằm ở dải giữa (40 % chiều cao, 70 % ở thanh thấp) để vạch nốt vẫn là lớp đọc trước; nó chỉ gợi nhịp, không phải dữ liệu chính.
      const band = Math.round(height * (height < 32 ? 0.7 : 0.4)), off = (height - band) / 2; // thanh gọn (20 px): dải 70 % để sin vẫn đọc được
      const p = sinePoints(envelope, width, band); sp = new Path2D();
      for (let i = 0; i < p.length; i += 2) { if (i === 0) sp.moveTo(p[0], p[1] + off); else sp.lineTo(p[i], p[i + 1] + off); }
    }
    paths.current = { bars, sine: sp };
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = ink; ctx.fill(bars);
    if (sp) strokeSine(ctx, sp, ink);
  }, [data, width, height, dpr, ink, sine, envelope, pitch]);

  // Lớp phủ: chỉ phần bên trái `played`, cắt bằng clip; không đụng lớp tĩnh.
  useLayoutEffect(() => {
    const c = over.current, p = paths.current; if (!c) return;
    const ctx = sizeCanvas(c, width, height, dpr); if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    if (!p || !played || played <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Math.min(1, played) * width, height); ctx.clip();
    ctx.fillStyle = accent; ctx.fill(p.bars);
    if (p.sine) strokeSine(ctx, p.sine, accent);
    ctx.restore();
  }, [data, played, width, height, dpr, accent, sine]);

  return (
    <div ref={box} aria-hidden="true" className={`relative w-full motion-safe:transition-opacity ${dim ? 'opacity-30' : ''} ${className ?? ''}`} style={{ height }} data-testid="barcode" data-sine={sine && envelope && envelope.length > 0 ? 'on' : 'off'}>
      <canvas ref={base} data-layer="base" className="absolute left-0 top-0" style={{ width, height }} tabIndex={-1} />
      <canvas ref={over} data-layer="played" className="absolute left-0 top-0" style={{ width, height }} tabIndex={-1} />
    </div>
  );
}

/** Mã vạch nối với kho phát: chỉ component này vẽ lại mỗi khung (chọn `t / duration`, T-70). */
export function PlayingBarcode({ playback, ...rest }: Omit<BarcodeProps, 'played'> & { playback: Playback }) {
  const from = rest.range?.from ?? 0, d = rest.range ? rest.range.to - from : rest.ast.meta.totalDurationSeconds;
  const played = usePlayback(playback, (s) => (d > 0 ? Math.min(1, Math.max(0, (s.t - from) / d)) : 0));
  return <Barcode {...rest} played={played} />;
}
