// Mã vạch nốt (D-82/D-84, UI-DIRECTION 8.5 và 8.7 mục 2): nhịp đánh nốt của dự án gom vào cột điểm ảnh, vẽ thành vạch dọc 1 px.
// Hàm thuần, không DOM; test ở barcode.test.ts. Phần vẽ nằm ở components/Barcode.tsx.
// Thời gian: AST đã có sẵn `startTimeSeconds` cho từng nốt (parser tính bằng tempo map ở packages/core/src/tempo.js), nên không đổi tick ở đây.
import type { UnifiedProjectAST } from '@dawviz/render-core';

/** Một nốt tối thiểu (giây). `ASTNote` của AST thoả khi ánh xạ `startTimeSeconds`/`endTimeSeconds`. */
export interface BarNote { start: number; end: number }

export interface Barcode {
  /** Số nốt BẮT ĐẦU trong từng cột (mã vạch là nhịp đánh nốt, nốt kéo dài không tô thêm cột). Bão hoà ở 65535. */
  counts: Uint16Array;
  /** Mật độ chuẩn hoá 0..1 theo thang log: log(1+n) / log(1+max). 0 ở cột không có nốt. */
  density: Float32Array;
  /** Cột có nốt lớn nhất (để vẽ thêm số nốt nếu cần). */
  max: number;
}

const EMPTY = (columns: number): Barcode => ({ counts: new Uint16Array(columns), density: new Float32Array(columns), max: 0 });

/**
 * Gom nốt vào `columns` cột đều nhau trên [0, duration]. Nốt bắt đầu ngoài [0, duration] hoặc không phải số hữu hạn bị bỏ; nốt bắt đầu đúng
 * `duration` rơi vào cột cuối. `duration <= 0` hoặc `columns < 1` cho mảng rỗng.
 * Thang log: một vài cột dày (hợp âm, trống) không được lấn át phần còn lại; sqrt vẫn để cột dày gấp 100 lần cao gấp 10 lần, log nén hơn (≈ 2 lần).
 */
export function binNotes(notes: readonly BarNote[], duration: number, columns: number): Barcode {
  const cols = Math.max(0, Math.floor(columns));
  const out = EMPTY(cols);
  if (!(duration > 0) || cols < 1) return out;
  addNotes(out.counts, notes, duration, (n) => n.start);
  return finish(out);
}

function addNotes<T>(counts: Uint16Array, notes: readonly T[], duration: number, start: (n: T) => number): void {
  const cols = counts.length, k = cols / duration;
  for (let i = 0; i < notes.length; i++) {
    const s = start(notes[i]);
    if (!(s >= 0 && s <= duration)) continue; // NaN, âm, quá hết bài
    const c = Math.min(cols - 1, Math.floor(s * k));
    if (counts[c] < 65535) counts[c]++;
  }
}

function finish(b: Barcode): Barcode {
  let max = 0;
  for (let i = 0; i < b.counts.length; i++) if (b.counts[i] > max) max = b.counts[i];
  b.max = max;
  if (max > 0) { const d = 1 / Math.log1p(max); for (let i = 0; i < b.counts.length; i++) b.density[i] = Math.log1p(b.counts[i]) * d; }
  return b;
}

type Ast = Pick<UnifiedProjectAST, 'tracks'> & { meta: Pick<UnifiedProjectAST['meta'], 'totalDurationSeconds'> };
/** Track hiện? Truyền `(id) => isShown(id, view)` (components/TrackPanel.tsx: ẩn và solo). Mặc định: mọi track hiện. */
export type ShownFn = (trackId: string) => boolean;

const cache = new WeakMap<object, Map<string, Barcode>>();
const MAX_ENTRIES = 64; // mỗi AST: vài track × vài bề rộng; đủ cho kéo giãn panel mà không phình

/** Khoá bộ nhớ đệm: một lần cho mỗi (dự án, track, bề rộng, tập track hiện). Dự án mới = AST mới, đệm cũ tự giải phóng (WeakMap). */
export function barcodeKey(trackId: string | null, columns: number, shownKey = ''): string {
  return `${trackId ?? '*'}|${Math.floor(columns)}|${shownKey}`;
}

function memo(ast: object, key: string, make: () => Barcode): Barcode {
  let m = cache.get(ast); if (!m) cache.set(ast, (m = new Map()));
  const hit = m.get(key); if (hit) return hit;
  if (m.size >= MAX_ENTRIES) m.delete(m.keys().next().value as string);
  const b = make(); m.set(key, b); return b;
}

