// Chiều rộng khung xem trước (px), tính theo chỗ còn lại thực sự trong vùng cuộn giữa: khung + dòng thông số + thanh phát
// vừa vặn trong chiều cao còn lại, không để dải trống phía dưới và không dùng công thức theo 100vh.
import { useLayoutEffect, useState, type RefObject } from 'react';

/** Chiều cao cố định (px) của phần quanh canvas trong khối sân khấu: dòng thông số, dòng thời gian, khoảng cách, thanh phát. */
/** `proof`: Xem trước có khung bản in thử; `plain`: không có (dòng bộ chọn tỉ lệ riêng); `editor`: thẻ Chỉnh sửa (chưa tính bàn đệm và dòng chữ phụ). */
export const STAGE_CHROME = { proof: 205, plain: 204, editor: 44 } as const; // editor: hàng công cụ 42 px + thanh phát gọn 50 px = 44 + 48 (Editor.tsx cộng thêm 48 và bàn đệm)
/** Sàn bề rộng khung (px). Hạ từ 280 xuống 200 (1.0): khung dọc 9:16 vẫn thu nhỏ được khi người dùng mở rộng Timeline/Thuộc tính, thay vì kẹt ở cỡ lớn và bắt vùng giữa cuộn. */
export const STAGE_MIN_WIDTH = 200;
/** Thanh phát: thời gian xuống hàng hai khi khung hẹp hơn `below` px (container query 30 rem trong index.css); hàng thêm cao `extra` px. */
export const TRANSPORT_WRAP = { below: 482, extra: 28 } as const;

/** Hàm thuần: rộng nhất sao cho khối sân khấu vừa cả chiều ngang lẫn chiều dọc. */
/** Bố cục xếp chồng của Dựng (dưới breakpoint `lg` của Tailwind) và trần chiều cao khung lúc đó. */
export const STACKED_QUERY = '(max-width: 1023.98px)', STACKED_H = 0.75;

export function fitStageWidth(o: { availW: number; availH: number; aspect: number; chrome: number; extra: number; /** false: thanh phát không theo bề rộng khung (thẻ Chỉnh sửa) nên không chừa hàng xuống dòng. */ wrap?: boolean }): number {
  const byWidth = o.availW - o.extra;
  const fit = (chrome: number) => Math.floor(Math.min(byWidth, (o.availH - chrome) * o.aspect));
  const w = fit(o.chrome);
  // Khung hẹp → thanh phát hai hàng, cao thêm: tính lại với phần cao đó (chỉ thu nhỏ, không bao giờ phóng to).
  return Math.max(STAGE_MIN_WIDTH, o.wrap !== false && w < TRANSPORT_WRAP.below ? Math.min(w, fit(o.chrome + TRANSPORT_WRAP.extra)) : w);
}

/** `stage` là phần tử bọc khối sân khấu; chỗ còn lại theo chiều dọc = phần vùng cuộn dưới mép trên của nó
 *  (tự tính đúng khi phía trên có thông báo, bảng thiếu .mid…). Vùng cuộn phải là offsetParent (position: relative). */
export function useStageWidth(scroller: RefObject<HTMLElement>, stage: RefObject<HTMLElement>, o: { aspect: number; chrome: number; extra: number; active: boolean; fallback?: number; /** px cộng thêm vào bề rộng còn lại: giữ cỡ khung khi vùng giữa bị bảng bên cạnh lấn (khung cuộn ngang thay vì thu nhỏ). */ reserve?: number; /** px cộng thêm vào chiều cao còn lại: giữ cỡ khung khi Timeline/Keyframe kéo cao lấn vùng giữa (vùng cuộn dọc thay vì thu nhỏ khung). */ reserveH?: number; wrap?: boolean; /** Dưới lg (panel xếp chồng) vùng cuộn cao theo nội dung: lấy trần 75 % cửa sổ. */ stackedH?: boolean }): number {
  const [width, setWidth] = useState(o.fallback ?? 640);
  useLayoutEffect(() => {
    const sc = scroller.current, st = stage.current;
    if (!o.active || !sc || !st) return;
    const measure = () => {
      if (!sc.clientHeight) return; // thẻ đang ẩn: giữ giá trị cũ
      const cs = getComputedStyle(sc);
      const padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0, padB = parseFloat(cs.paddingBottom) || 0;
      // Dưới lg các panel xếp chồng và vùng giữa cao theo nội dung: lấy 75 % chiều cao cửa sổ làm trần thay vì chiều cao vùng cuộn
      // (đo vùng cuộn lúc đó chỉ ra chính khung đang vẽ, và vùng cố định 75svh để lại dải trống dưới thanh phát khi khung bị bề ngang giới hạn).
      const stacked = !!o.stackedH && typeof matchMedia === 'function' && matchMedia(STACKED_QUERY).matches;
      const boxH = stacked ? Math.round(window.innerHeight * STACKED_H) : sc.clientHeight;
      setWidth(fitStageWidth({ availW: sc.clientWidth - padL - padR + (o.reserve ?? 0), availH: boxH - st.offsetTop - padB + (o.reserveH ?? 0), aspect: o.aspect, chrome: o.chrome, extra: o.extra, wrap: o.wrap }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(sc);
    for (const el of Array.from(sc.children)) ro.observe(el);
    if (o.stackedH) window.addEventListener('resize', measure);
    return () => { ro.disconnect(); if (o.stackedH) window.removeEventListener('resize', measure); };
  }, [scroller, stage, o.active, o.aspect, o.chrome, o.extra, o.reserve, o.reserveH, o.wrap, o.stackedH]);
  return width;
}
