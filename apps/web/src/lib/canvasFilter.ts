// Trình duyệt có vẽ được `ctx.filter` không (Safari thì không). Render Core không dò, nên giao diện báo để người dùng biết bộ lọc sẽ bị bỏ qua (T-34a).
export const canvasFilterSupported = (): boolean => typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype;
