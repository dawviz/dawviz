// Sân khấu (UI-DIRECTION 5.3, hướng E): khung video do Render Core vẽ, đặt như một bản in thử. Dấu cắt ở bốn góc,
// thông số chạy dọc mép trên/dưới, dải xám bên cạnh. Toàn bộ lớp đóng khung nằm NGOÀI canvas: không bao giờ vào video xuất.
// Khung video luôn theo preset (D-51), không theo theme app. fps chưa hiện vì chỉ chốt khi xuất (M3).
// Một lưới duy nhất chứa cả thanh phát (`children`), nên thanh phát luôn rộng đúng bằng khung, không cần số bù.
import { useState, type ReactNode } from 'react';
import type { Derived, SceneDocument, UnifiedProjectAST } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { usePlayback, type Playback } from '../lib/playback.ts';
import { SceneCanvas } from './SceneCanvas.tsx';
import { isFrameOverdue } from '../lib/frameWatchdog.ts';
import { AspectSwitch, frameInfo } from './AspectSwitch.tsx';
import type { FontsStatus } from '../lib/fonts.ts';
import { StatusIcon } from './StatusIcon.tsx';

/** Biểu thức lỗi đã tắt trong phiên (T-30, lib/exprGuard.ts): số lượng + nút bật lại. */
export interface ExprOff { count: number; onEnable(): void }

interface Props {
  scene: SceneDocument; derived: Derived; ast: UnifiedProjectAST; playback: Playback; styleName: string; proof: boolean;
  /** Trạng thái phông của khung video: chưa 'ready' thì không vẽ (hiện chữ chờ/lỗi). */
  fonts?: FontsStatus;
  /** Chiều rộng của khung (px), từ useStageWidth. */
  width: number;
  /** Có biểu thức lỗi đã bị tắt trong phiên thì hiện thẻ báo ngắn ở mép trên khung (ngoài video xuất). */
  exprOff?: ExprOff;
  /** Đổi tỉ lệ khung (bộ chọn 9:16 / 1:1 / 16:9 ở đầu sân khấu); thiếu thì không hiện bộ chọn. */
  onAspect?(aspect: string): void;
  /** Thanh phát, đặt ngay dưới khung. */
  children?: ReactNode;
  /** Đang xem thử một phong cách chưa áp (T-168): nhãn ở góc khung + viền nét đứt 1 px. Nằm ngoài video xuất. */
  /** Xem thử khi rê ô phong cách; `atTime` (giây): vẽ khung đúng thời điểm đó thay vì vạch phát (cảnh đích nằm ngoài vạch phát), không dời vạch phát. */
  preview?: { label: string; atTime?: number };
}

/** Canvas tự theo dõi `t`: chỉ phần này vẽ lại mỗi khung hình. */
export function LiveCanvas({ scene, derived, ast, playback, fonts = 'ready', exprOff, atTime }: Pick<Props, 'scene' | 'derived' | 'ast' | 'playback' | 'fonts' | 'exprOff'> & { atTime?: number }) {
  const { i18n } = useI18n();
  const playT = usePlayback(playback, (s) => s.t), t = atTime ?? playT;
  // Watchdog Xem trước (T-30): một lần vẽ quá hạn thì dừng phát và báo mã lỗi; khung nhanh trở lại thì tắt báo.
  const [overdue, setOverdue] = useState(false);
  const onFrameTime = (ms: number) => {
    if (isFrameOverdue(ms)) { if (playback.get().playing) playback.toggle(); setOverdue(true); }
    else if (overdue) setOverdue(false);
  };
  return (
    <div className="relative">
      <SceneCanvas scene={scene} derived={derived} ast={ast} t={t} blocked={fonts !== 'ready'} onFrameTime={onFrameTime} />
      {exprOff && exprOff.count > 0 && (
        <div role="status" data-testid="expr-off" className="absolute inset-x-0 top-0 flex items-center gap-2 border-b border-warning/60 bg-surface px-3 py-1.5 text-sm text-fg">
          <StatusIcon kind="warning" className="h-4 w-4 shrink-0 text-warning" />
          <p className="min-w-0 flex-1">{i18n.t('web.exprOff.message', { count: exprOff.count })}</p>
          <button type="button" className="btn-ghost h-6 shrink-0 px-2" onClick={exprOff.onEnable} data-testid="expr-off-enable">{i18n.t('web.exprOff.enable')}</button>
        </div>
      )}
      {overdue && <p role="alert" data-testid="frame-timeout" className="absolute inset-x-0 bottom-0 border-t border-line bg-surface px-3 py-2 text-sm text-danger">{i18n.t('errors.ERR_FRAME_TIMEOUT')}</p>}
      {fonts !== 'ready' && (
        <p role="status" data-testid="fonts-status" className="absolute inset-0 grid place-items-center bg-white px-6 text-center text-sm text-neutral-600">
          {i18n.t(fonts === 'error' ? 'web.stage.fontsError' : 'web.stage.fontsLoading')}
        </p>
      )}
    </div>
  );
}

