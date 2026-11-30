// T-30 (AD-14): watchdog THEO THỜI GIAN THẬT cho khung vẽ quá hạn. Cố ý nằm ở apps/web, KHÔNG ở render-core: Render Core phải tất định (không đồng hồ);
// ngân sách bước của biểu thức (đã có, theo bước) vẫn là lớp tất định. Lớp này chỉ bắt cái bước đếm không bắt được: vẽ Canvas/GPU treo, bộ mã hoá không trả lời.
// Ngưỡng dựa trên số đo SPIKE-5 / T-27 (docs/spikes/SPIKE-5-PERF-WASM.md §3): khung chậm nhất đo được là 45,5 ms (p95, 502.305 nốt, 3 × đủ widget);
// lỗi O(n²) từng thấy: 129 ms/khung. Các ngưỡng dưới đây cách số đó hai đến ba bậc độ lớn, để máy chậm gấp nhiều lần vẫn không bị báo nhầm.
export const FRAME_LIMITS = Object.freeze({
  /** Xem trước: một lần vẽ khung (đo sau khi vẽ xong, trên luồng chính không ngắt được giữa chừng) quá ngưỡng này thì dừng phát và báo. ~44 × khung chậm nhất đo được. */
  previewMs: 2_000,
  /** Xuất: im lặng (không khung nào hoàn tất) quá ngưỡng này thì coi là treo. ~220 × khung chậm nhất đo được; khung đầu chưa tính (xem startMs). */
  exportStallMs: 10_000,
  /** Xuất: trước khung đầu (nạp phông, cấu hình bộ mã hoá, nạp tài nguyên). */
  exportStartMs: 60_000,
  /** Xuất: sau khung cuối, chờ mã hoá nốt và ghi tệp (muxer có thể ghi nhiều trăm MB). */
  exportFinalizeMs: 180_000,
});
export type WatchdogLimits = { [K in keyof typeof FRAME_LIMITS]: number };

/** Mã lỗi của watchdog; dịch theo mã ở locales (errors.*). */
export type WatchdogCode = 'ERR_EXPORT_STALLED' | 'ERR_FRAME_TIMEOUT';

/** Một lần vẽ khung đã quá hạn Xem trước? (hàm thuần cho test) */
export const isFrameOverdue = (elapsedMs: number, limit = FRAME_LIMITS.previewMs): boolean => Number.isFinite(elapsedMs) && elapsedMs > limit;

export type StallPhase = 'start' | 'run' | 'finalize';
export interface StallMonitor {
  /** Có tín hiệu sống từ Worker (tiến độ, ảnh thu nhỏ): hẹn lại đồng hồ theo pha hiện tại. */
  beat(): void;
  /** Đổi pha (start → run khi có khung đầu; run → finalize trước khi đóng tệp) và hẹn lại. */
  phase(p: StallPhase): void;
  /** Gỡ đồng hồ (xong, huỷ, lỗi). Gọi nhiều lần được. */
  stop(): void;
}
/**
 * Đồng hồ canh Worker xuất, chạy ở luồng chính (Worker treo thì không tự báo được). Hết hạn một pha mà không có `beat` → `onStall(phase, ms)` đúng một lần.
 * `setTimer`/`clearTimer` tiêm vào để test không cần chờ thật.
 */
export function createStallMonitor(
  onStall: (phase: StallPhase, ms: number) => void,
  limits: Pick<WatchdogLimits, 'exportStallMs' | 'exportStartMs' | 'exportFinalizeMs'> = FRAME_LIMITS,
  timers: { set(fn: () => void, ms: number): unknown; clear(h: unknown): void } = { set: (fn, ms) => setTimeout(fn, ms), clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>) },
): StallMonitor {
  let cur: StallPhase = 'start', handle: unknown, done = false;
  const ms = (p: StallPhase) => (p === 'start' ? limits.exportStartMs : p === 'finalize' ? limits.exportFinalizeMs : limits.exportStallMs);
  const arm = () => {
    if (done) return;
    if (handle !== undefined) timers.clear(handle);
    const p = cur, limit = ms(p);
    handle = timers.set(() => { if (done) return; done = true; handle = undefined; onStall(p, limit); }, limit);
  };
  arm();
  return {
    beat: () => { if (cur === 'start') cur = 'run'; arm(); },
    phase: (p) => { cur = p; arm(); },
    stop: () => { done = true; if (handle !== undefined) timers.clear(handle); handle = undefined; },
  };
}
