// Cuộn ngang của Timeline keyframe và Timeline lớp: thanh cuộn ngang riêng bắt đầu ở vạch chia cột tên
// (không chạy dưới cột tên dính bên trái), và bánh xe chuột trên làn đi sang trái/phải khi đã phóng to (lib/timeline.ts laneWheel).
import { useEffect, useRef } from 'react';
import { laneWheel } from '../lib/timeline.ts';

/** Thanh cuộn ngang đồng bộ với `scroller` (scroller tự ẩn thanh ngang: overflow-x hidden). Chỉ hiện khi làn dài hơn khung. */
export function LaneScrollbar({ scroller, tree, contentW, viewW, testId }: { scroller: React.RefObject<HTMLDivElement>; tree: number; contentW: number; viewW: number; testId: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const width = Math.max(0, viewW - tree);
  const show = width > 0 && contentW > width + 0.5;
  useEffect(() => {
    const el = scroller.current, b = bar.current; if (!el || !b) return;
    b.scrollLeft = el.scrollLeft;
    // Mỗi bên chỉ gán khi lệch, nên sự kiện cuộn dội lại không lặp vô hạn.
    const fromEl = () => { if (Math.abs(b.scrollLeft - el.scrollLeft) > 0.5) b.scrollLeft = el.scrollLeft; };
    const fromBar = () => { if (Math.abs(el.scrollLeft - b.scrollLeft) > 0.5) el.scrollLeft = b.scrollLeft; };
    el.addEventListener('scroll', fromEl, { passive: true });
    b.addEventListener('scroll', fromBar, { passive: true });
    return () => { el.removeEventListener('scroll', fromEl); b.removeEventListener('scroll', fromBar); };
  }, [scroller, show]);
  if (!show) return null;
  return (
    <div ref={bar} className="shrink-0 overflow-x-auto overflow-y-hidden" style={{ marginLeft: tree, width, minHeight: 8 }} data-testid={testId}>
      <div style={{ width: contentW, height: 1 }} />
    </div>
  );
}

/** Bánh xe chuột trên `scroller`: Ctrl/⌘/Alt để listener thu phóng của timeline xử lý; còn lại theo laneWheel. treeW đọc lúc cuộn. */
export function useLaneWheel(scroller: React.RefObject<HTMLDivElement>, treeW: () => number) {
  const tw = useRef(treeW); tw.current = treeW;
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const h = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const r = el.getBoundingClientRect(), tree = tw.current();
      const d = laneWheel(e, e.clientX - r.left >= tree, el.scrollWidth > el.clientWidth + 1, el.clientWidth - tree);
      if (!d) return;
      e.preventDefault();
      if (d.dx) el.scrollLeft += d.dx;
      if (d.dy) el.scrollTop += d.dy;
    };
    el.addEventListener('wheel', h, { passive: false });
    return () => el.removeEventListener('wheel', h);
  }, [scroller]);
}