export const Crop = ({ className }: { className: string }) => (
  <svg viewBox="0 0 16 16" className={`absolute h-4 w-4 text-faint ${className}`} aria-hidden fill="none" stroke="currentColor" strokeWidth="1"><path d="M0 8h7M8 0v7" /></svg>
);

export function Stage({ scene, derived, ast, playback, styleName, proof, width, fonts, exprOff, onAspect, children, preview }: Props) {
  const { i18n } = useI18n();
  const { designWidth: w, designHeight: h, aspectRatio } = scene.canvas;
  const live = <LiveCanvas scene={scene} derived={derived} ast={ast} playback={playback} fonts={fonts} exprOff={exprOff} atTime={preview?.atTime} />;
  const canvas = !preview ? live : (
    <div className="relative">
      {live}
      <span aria-hidden className="pointer-events-none absolute inset-0 border border-dashed border-fg" data-testid="stage-preview-outline" />
      <span role="status" data-testid="stage-preview" className="pointer-events-none absolute left-0 top-0 max-w-full truncate bg-fg px-2 py-1 text-xs font-bold text-page">{preview.label}</span>
    </div>
  );
  const bar = children && <div style={{ gridColumn: 1 }}>{children}</div>;
  if (!proof) {
    return (
      <div className="mx-auto grid gap-y-2" style={{ width, gridTemplateColumns: `${width}px` }}>
        {onAspect && <div className="flex justify-end"><AspectSwitch value={aspectRatio} onChange={onAspect} /></div>}
        <figure aria-label={i18n.t('web.stage')} className="border border-line">{canvas}</figure>
        {bar}
      </div>
    );
  }
  return (
    <div className="mx-auto grid gap-y-2" style={{ width, gridTemplateColumns: `${width}px` }} data-testid="stage-proof">
      {/* Một dòng cố định (STAGE_CHROME đã tính chiều cao này): thông số và tên phong cách rút gọn bên trái, bộ chọn tỉ lệ bên phải. */}
      <div className="flex items-center justify-between gap-3 text-xs tabular-nums text-muted" style={{ gridColumn: 1 }}>
        <span className="min-w-0 truncate" title={`${frameInfo(i18n, w, h, aspectRatio)} · ${i18n.t('web.stage.style', { name: styleName })}`}>{frameInfo(i18n, w, h, aspectRatio)}<span aria-hidden> · </span>{styleName}</span>
        {onAspect && <AspectSwitch value={aspectRatio} onChange={onAspect} />}
      </div>
      <figure aria-label={i18n.t('web.stage')} className="relative outline outline-1 outline-line-strong" style={{ gridColumn: 1, gridRow: 2 }}>
        {/* Dấu cắt nằm ngoài mép khung, cách 4 px, như trên tờ in thử. */}
        <Crop className="-left-5 -top-5" /><Crop className="-right-5 -top-5 -scale-x-100" />
        <Crop className="-bottom-5 -left-5 -scale-y-100" /><Crop className="-bottom-5 -right-5 -scale-100" />
        {canvas}
      </figure>
      {bar && <div className="pt-3" style={{ gridColumn: 1, gridRow: 3 }}>{children}</div>}
    </div>
  );
}
