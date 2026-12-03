// Biểu tượng vẽ tay bằng SVG, một nét 1,5 trên lưới 16 (không dùng ký tự Unicode hay phông biểu tượng).
// Luôn aria-hidden: nghĩa nằm ở nhãn của nút chứa biểu tượng.
type P = { className?: string };
const S = ({ className = 'h-4 w-4', children }: P & { children: React.ReactNode }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>{children}</svg>
);

export const ChevronRight = (p: P) => <S {...p}><path d="M6 3.5 10.5 8 6 12.5" /></S>;
/** Đồng hồ có mũi tên quay ngược: lịch sử chỉnh sửa. */
export const HistoryIcon = (p: P) => <S {...p}><path d="M2.5 3v3h3" /><path d="M2.7 8.5A5.5 5.5 0 1 0 4.1 4.4L2.5 6" /><path d="M8 5v3l2 1.2" /></S>;
export const Info = (p: P) => <S {...p}><circle cx="8" cy="8" r="6.25" /><path d="M8 7.25v4M8 4.75v.1" /></S>;
export const Eye = (p: P) => <S {...p}><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" /><circle cx="8" cy="8" r="2" /></S>;
export const EyeOff = (p: P) => <S {...p}><path d="M6.2 3.8A6.6 6.6 0 0 1 8 3.5C12 3.5 14.5 8 14.5 8a12 12 0 0 1-1.7 2.2M9.6 11.9a6 6 0 0 1-1.6.6C4 12.5 1.5 8 1.5 8a12 12 0 0 1 2.7-3.1" /><path d="m2 2 12 12" /></S>;
export const Grip = (p: P) => (
  <svg viewBox="0 0 16 16" className={p.className ?? 'h-4 w-4'} aria-hidden fill="currentColor">
    {[4.5, 8, 11.5].flatMap((y) => [6, 10].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" />))}
  </svg>
);
export const ToStart = (p: P) => <S {...p}><path d="M4 3.5v9M11.5 4 7.5 8l4 4" /></S>;
export const Back = (p: P) => <S {...p}><path d="M8 4 4 8l4 4M12.5 4l-4 4 4 4" /></S>;
export const Forward = (p: P) => <S {...p}><path d="m8 4 4 4-4 4M3.5 4l4 4-4 4" /></S>;
export const Play = ({ className = 'h-4 w-4' }: P) => <svg viewBox="0 0 16 16" className={className} aria-hidden><path fill="currentColor" d="M5 3.4v9.2c0 .6.7 1 1.2.6l7-4.6a.75.75 0 0 0 0-1.2l-7-4.6c-.5-.4-1.2 0-1.2.6Z" /></svg>;
export const Pause = ({ className = 'h-4 w-4' }: P) => <svg viewBox="0 0 16 16" className={className} aria-hidden><rect x="3.5" y="3" width="3" height="10" rx="1" fill="currentColor" /><rect x="9.5" y="3" width="3" height="10" rx="1" fill="currentColor" /></svg>;
export const Repeat = (p: P) => <S {...p}><path d="M3 7V6a2 2 0 0 1 2-2h8M10.5 1.5 13 4l-2.5 2.5" /><path d="M13 9v1a2 2 0 0 1-2 2H3M5.5 14.5 3 12l2.5-2.5" /></S>;
/** Nốt móc đơn (♪): nút Gắn nhạc nhanh. */
export const MusicNote = (p: P) => <S {...p}><circle cx="5.5" cy="12" r="2" /><path d="M7.5 12V2.5c1.6 1 4 1.7 4 4.5" /></S>;
export const Minus = (p: P) => <S {...p}><path d="M3.5 8h9" /></S>;
export const Plus = (p: P) => <S {...p}><path d="M3.5 8h9M8 3.5v9" /></S>;
export const Undo = (p: P) => <S {...p}><path d="M5.5 3 2.5 6l3 3" /><path d="M3 6h6.5a3.5 3.5 0 0 1 0 7H6" /></S>;
export const Redo = (p: P) => <S {...p}><path d="m10.5 3 3 3-3 3" /><path d="M13 6H6.5a3.5 3.5 0 0 0 0 7H10" /></S>;
export const Sun = (p: P) => <S {...p}><circle cx="8" cy="8" r="2.75" /><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" /></S>;
export const Moon = (p: P) => <S {...p}><path d="M13.2 9.6A5.5 5.5 0 0 1 6.4 2.8a5.5 5.5 0 1 0 6.8 6.8Z" /></S>;
export const Upload = (p: P) => <S {...p}><path d="M8 10.5V2.5m0 0L5.25 5.25M8 2.5l2.75 2.75" /><path d="M2.5 10.5v2a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-2" /></S>;
/** Logo ứng dụng (SVG của người dùng): một bản cho theme sáng, một bản cho theme tối; CSS `.logo-*` chọn bản theo `data-theme`. */
export const Mark = ({ className = 'h-5 w-5' }: P) => {
  const base = import.meta.env.BASE_URL;
  return (
    <>
      <img src={`${base}logo-light.svg`} alt="" aria-hidden className={`logo-light ${className}`} />
      <img src={`${base}logo-dark.svg`} alt="" aria-hidden className={`logo-dark ${className}`} />
    </>
  );
};
export const Lock = (p: P) => <S {...p}><rect x="3.5" y="7" width="9" height="6.5" rx="1" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></S>;
export const Unlock = (p: P) => <S {...p}><rect x="3.5" y="7" width="9" height="6.5" rx="1" /><path d="M5.5 7V5a2.5 2.5 0 0 1 4.9-.7" /></S>;
/** Mũi tên vòng: đặt lại góc xoay. */
export const RotateReset = (p: P) => <S {...p}><path d="M3 8a5 5 0 1 0 1.5-3.5" /><path d="M2.5 2.5v3h3" /></S>;
export const ToFront = (p: P) => <S {...p}><rect x="5.5" y="5.5" width="8" height="8" rx="1" /><path d="M10.5 3.5v-1a1 1 0 0 0-1-1h-7a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h1" /></S>;
export const LayerUp = (p: P) => <S {...p}><path d="M8 13V3.5M4 7.5l4-4 4 4" /></S>;
export const LayerDown = (p: P) => <S {...p}><path d="M8 3v9.5M4 8.5l4 4 4-4" /></S>;
export const ToBack = (p: P) => <S {...p}><rect x="2.5" y="2.5" width="8" height="8" rx="1" /><path d="M13.5 6.5v6a1 1 0 0 1-1 1h-6" strokeDasharray="1.6 1.8" /></S>;
// Căn chỉnh và chia đều (T-68): vạch căn + hai khối.
export const AlignLeft = (p: P) => <S {...p}><path d="M2.5 2v12" /><rect x="4.5" y="3.5" width="8" height="3" rx=".5" /><rect x="4.5" y="9.5" width="5" height="3" rx=".5" /></S>;
export const AlignHCenter = (p: P) => <S {...p}><path d="M8 2v12" /><rect x="3.5" y="3.5" width="9" height="3" rx=".5" /><rect x="5" y="9.5" width="6" height="3" rx=".5" /></S>;
export const AlignRight = (p: P) => <S {...p}><path d="M13.5 2v12" /><rect x="3.5" y="3.5" width="8" height="3" rx=".5" /><rect x="6.5" y="9.5" width="5" height="3" rx=".5" /></S>;
export const AlignTop = (p: P) => <S {...p}><path d="M2 2.5h12" /><rect x="3.5" y="4.5" width="3" height="8" rx=".5" /><rect x="9.5" y="4.5" width="3" height="5" rx=".5" /></S>;
export const AlignVCenter = (p: P) => <S {...p}><path d="M2 8h12" /><rect x="3.5" y="3.5" width="3" height="9" rx=".5" /><rect x="9.5" y="5" width="3" height="6" rx=".5" /></S>;
export const AlignBottom = (p: P) => <S {...p}><path d="M2 13.5h12" /><rect x="3.5" y="3.5" width="3" height="8" rx=".5" /><rect x="9.5" y="6.5" width="3" height="5" rx=".5" /></S>;
export const DistributeH = (p: P) => <S {...p}><path d="M2 2v12M14 2v12" /><rect x="6.5" y="4.5" width="3" height="7" rx=".5" /></S>;
export const DistributeV = (p: P) => <S {...p}><path d="M2 2h12M2 14h12" /><rect x="4.5" y="6.5" width="7" height="3" rx=".5" /></S>;
export const Duplicate = (p: P) => <S {...p}><rect x="5.5" y="5.5" width="8" height="8" rx="1" /><path d="M10.5 3.5v-1a.5.5 0 0 0-.5-.5H3a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5h1" /></S>;
export const Trash = (p: P) => <S {...p}><path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4M6.75 6.5v4.5M9.25 6.5v4.5" /></S>;
export const Download = (p: P) => <S {...p}><path d="M8 2.5v8m0 0L5.25 7.75M8 10.5l2.75-2.75" /><path d="M2.5 13.5h11" /></S>;
/** Ống hút màu (EyeDropper). */
export const Pipette = (p: P) => <S {...p}><path d="m9.5 4.5 2 2M3 13l1-3 5.5-5.5 2 2L6 12Z" /><path d="M10.5 3.5 12 2a1.4 1.4 0 0 1 2 2l-1.5 1.5" /></S>;
export const More = ({ className = 'h-4 w-4' }: P) => <svg viewBox="0 0 16 16" className={className} aria-hidden><circle cx="3.5" cy="8" r="1.25" fill="currentColor" /><circle cx="8" cy="8" r="1.25" fill="currentColor" /><circle cx="12.5" cy="8" r="1.25" fill="currentColor" /></svg>;
export const Close = (p: P) => <S {...p}><path d="m4 4 8 8M12 4l-8 8" /></S>;
// ── Panel và timeline (Editor) ──
export const ChevronLeft = (p: P) => <S {...p}><path d="M10 3.5 5.5 8l4.5 4.5" /></S>;
/** Panel bên trái / phải / dưới: khung có một dải được tô (nút thu gọn, mở panel). */
export const PanelLeft = (p: P) => <S {...p}><rect x="2" y="2.75" width="12" height="10.5" rx="1.5" /><path d="M6 2.75v10.5" /></S>;
export const PanelRight = (p: P) => <S {...p}><rect x="2" y="2.75" width="12" height="10.5" rx="1.5" /><path d="M10 2.75v10.5" /></S>;
export const PanelBottom = (p: P) => <S {...p}><rect x="2" y="2.75" width="12" height="10.5" rx="1.5" /><path d="M2 9.5h12" /></S>;
/** Đồng hồ bấm giờ: bật/tắt hoạt hình của một thuộc tính (như After Effects). */
export const Stopwatch = (p: P) => <S {...p}><circle cx="8" cy="9" r="5" /><path d="M8 9V6.5M6.5 1.75h3M12.25 4.25l1 -1" /></S>;
/** Keyframe: hình thoi. `filled` tô kín (đã có keyframe tại vạch phát). */
export const Diamond = ({ className = 'h-4 w-4', filled }: P & { filled?: boolean }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden><path d="M8 2.5 13.5 8 8 13.5 2.5 8Z" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
);
/** Tới keyframe trước/sau: tam giác đặc (như bộ điều hướng keyframe của After Effects). */
export const KeyPrev = ({ className = 'h-4 w-4' }: P) => <svg viewBox="0 0 16 16" className={className} aria-hidden><path d="M11 3.5v9L4.5 8Z" fill="currentColor" /></svg>;
export const KeyNext = ({ className = 'h-4 w-4' }: P) => <svg viewBox="0 0 16 16" className={className} aria-hidden><path d="M5 3.5v9L11.5 8Z" fill="currentColor" /></svg>;
export const ZoomIn = (p: P) => <S {...p}><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3M5 7h4M7 5v4" /></S>;
export const ZoomOut = (p: P) => <S {...p}><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3M5 7h4" /></S>;
/** Vừa khung: hai mũi tên chỉ vào nhau theo chiều ngang. */
export const FitWidth = (p: P) => <S {...p}><path d="M2 3.5v9M14 3.5v9M4.5 8h7M6.5 6 4.5 8l2 2M9.5 6l2 2-2 2" /></S>;
/** Lọc: chỉ hiện thuộc tính đang animate. */
export const Filter = (p: P) => <S {...p}><path d="M2.5 3.5h11L9.25 8.5v4l-2.5 1v-5Z" /></S>;
/** Kéo cho hàng cao hơn / thấp hơn (timeline lớp): hai vạch ngang với mũi tên ra / vào. */
export const RowsTaller = (p: P) => <S {...p}><path d="M3 6.5h10M3 9.5h10M8 1.5v3M6.5 3 8 1.5 9.5 3M8 14.5v-3M6.5 13 8 14.5 9.5 13" /></S>;
export const RowsShorter = (p: P) => <S {...p}><path d="M3 6.5h10M3 9.5h10M8 1.5v3M6.5 3 8 4.5 9.5 3M8 14.5v-3M6.5 13 8 11.5 9.5 13" /></S>;
/** Kéo cắt: tách lớp tại vạch phát. */
export const Scissors = (p: P) => <S {...p}><circle cx="4.5" cy="11.5" r="2" /><circle cx="11.5" cy="11.5" r="2" /><path d="M5.9 10 12 2.5M10.1 10 4 2.5" /></S>;
/** Hai khung chồng nhau: precomp. */
export const Precomp = (p: P) => <S {...p}><rect x="2.5" y="5" width="8.5" height="8.5" rx="1" /><path d="M5 5V3.5a1 1 0 0 1 1-1h6.5a1 1 0 0 1 1 1V10a1 1 0 0 1-1 1H11" /></S>;
/** Khung nét đứt chứa hai khung nhỏ: gỡ precomp. */
export const PrecompRelease = (p: P) => <S {...p}><rect x="1.5" y="1.5" width="13" height="13" rx="1.5" strokeDasharray="2 1.6" /><rect x="4" y="4" width="3.6" height="3.6" rx=".6" /><rect x="8.4" y="8.4" width="3.6" height="3.6" rx=".6" /></S>;
/** Cờ đánh dấu: phase. */
// Bút/Cọ trên sân khấu (T-135)
export const CursorTool = (p: P) => <S {...p}><path d="M4 2.5v10l2.8-2.6 1.9 4 1.6-.8-1.9-3.9 3.6-.2Z" /></S>;
export const PenTool = (p: P) => <S {...p}><path d="M8 2 12.5 9.5 8 14 3.5 9.5Z" /><path d="M8 2v6.25" /><circle cx="8" cy="9.25" r="1" /></S>;
export const BrushTool = (p: P) => <S {...p}><path d="M13.5 2.5 7.5 8.5" /><path d="M7.5 8.5c-2 0-3 1.2-3 2.8 0 1.2-.7 1.9-2 2.2 2.8 1 6.5.4 6.5-3Z" /></S>;
export const RectTool = (p: P) => <S {...p}><rect x="2.5" y="3.5" width="11" height="9" rx="1" /></S>;
export const EllipseTool = (p: P) => <S {...p}><ellipse cx="8" cy="8" rx="5.75" ry="4.75" /></S>;
export const NewLayer = (p: P) => <S {...p}><rect x="2.5" y="4.5" width="9" height="9" rx="1" /><path d="M12.5 1.5v4M10.5 3.5h4" /></S>;
export const Flag = (p: P) => <S {...p}><path d="M3.5 14.5V2M3.5 2.5h8l-1.8 2.8 1.8 2.7h-8" /></S>;
