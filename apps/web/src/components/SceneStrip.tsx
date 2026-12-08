// Dải Cảnh ở thẻ Xem trước (D-86 mục 3, T-167/T-168): một hàng dưới thanh phát, vẽ các cảnh của timeline gốc (nhóm `sceneGroup`) đúng chỗ của chúng trên cả bài.
// Nhấp chọn cảnh (nhấp lại bỏ chọn) để ô phong cách áp vào đúng cảnh đó; nhấp đúp hoặc nút › mở precomp ở thẻ Chỉnh sửa; ←/→ chuyển giữa các cảnh;
// thả ô phong cách lên thanh = áp cho cảnh đó. Hàng ẩn khi chưa có nhóm cảnh.
import { useEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { clipsOf, sceneGroup } from '../lib/layerTimeline.ts';
import { PRESET_MIME, carriesPreset } from '../lib/presetDrag.ts';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { ChevronRight } from './Icons.tsx';
import type { WidgetSpec } from '@dawviz/render-core';
import type { Playback } from '../lib/playback.ts';

/** Thanh rộng từ ngần này px thì có nút › mở precomp. */
const WIDE = 72;

export interface SceneStripProps {
  /** Lớp của timeline gốc. */
  widgets: readonly WidgetSpec[];
  duration: number;
  /** Lớp đang chọn (id đầy đủ từ gốc; ở gốc thì cũng là id lớp). */
  selected: readonly string[];
  /** Chọn lớp `[id]`, hoặc bỏ chọn `[]`. */
  onSelect(ids: string[]): void;
  /** Mở precomp của lớp `id` ở thẻ Chỉnh sửa. */
  onOpen(id: string): void;
  /** Thả ô phong cách (`PRESET_MIME`) lên thanh của lớp `id`. */
  onDropPreset?(id: string, payload: string): void;
  /** Thả ô phong cách vào chỗ trống của dải (giữa các cảnh, D-87): `t` = giây tại điểm thả. */
  onDropStyleAt?(t: number, payload: string): void;
  name(w: WidgetSpec): string;
  /** Chọn một cảnh mà vạch phát đang ngoài cảnh thì tua tới đầu cảnh (đang trong cảnh thì giữ nguyên). */
  playback?: Pick<Playback, 'get' | 'seek'>;
}

export function SceneStrip({ widgets, duration, selected, onSelect, onOpen, onDropPreset, onDropStyleAt, name, playback }: SceneStripProps) {
  const { i18n } = useI18n();
  const ids = useMemo(() => sceneGroup(widgets, duration), [widgets, duration]);
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0), [over, setOver] = useState<string | null>(null);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const read = () => setW(el.clientWidth);
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read); ro.observe(el);
    return () => ro.disconnect();
  }, [ids.length]);
  if (!ids.length || !(duration > 0)) return null;
  const byId = new Map(widgets.map((x) => [x.id, x]));
  const cur = selected.length === 1 ? selected[0] : null;
  const move = (e: KeyboardEvent<HTMLElement>, id: string) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const j = ids.indexOf(id) + (e.key === 'ArrowLeft' ? -1 : 1);
    if (j < 0 || j >= ids.length) return;
    onSelect([ids[j]]);
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-testid="scene-strip-${CSS.escape(ids[j])}"]`)?.focus());
  };
  return (
    <div ref={box} role="group" aria-label={i18n.t('web.scene.strip')} className="relative mt-2 h-8 border border-line bg-surface" data-testid="scene-strip"
      {...(onDropStyleAt ? {
        onDragOver: (e: DragEvent<HTMLElement>) => { if (e.target !== e.currentTarget || !carriesPreset(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; },
        onDrop: (e: DragEvent<HTMLElement>) => {
          if (e.target !== e.currentTarget || !carriesPreset(e)) return; e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect(), pl = e.dataTransfer.getData(PRESET_MIME);
          if (pl && r.width > 0) onDropStyleAt(Math.min(duration, Math.max(0, (e.clientX - r.left) / r.width * duration)), pl);
        },
      } : {})}>
      {/* Cảnh chồng ngắn ở chỗ chuyển cảnh: ô sau (theo thời gian) vẽ sau nên phủ đuôi ô trước; nền đặc để chữ không đè nhau. */}
      {ids.map((id) => {
        const lw = byId.get(id); if (!lw) return null;
        const on = cur === id, label = name(lw);
        return clipsOf(lw, duration).map((c) => {
          const left = c.from / duration * 100, width = Math.max(0.3, (c.to - c.from) / duration * 100), wide = w * width / 100 >= WIDE;
          return (
            <div key={`${id}:${c.i}`} className="absolute inset-y-0" style={{ left: `${left}%`, width: `${width}%` }}>
              <button type="button" aria-pressed={on} tabIndex={c.i === 0 ? 0 : -1} data-testid={`scene-strip-${id}`} data-drop={over === id || undefined}
                title={i18n.t('web.scene.stripHint', { name: label })}
                onClick={() => { onSelect(on ? [] : [id]); if (!on && playback) { const t = playback.get().t; if (!clipsOf(lw, duration).some((x) => t >= x.from && t < x.to)) playback.seek(Math.min(...clipsOf(lw, duration).map((x) => x.from))); } }} onDoubleClick={() => onOpen(id)} onKeyDown={(e) => move(e, id)}
                {...(onDropPreset ? {
                  onDragOver: (e: DragEvent<HTMLElement>) => { if (!carriesPreset(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; if (over !== id) setOver(id); },
                  onDragLeave: () => setOver((o) => (o === id ? null : o)),
                  onDrop: (e: DragEvent<HTMLElement>) => { if (!carriesPreset(e)) return; e.preventDefault(); setOver(null); const pl = e.dataTransfer.getData(PRESET_MIME); if (pl) onDropPreset(id, pl); },
                } : {})}
                className={`relative flex h-full w-full items-center overflow-hidden border-r border-line px-1.5 text-left text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-focus ${on ? 'bg-fg font-bold text-page' : 'bg-surface text-fg hover:bg-raised'}`}>
                {on && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-accent" />}
                {over === id && <span aria-hidden className="pointer-events-none absolute inset-0 border-2 border-dashed border-fg" data-testid="drop-outline" />}
                <span className="min-w-0 truncate pl-1">{label}</span>
              </button>
              {wide && (
                <button type="button" tabIndex={-1} onClick={() => onOpen(id)} aria-label={i18n.t('web.layers.openComp', { name: label })} title={i18n.t('web.layers.openComp', { name: label })}
                  className={`absolute inset-y-0 right-0 z-10 grid w-5 place-items-center ${on ? 'text-page hover:bg-page/20' : 'text-muted hover:bg-raised hover:text-fg'}`} data-testid={`scene-strip-open-${id}`}>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        });
      })}
    </div>
  );
}
