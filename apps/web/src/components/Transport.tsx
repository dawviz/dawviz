// Thanh phát (Datamatics, UI-DIRECTION 8.7 mục 4): năm nút 32 px viền 1 px (về đầu, lùi một ô nhịp, phát, tới một ô nhịp, lặp);
// nút Phát là nút duy nhất tô đặc (nền mực, biểu tượng màu nền); Lặp bật = đảo nền + chấm nhấn 4 px. Vị trí nhạc `036.2.1` 24 px đậm,
// thời gian 12 px; cả hai gõ được để tua (SeekField: `12.3`, `+=2`; `1:30`, `+=10`); thanh tua cao 56 px: lớp sóng âm (sau này là mã vạch nốt), phần đã phát tô màu nhấn, đầu phát 2 px màu mực có mũi tên;
// hàng nhãn đoạn bài (marker của dự án) bên dưới. Theo dõi kho đồng hồ trực tiếp nên chỉ thanh này vẽ lại mỗi khung hình.
import { useLayoutEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { PRESET_MIME, carriesPreset } from '../lib/presetDrag.ts';
import { barPosAt, barStartSec, buildBarGrid, type UnifiedProjectAST } from '@dawviz/render-core';
import { parseTimeInput } from '../lib/timeText.ts';
import { parseBarPosInput } from '../lib/barPosText.ts';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { usePlayback, usePlaybackLoop, type Playback } from '../lib/playback.ts';
import { envelopeForSpan, peaksPath, placePeaks } from '../lib/audioPeaks.ts';
import { formatClock } from '../lib/timeFormat.ts';
import { Back, Forward, Pause, Play, Repeat, ToStart } from './Icons.tsx';
import { Barcode } from './Barcode.tsx';

const STEP = 5, WAVE_COLS = 600, ENV_COLS = 400, WAVE_H = 40;
export interface WaveData { peaks: Float32Array; durationSec: number }
const btn = 'relative grid h-8 w-8 shrink-0 place-items-center border border-control text-fg hover:border-line-strong';

/** Vị trí nhạc dạng `ô.phách.phần-tư-phách`, ô nhịp đệm 3 chữ số (`036.2.1`). Hàm thuần, xuất để test. */
export function musicPos(p: { bar: number; beat: number; beatPhase: number }): string {
  return `${String(p.bar).padStart(3, '0')}.${p.beat}.${Math.min(4, Math.floor(p.beatPhase * 4) + 1)}`;
}

export function Transport({ playback, duration, wave, offsetMs = 0, ast, compact = false, onDropStyleAt }: { playback: Playback; duration: number; wave?: WaveData | null; offsetMs?: number; /** Thả ô phong cách lên thanh tua (D-87): `t` = giây tại điểm thả. */ onDropStyleAt?(t: number, payload: string): void; /** Có thì lùi/tới theo ô nhịp, hiện vị trí nhạc và nhãn đoạn bài. */ ast?: UnifiedProjectAST | null; /** Thanh gọn một hàng cho thẻ Chỉnh sửa (phác thảo editor-*.webp): nút, thời gian, thanh tua mã vạch 20 px, độ dài, lặp. */ compact?: boolean }) {
  const { i18n } = useI18n();
  const t = usePlayback(playback, (s) => s.t);
  const playing = usePlayback(playback, (s) => s.playing);
  const label = playing ? i18n.t('web.pause') : i18n.t('web.play');
  const hint = (l: string, key: string) => i18n.t('web.shortcut', { label: l, key: i18n.t(key) });
  const looping = usePlaybackLoop(playback);
  const loopSpec = playback.getLoop();
  const loop = loopSpec === 'all' ? { start: 0, end: duration } : loopSpec;
  const loopLabel = looping ? i18n.t('web.loop.on') : i18n.t('web.loop.off');
  const grid = useMemo(() => (ast ? buildBarGrid(ast.tempoMap, ast.meta.internalPPQ || 960) : null), [ast]);
  const markers = useMemo(() => (ast?.meta.markers ?? []).filter((m) => m.timeSeconds >= 0 && m.timeSeconds < duration), [ast, duration]);
  const path = useMemo(() => (wave && duration > 0 ? peaksPath(placePeaks(wave.peaks, wave.durationSec, offsetMs / 1000, duration, WAVE_COLS), WAVE_H) : ''), [wave, duration, offsetMs]);
  // Đường bao âm thanh cho đường sin của mã vạch: căn theo độ dài bài (phần mã vạch phủ), dịch theo offset; không có âm thanh = không có sin (D-86).
  const spanSec = ast?.meta.totalDurationSeconds ?? 0;
  const envelope = useMemo(() => (wave && spanSec > 0 ? envelopeForSpan(wave.peaks, wave.durationSec, offsetMs / 1000, spanSec, ENV_COLS) : undefined), [wave, offsetMs, spanSec]);
  const pct = duration > 0 ? Math.min(100, (t / duration) * 100) : 0;
  const pos = grid ? barPosAt(grid, t) : null;
  // Lùi: về đầu ô đang phát (nếu đã vào ô quá 0,25 s) hoặc về ô trước; tới: đầu ô sau. Không có lưới ô nhịp thì ±5 giây.
  const stepBar = (dir: -1 | 1) => {
    if (!grid || !pos) { playback.nudge(dir * STEP); return; }
    const cur = barStartSec(grid, pos.bar - 1);
    const target = dir > 0 ? barStartSec(grid, pos.bar) : t - cur > 0.25 ? cur : barStartSec(grid, Math.max(0, pos.bar - 2));
    playback.seek(Math.max(0, Math.min(duration, target)));
  };
  const backLabel = grid ? i18n.t('web.backBar') : i18n.t('web.back'), fwdLabel = grid ? i18n.t('web.forwardBar') : i18n.t('web.forward');
  // Ô thời gian và ô vị trí nhạc: gõ được, đồng hồ vẫn chạy khi chưa gõ (SeekField).
  const clock = (
    <SeekField shown={formatClock(t)} minChars={formatClock(duration).length} label={i18n.t('web.seekTo')} testId="transport-time" onSeek={(v) => playback.seek(v)}
      parse={(s) => { const v = parseTimeInput(s, t); return v === null || v > duration + 1e-9 ? null : v; }}
      className={`py-0.5 text-sm ${playing ? 'text-fg' : 'text-muted'}`} />
  );
  const posField = (cls: string) => grid && pos && (
    <SeekField shown={musicPos(pos)} minChars={9} label={i18n.t('web.seekBar')} testId="transport-pos" onSeek={(v) => playback.seek(v)}
      parse={(s) => parseBarPosInput(s, grid, t, duration)} className={cls} />
  );
  const [dropAt, setDropAt] = useState<number | null>(null);
  const dropT = (e: DragEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); return r.width > 0 ? Math.min(duration, Math.max(0, (e.clientX - r.left) / r.width * duration)) : 0; };
  const dropProps = onDropStyleAt ? {
    onDragOver: (e: DragEvent<HTMLElement>) => { if (!carriesPreset(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; setDropAt(dropT(e)); },
    onDragLeave: () => setDropAt(null),
    onDrop: (e: DragEvent<HTMLElement>) => { if (!carriesPreset(e)) return; e.preventDefault(); setDropAt(null); const pl = e.dataTransfer.getData(PRESET_MIME); if (pl) onDropStyleAt(dropT(e), pl); },
  } : {};
  const scrub = (h: string, barcodeH: number, pitch: number, sine: boolean) => (
    <div {...dropProps} className={`tp-scrub relative ${h} border border-control has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus`}>
      {loop && duration > 0 && (
        <span aria-hidden data-testid="loop-region" className="pointer-events-none absolute inset-y-0 bg-accent/10"
          style={{ left: `${(loop.start / duration) * 100}%`, width: `${((loop.end - loop.start) / duration) * 100}%` }} />
      )}
      {/* Mã vạch nốt của cả bài (+ sin khi đã nạp âm thanh); rộng theo độ dài dự án trong độ dài phát (âm thanh có thể dài hơn). */}
      {ast && duration > 0 && (
        <div className="pointer-events-none absolute inset-y-0 left-0 py-0.5" style={{ width: `${Math.min(100, (ast.meta.totalDurationSeconds / duration) * 100)}%` }}>
          <Barcode ast={ast} played={ast.meta.totalDurationSeconds > 0 ? Math.min(1, t / ast.meta.totalDurationSeconds) : 0} height={barcodeH} pitch={pitch} sine={sine} envelope={envelope} />
        </div>
      )}
      {!ast && path && (
        <svg viewBox={`0 0 ${WAVE_COLS} ${WAVE_H}`} preserveAspectRatio="none" aria-hidden data-testid="waveform"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-full w-full -translate-y-1/2 text-faint">
          <path d={path} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
          <g className="text-accent" style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}><path d={path} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" /></g>
        </svg>
      )}
      {!ast && !path && <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 bg-accent/15" style={{ width: `${pct}%` }} data-testid="scrub-played" />}
      {dropAt !== null && duration > 0 && <span aria-hidden className="pointer-events-none absolute inset-y-0 z-10 border-l-2 border-dashed border-fg" style={{ left: `${(dropAt / duration) * 100}%` }} data-testid="style-drop-at" />}
      <span aria-hidden className="tp-head pointer-events-none absolute -bottom-1 -top-2 w-0.5 -translate-x-px bg-fg" style={{ left: `${pct}%` }} />
      <input aria-label={i18n.t('web.seek')} aria-valuetext={formatClock(t)} type="range" min={0} max={duration} step={0.01} value={t}
        onChange={(e) => playback.seek(Number(e.target.value))} className="tp-range absolute inset-0 m-0 h-full w-full" />
    </div>
  );
  if (compact) {
    const ib = 'grid h-7 w-7 shrink-0 place-items-center text-muted hover:text-fg';
    return (
      <div className="tpc" data-testid="transport">
      <div className="tpc-in">
        <button type="button" className={ib} onClick={() => playback.seek(0)} aria-label={i18n.t('web.toStart')} aria-keyshortcuts="Home" title={hint(i18n.t('web.toStart'), 'web.key.home')}><ToStart /></button>
        <button type="button" className={ib} onClick={() => stepBar(-1)} aria-label={backLabel} title={backLabel}><Back /></button>
        <button type="button" onClick={() => playback.toggle()} aria-label={label} aria-keyshortcuts="Space" title={hint(label, 'web.key.space')}
          className="grid h-7 w-8 shrink-0 place-items-center border border-fg bg-fg text-page" data-testid="play">{playing ? <Pause /> : <Play />}</button>
        <button type="button" className={ib} onClick={() => stepBar(1)} aria-label={fwdLabel} title={fwdLabel}><Forward /></button>
        {posField('py-0.5 text-base font-bold leading-none text-fg')}
        {clock}
        <div className="tpc-scrub min-w-[4rem] flex-1">{scrub('h-6', 20, 2, true)}</div>
        <span className="shrink-0 whitespace-nowrap text-sm tabular-nums text-muted" data-testid="transport-duration">{formatClock(duration)}</span>
        <button type="button" className={`${ib} tp-loop relative`} aria-pressed={looping} aria-label={i18n.t('web.loop')} title={loopLabel}
          onClick={() => playback.setLoop(looping ? null : 'all')} data-testid="loop"><Repeat /></button>
      </div>
      </div>
    );
  }
  return (
    <div className="tp" data-testid="transport">
      <div className="tp-row">
        <div className="flex shrink-0 items-center gap-1">
          <button type="button" className={btn} onClick={() => playback.seek(0)} aria-label={i18n.t('web.toStart')} aria-keyshortcuts="Home" title={hint(i18n.t('web.toStart'), 'web.key.home')}><ToStart /></button>
          <button type="button" className={btn} onClick={() => stepBar(-1)} aria-label={backLabel} title={backLabel}><Back /></button>
          <button type="button" onClick={() => playback.toggle()} aria-label={label} aria-keyshortcuts="Space" title={hint(label, 'web.key.space')}
            className="grid h-8 w-10 shrink-0 place-items-center border border-fg bg-fg text-page hover:ring-1 hover:ring-line-strong hover:ring-offset-2 hover:ring-offset-page" data-testid="play">
            {playing ? <Pause /> : <Play />}
          </button>
          <button type="button" className={btn} onClick={() => stepBar(1)} aria-label={fwdLabel} title={fwdLabel}><Forward /></button>
          <button type="button" className={`${btn} tp-loop`} aria-pressed={looping} aria-label={i18n.t('web.loop')} title={loopLabel}
            onClick={() => playback.setLoop(looping ? null : 'all')} data-testid="loop"><Repeat /></button>
        </div>
        {posField('tp-pos py-0.5 text-2xl font-bold leading-none text-fg')}
        <span className="tp-time flex items-center gap-1 whitespace-nowrap text-sm text-muted">
          {clock}
          <span aria-hidden>/</span>
          <span className="tabular-nums" data-testid="transport-duration">{formatClock(duration)}</span>
        </span>
      </div>
      {/* Thanh tua 56 px: ô trượt gốc phủ kín (đọc màn hình, phím mũi tên), các lớp vẽ nằm dưới nó và không nhận chuột. */}
      <div className="mt-3">{scrub('h-14', 46, 3, true)}</div>
      <div className="relative mt-1 h-4 overflow-hidden text-xs text-muted" aria-hidden data-testid="transport-sections">
        {duration > 0 && markers.map((m, i) => (
          <span key={i} className="absolute inset-y-0 whitespace-nowrap border-l border-line-strong pl-1 leading-4" style={{ left: `${(m.timeSeconds / duration) * 100}%` }}>{m.name}</span>
        ))}
      </div>
    </div>
  );
}

/**
 * Ô tua gõ được (thời gian hoặc vị trí nhạc): nhấp vào, gõ rồi Enter (hoặc rời ô) để tua; Esc huỷ.
 * Chưa gõ phím sửa thì ô vẫn chạy theo đồng hồ (kể cả khi đang phát) và rời ô không tua; chỉ khi nội dung đã sửa mới tua.
 * `parse` trả giây hoặc null (sai: viền báo lỗi, giữ chỗ cũ).
 */
function SeekField({ shown, parse, onSeek, label, testId, className, minChars = 0 }: { /** Bề rộng tối thiểu (ký tự), vd. độ dài bài để ô không co giãn khi đồng hồ chạy. */ minChars?: number; shown: string; parse(s: string): number | null; onSeek(v: number): void; label: string; testId: string; className: string }) {
  const [draft, setDraftState] = useState<string | null>(null); // null = chưa sửa: hiện đồng hồ đang chạy
  const [bad, setBad] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  // Bản mới nhất cho onBlur (blur có thể chạy ngay trong cùng sự kiện, trước khi vẽ lại); vùng chọn để giữ khi đồng hồ chạy.
  const cur = useRef<string | null>(null), fresh = useRef(false), sel = useRef<{ a: number; b: number; all: boolean } | null>(null);
  // Chuỗi đồng hồ đã hiện trong ô từ lúc có tiêu điểm: bộ gõ (fcitx/ibus...), tiện ích trình duyệt hay tự điền có thể bắn lại `input` với đúng chuỗi cũ khi chuyển tiêu điểm;
  // coi đó là sửa thì rời ô sẽ tua về chuỗi cũ (lùi vài chục ms rồi khựng khi đang phát). Chuỗi trùng một giá trị đã hiện thì không phải do người dùng gõ.
  const seen = useRef<Set<string>>(new Set());
  const setDraft = (v: string | null) => { cur.current = v; setDraftState(v); };
  const remember = (el: HTMLInputElement) => { const a = el.selectionStart ?? 0, b = el.selectionEnd ?? 0; sel.current = { a, b, all: a === 0 && b === el.value.length }; };
  // React đặt lại value mỗi khung thì trình duyệt đưa con trỏ về cuối: đặt lại vùng chọn cũ (đang chọn hết thì chọn hết chuỗi mới).
  useLayoutEffect(() => {
    const el = ref.current, s = sel.current;
    if (!el || draft !== null || !s || el.ownerDocument.activeElement !== el) return;
    seen.current.add(el.value);
    const n = el.value.length;
    if (s.all) el.setSelectionRange(0, n); else el.setSelectionRange(Math.min(s.a, n), Math.min(s.b, n));
  }, [shown, draft]);
  /** Áp chuỗi đã sửa: hợp lệ thì tua và thôi sửa (true); sai thì báo lỗi, vẫn đang sửa (false). Chưa sửa: không tua. */
  const commit = (): boolean => {
    const s = cur.current;
    if (s === null) return true;
    const v = parse(s);
    if (v === null) { setBad(true); return false; }
    setDraft(null); setBad(false); onSeek(v); return true;
  };
  const cancel = () => { setDraft(null); setBad(false); };
  const chars = Math.max(minChars, shown.length, draft?.length ?? 0);
  return (
    <input ref={ref} type="text" inputMode="decimal" autoComplete="off" spellCheck={false} aria-label={label} title={label} aria-invalid={bad || undefined} data-testid={testId}
      value={draft ?? shown}
      // Chọn sẵn cả chuỗi để gõ đè ngay; lần nhả chuột đầu sau khi nhấp vào không được bỏ vùng chọn đó.
      onFocus={(e) => { setBad(false); seen.current = new Set([e.target.value]); e.target.select(); remember(e.target); fresh.current = true; }}
      onMouseUp={(e) => { if (fresh.current) { e.preventDefault(); fresh.current = false; } }}
      onSelect={(e) => { if (cur.current === null) remember(e.currentTarget); }}
      onChange={(e) => { if (cur.current === null && seen.current.has(e.target.value)) return; setDraft(e.target.value); setBad(false); }}
      onBlur={() => { sel.current = null; seen.current.clear(); if (cur.current !== null && !commit()) cancel(); }} // rời ô: chưa sửa thì thôi; chuỗi sai thì bỏ, không tua
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); if (commit()) e.currentTarget.blur(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); e.currentTarget.blur(); }
      }}
      // Ô rộng theo nội dung (chữ số đều bề rộng = 1ch) cộng lề trong px-1 và viền: không cắt chữ khi bài dài hay cỡ chữ khác (T-128).
      style={{ width: `calc(${chars}ch + 0.5rem + 2px)` }}
      className={`shrink-0 border bg-transparent px-1 tabular-nums outline-none hover:border-control focus:border-focus focus:bg-raised ${bad ? 'border-danger' : 'border-transparent'} ${className}`} />
  );
}