/**
 * Mã vạch cả bài: gộp nốt của mọi track đang hiện (track ẩn không góp). `shownKey` phải đổi khi tập track hiện đổi (ví dụ danh sách id ẩn nối lại),
 * vì hàm `shown` không so sánh được. Kết quả được đệm theo (ast, columns, shownKey): đừng sửa mảng trả về.
 */
export function songBarcode(ast: Ast, columns: number, shown?: ShownFn, shownKey = ''): Barcode {
  return memo(ast, barcodeKey(null, columns, shownKey), () => {
    const cols = Math.max(0, Math.floor(columns)), dur = ast.meta.totalDurationSeconds, out = EMPTY(cols);
    if (!(dur > 0) || cols < 1) return out;
    for (const t of ast.tracks) if (!shown || shown(t.id)) addNotes(out.counts, t.notes, dur, startOf);
    return finish(out);
  });
}

/** Mã vạch của một track (không phụ thuộc track ẩn: dòng track vẫn hiện mã vạch của chính nó). Track không có thì mảng rỗng. */
export function trackBarcode(ast: Ast, trackId: string, columns: number): Barcode {
  return memo(ast, barcodeKey(trackId, columns), () => {
    const t = ast.tracks.find((x) => x.id === trackId);
    const dur = ast.meta.totalDurationSeconds, cols = Math.max(0, Math.floor(columns)), out = EMPTY(cols);
    if (!t || !(dur > 0) || cols < 1) return out;
    addNotes(out.counts, t.notes, dur, startOf);
    return finish(out);
  });
}
const startOf = (n: { startTimeSeconds: number }): number => n.startTimeSeconds; // không tạo mảng trung gian: 500.000 nốt

/**
 * Mã vạch cả bài nhưng chỉ cho đoạn [from, to] giây (Timeline phóng to: chỉ vẽ phần đang thấy, canvas không bao giờ rộng hơn khung nhìn).
 * Mật độ chuẩn hoá theo cột dày nhất TRONG đoạn. Đệm theo (ast, columns, from, to làm tròn 1 ms, shownKey).
 */
export function rangeBarcode(ast: Ast, columns: number, from: number, to: number, shown?: ShownFn, shownKey = ''): Barcode {
  const f = Math.max(0, from), span = to - f;
  return memo(ast, `${barcodeKey(null, columns, shownKey)}|${f.toFixed(3)}-${to.toFixed(3)}`, () => {
    const cols = Math.max(0, Math.floor(columns)), out = EMPTY(cols);
    if (!(span > 0) || cols < 1) return out;
    for (const t of ast.tracks) if (!shown || shown(t.id)) addNotes(out.counts, t.notes, span, (n) => n.startTimeSeconds - f);
    return finish(out);
  });
}

/** Chiều cao tương đối của vạch cột `i`: 0 nếu không có nốt, còn lại từ `floor` tới 1 theo mật độ. */
export const barHeight = (density: number, floor = 0.3): number => (density > 0 ? floor + (1 - floor) * density : 0);

/** Bước sóng (px) của đường sin trên thanh tua: cố định theo px để đường luôn đọc là sóng sin, bất kể bề rộng. */
export const SINE_WAVELENGTH = 28;

/**
 * Điểm đường sin mảnh của thanh tua (8.7 mục 4), dạng phẳng [x0, y0, x1, y1, ...] mỗi 1 px. Biên độ lấy từ `envelope` (0..1, độ dài bất kỳ, nội suy
 * tuyến tính): mặc định truyền `density` của mã vạch, vì mật độ nốt luôn có sẵn (kể cả khi chưa gắn âm thanh), còn sóng âm cần `audioPeaks` đã giải mã.
 * Có sóng âm thì truyền đỉnh của nó làm `envelope`, cùng hàm. Biên độ có sàn `minAmp` để đường không biến mất ở đoạn im.
 */
export function sinePoints(envelope: ArrayLike<number>, width: number, height: number, minAmp = 0.12): Float32Array {
  const w = Math.max(0, Math.floor(width));
  if (w < 1 || !(height > 0)) return new Float32Array(0);
  const out = new Float32Array((w + 1) * 2), mid = height / 2, n = envelope.length, k = n > 1 ? (n - 1) / w : 0;
  for (let x = 0; x <= w; x++) {
    let e = 0;
    if (n === 1) e = envelope[0];
    else if (n > 1) { const f = x * k, i = Math.min(n - 2, Math.floor(f)), r = f - i; e = envelope[i] * (1 - r) + envelope[i + 1] * r; }
    const a = (minAmp + (1 - minAmp) * Math.min(1, Math.max(0, e))) * (mid - 1);
    out[2 * x] = x; out[2 * x + 1] = mid - a * Math.sin((2 * Math.PI * x) / SINE_WAVELENGTH);
  }
  return out;
}
