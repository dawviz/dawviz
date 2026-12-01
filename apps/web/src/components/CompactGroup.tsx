// Nhóm điều khiển thu gọn khi chỗ hẹp: chỉ hiện mục đang chọn (nút tóm tắt); rê chuột, focus bàn phím hoặc bấm thì bung thành bảng nổi đè lên trên (không đẩy bố cục).
// Không gọn thì trả nguyên nhóm. Không bóng (No-Shadow-Card): bảng nổi dùng nền đặc và viền line-strong.
import { useRef, useState, type ReactNode } from 'react';

const CLOSE_DELAY_MS = 180;

export function CompactGroup({ compact, label, summary, summaryText, children, testId }: { compact: boolean; label: string; summary: ReactNode; /** Chữ của `summary` khi có (để tên truy cập chứa chữ đang hiện, WCAG 2.5.3). */ summaryText?: string; children: ReactNode; testId?: string }) {
  const [open, setOpen] = useState(false);
  const hovering = useRef(false); // chuột đang ở trên nhóm (kể cả chạm: trình duyệt phát mouseenter trước click)
  const skipFocus = useRef(false); // Esc trả focus về nút: lần focus đó không được mở lại bảng
  const root = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null), timer = useRef<number | undefined>(undefined);
  if (!compact) return <>{children}</>;
  const show = () => { window.clearTimeout(timer.current); setOpen(true); };
  const hide = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY_MS); };
  return (
    <div ref={root} className="relative shrink-0" data-testid={testId} onMouseEnter={() => { hovering.current = true; show(); }} onMouseLeave={() => { hovering.current = false; hide(); }} onFocus={() => { if (skipFocus.current) { skipFocus.current = false; return; } show(); }}
      onBlur={(e) => { if (!root.current?.contains(e.relatedTarget as Node | null)) hide(); }}
      onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); skipFocus.current = true; trigger.current?.focus(); window.setTimeout(() => { skipFocus.current = false; }, 0); } }}
      onClick={(e) => { if ((e.target as HTMLElement).closest('[role="radio"]')) setOpen(false); }}>
      <button ref={trigger} type="button" className="seg-btn flex h-7 items-center gap-1 rounded border border-control bg-page px-2 tabular-nums" aria-haspopup="true" aria-expanded={open} aria-label={summaryText ? `${summaryText}, ${label}` : label} title={label}
        onClick={() => { if (open && hovering.current) return; setOpen((v) => !v); }} data-testid={testId ? `${testId}-trigger` : undefined}>
        {summary}<span aria-hidden className="text-faint">▾</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 pt-1" data-testid={testId ? `${testId}-popover` : undefined}>
          <div role="group" className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded border border-line-strong bg-surface p-1.5" aria-label={label}>{children}</div>
        </div>
      )}
    </div>
  );
}
