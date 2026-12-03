// Hộp thoại Xuất video (T-09, REQ-EXPORT-00/05/06). Chọn cỡ/FPS/chất lượng → tóm tắt pre-flight (kích thước thực, dung lượng,
// định dạng sẽ dùng, cảnh báo) → xuất trong Export Worker với tiến độ và nút Hủy. Phần tính toán ở lib/exportPlan.ts.
import { useEffect, useMemo, useRef, useState } from 'react';
import { flattenScene, type Derived, type SceneDocument, type UnifiedProjectAST } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import type { AudioAsset } from '../lib/audioAsset.ts';
import { ExportError, startExport, type ExportHandle } from '../lib/exportClient.ts';
import { ZIP_WARN_BYTES, estimatePngBytes, safeBase, vp9AlphaUsable, type DirTarget } from '../lib/pngSequence.ts';
import { radioKeys } from '../lib/a11y.ts';
import { clickIsKeyboard, startPaintDrag } from '../lib/paintDrag.ts';
import { useAssets, type ExportAssets } from '../lib/assetsRuntime.ts';
import { missingAssets, missingFonts } from '../lib/sessionAssets.ts';
import type { FileTarget } from '../lib/exportProtocol.ts';
import { AUDIO_LABEL, CONTAINER_EXT, CONTAINER_LABEL, CONTAINER_MIME, FPS_CHOICES, MAX_EDGE, MIN_SHORT_EDGE, VIDEO_LABEL, autoChoice, detectSupport, exportBaseName, exportDuration, fitRect, heightForWidth, manualChoice, parseAspect, normalizeRange, normalizeSelection, optionsFor, preflight, sizeForClass, sizeFromCustom, sliceAudioForRange, usableContainers, widthForHeight, type AudioId, type CodecChoice, type CodecProbe, type ContainerId, type Fps, type ProgressInfo, type Quality, type ResolutionClass, type Selection, type Support, type VideoId } from '../lib/exportPlan.ts';
import { downsample, formatExportReport, type ExportReport, type ExportStats } from '../lib/exportStats.ts';
import { isExportBusy, tryExportLock, type ExportLock } from '../lib/exportLock.ts';
import { makeExportWorker } from '../lib/exportWorker.ts';
import { runDiagnostics } from '../lib/exportDiagnostics.ts';
import pkg from '../../package.json';
import { Select } from './Select.tsx';
import { NumberField } from './NumberField.tsx';
import { TimeField } from './TimeField.tsx';

const CLASSES: ResolutionClass[] = [720, 1080, 2160];
/** Ô Kích thước: ba mốc hoặc "Tuỳ chỉnh" (rộng × cao, D-26). */
type SizeChoice = ResolutionClass | 'custom';
const RATIO_CHOICES = ['16:9', '9:16', '1:1', '4:3', '3:4', '4:5', '21:9', '2.39:1'] as const;
const PX = { min: 2, max: 8192, step: 2, units: { px: 1 } };
const CLASS_LABEL: Record<ResolutionClass, string> = { 720: '720p', 1080: '1080p', 2160: '4K' };
const QUALITIES: Quality[] = ['low', 'medium', 'high'];

/** Dò hỗ trợ thật của trình duyệt; không có WebCodecs thì mọi cấu hình đều "không hỗ trợ". */
export const browserProbe: CodecProbe = {
  video: async (c) => typeof VideoEncoder !== 'undefined' && !!(await VideoEncoder.isConfigSupported(c)).supported,
  audio: async (c) => typeof AudioEncoder !== 'undefined' && !!(await AudioEncoder.isConfigSupported(c)).supported,
};

type Phase = 'setup' | 'running' | 'done' | 'error';
type SaveHandle = FileTarget;
type SavePicker = (o: { suggestedName: string; types: { description: string; accept: Record<string, string[]> }[] }) => Promise<SaveHandle>;

const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;
const baseOf = (n: string) => (n.replace(/\.[^.]+$/, '') || 'dawviz').replace(/[\\/:*?"<>|]+/g, '_');

/** Xuất do agent điều khiển (`?agent=1`, lib/agentApi.ts): cấu hình đặt sẵn, tự bắt đầu khi đã dò xong bộ mã hoá, không hỏi nơi lưu, báo kết quả qua `onFinish`. */
export interface AutoExport {
  resolution?: ResolutionClass; fps?: Fps; quality?: Quality; kind?: 'video' | 'png';
  /** Kích thước tuỳ ý (cả hai cùng có thì thay `resolution`). */
  width?: number; height?: number;
  /** Chỉ xuất đoạn này (giây dự án). */
  range?: { start: number; end: number };
  /** Chỉ đưa các lớp gốc này vào lần xuất (id lớp). */
  layers?: string[];
  onFinish(r: { blob: Blob | null; name: string; bytes: number; ms: number } | { error: string }): void }
export function ExportDialog({ scene, ast, derived, audio, offsetMs, projectSec, fileName, advanced = false, styleId, styleName, onClose, auto, layerName }: {
  /** Tên hiển thị của lớp (như cột lớp ở Timeline); vắng thì tên riêng hoặc loại widget. */
  layerName?(id: string): string;
  styleId?: string; styleName?: string; scene: SceneDocument; ast: UnifiedProjectAST; derived: Derived; audio: AudioAsset | null; offsetMs: number; projectSec: number; fileName: string; advanced?: boolean; onClose(): void; auto?: AutoExport;
}) {
  const { i18n } = useI18n();
  const assetsApi = useAssets();
  const { designWidth: DW, designHeight: DH } = scene.canvas;
  const autoCustom = !!(auto?.width && auto?.height);
  const [cls, setCls] = useState<SizeChoice>(autoCustom ? 'custom' : auto?.resolution ?? 1080);
  // Kích thước tuỳ ý (D-26): rộng × cao; "giữ tỉ lệ" thì sửa một ô, ô kia tự tính theo tỉ lệ khung video.
  const [custom, setCustom] = useState(() => (autoCustom ? { w: auto!.width!, h: auto!.height! } : { w: sizeForClass(DW, DH, 1080).width, h: sizeForClass(DW, DH, 1080).height }));
  const [keepRatio, setKeepRatio] = useState(!autoCustom);
  // Tỉ lệ khi giữ tỉ lệ (D-26): theo khung video, một tỉ lệ có sẵn, hoặc W:H tự gõ (parseAspect).
  const [ratioSel, setRatioSel] = useState<string>('frame');
  const [ratioText, setRatioText] = useState('');
  const ratio: [number, number] = ratioSel === 'frame' ? [DW, DH] : ratioSel === 'custom' ? (parseAspect(ratioText) ?? [DW, DH]) : (parseAspect(ratioSel) ?? [DW, DH]);
  const ratioBad = ratioSel === 'custom' && !parseAspect(ratioText);
  // Đoạn xuất Start→End (D-10); `end` null = tới hết bài.
  const [part, setPart] = useState(!!auto?.range);
  const [rStart, setRStart] = useState(auto?.range?.start ?? 0);
  const [rEnd, setREnd] = useState<number | null>(auto?.range?.end ?? null);
  // Chọn lớp cho lần xuất này (T-55): lớp gốc bị bỏ ra; mặc định không bỏ lớp nào.
  const roots = useMemo(() => [...scene.widgets].sort((a, b) => b.zIndex - a.zIndex), [scene]);
  const [excluded, setExcluded] = useState<ReadonlySet<string>>(() => new Set(auto?.layers ? scene.widgets.filter((w) => !auto.layers!.includes(w.id)).map((w) => w.id) : []));
  // Kéo qua các ô tick để chọn/bỏ nhanh (lib/paintDrag.ts, như mắt/khoá ở danh sách lớp và track): ô đầu tiên đảo, mọi ô kéo qua nhận cùng giá trị.
  const liveExcluded = useRef(excluded); liveExcluded.current = excluded;
  const toggleLayer = (id: string, on: boolean) => { const n = new Set(liveExcluded.current); if (on) n.delete(id); else n.add(id); liveExcluded.current = n; setExcluded(n); };
  const paintLayers = (e: React.PointerEvent<HTMLElement>) => startPaintDrag(e, { current: (_k, id) => !liveExcluded.current.has(id), apply: (_k, id, on) => toggleLayer(id, on) });
  const [fps, setFps] = useState<Fps>(auto?.fps ?? 30);
  const [quality, setQuality] = useState<Quality>(auto?.quality ?? 'medium');
  const [phase, setPhase] = useState<Phase>('setup');
  const [progress, setProgress] = useState<ProgressInfo | null>(null);
  const [support, setSupport] = useState<Support | 'checking'>('checking');
  const [sel, setSel] = useState<Selection>({ container: 'mp4', video: 'avc', audio: 'aac' });
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState<ExportStats | null>(null);
  const [finalReport, setFinalReport] = useState<ExportReport | null>(null);
  const [copiedRun, setCopiedRun] = useState(false);
  const thumbCanvas = useRef<HTMLCanvasElement>(null);
  const points = useRef<Array<[number, number]>>([]);
  const startedAt = useRef(0);
  const lastProgress = useRef<ProgressInfo | null>(null);
  const exportLock = useRef<ExportLock | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string>('ERR_EXPORT_FAILED');
  const [result, setResult] = useState<{ url: string | null; name: string; bytes: number; ms: number } | null>(null);
  const handle = useRef<ExportHandle | null>(null);
  const lock = useRef<{ release(): Promise<void> } | null>(null);
  const startBtn = useRef<HTMLButtonElement>(null);
  const [report, setReport] = useState<string | 'running' | null>(null);
  const [copied, setCopied] = useState(false);
  // T-55: video hoặc chuỗi PNG trong suốt (+ .wav). VP9 có alpha chỉ phát hiện để báo.
  const [kind, setKind] = useState<'video' | 'png'>(auto?.kind ?? 'video');
  const [wav, setWav] = useState(true);
  const [vp9Alpha, setVp9Alpha] = useState<boolean | null>(null);

  const customSize = useMemo(() => (cls === 'custom' ? sizeFromCustom(custom.w, custom.h) : null), [cls, custom]);
  const tooSmall = cls === 'custom' && !customSize;
  // Kích thước quá nhỏ: vẫn cần một kích thước để tính ước tính, nhưng nút Bắt đầu bị khoá.
  const size = useMemo(() => customSize ?? sizeForClass(DW, DH, cls === 'custom' ? 720 : cls), [customSize, DW, DH, cls]);
  const letterbox = !fitRect(DW, DH, size.width, size.height).fits;
  const whole = useMemo(() => exportDuration({ projectSec, audioSec: audio ? Math.max(0, offsetMs / 1000 + audio.durationSec) : 0 }), [projectSec, audio, offsetMs]);
  const span = useMemo(() => normalizeRange({ start: rStart, end: rEnd ?? whole.duration }, whole.duration, 1 / fps), [rStart, rEnd, whole, fps]);
  const range = useMemo(() => (part ? exportDuration({ projectSec, range: span }) : whole), [part, projectSec, span, whole]);
  const rangeBad = part && !span.ok;
  const layers = excluded.size ? roots.filter((w) => !excluded.has(w.id)).map((w) => w.id) : undefined;
  const noLayers = !!layers && layers.length === 0;
  const invalid = tooSmall || rangeBad || noLayers;
  const lname = (w: (typeof roots)[number]) => layerName?.(w.id) ?? w.name ?? (i18n.has(`web.widget.${w.type}`) ? i18n.t(`web.widget.${w.type}`) : w.type);
  // Tên tệp chốt trước khi render (D-26): tên dự án + rộng×cao + fps (+ đoạn).
  const outBase = exportBaseName(baseOf(fileName), { width: size.width, height: size.height, fps, range: part ? span : null });
  const pngBase = exportBaseName(safeBase(baseOf(fileName)), { width: size.width, height: size.height, fps, range: part ? span : null });
  // Bản nhạc còn đang viết (D-63): chưa cho xuất, nếu không widget sẽ trống trong video.
  const notationPending = flattenScene(scene).widgets.some((w) => w.type === 'NOTATION' && w.visible && !derived.notation?.has(w.id));
  // Agent: không hỏi nơi lưu (không có người bấm hộp thoại của hệ điều hành); kết quả về dạng Blob.
  const hasFsa = !auto && typeof window !== 'undefined' && 'showSaveFilePicker' in window;
  const pre = useMemo(() => preflight({ width: size.width, height: size.height, fps, quality, duration: range.duration, hasAudio: !!audio, hasFileSystemAccess: hasFsa }), [size, fps, quality, range, audio, hasFsa]);

  const hasDirPicker = !auto && typeof window !== 'undefined' && 'showDirectoryPicker' in window;
  const pngBytes = useMemo(() => estimatePngBytes({ width: size.width, height: size.height, frames: pre.frames, ...(audio && wav ? { wavSeconds: range.duration, sampleRate: audio.buffer.sampleRate, channels: audio.buffer.numberOfChannels } : {}) }), [size, pre.frames, audio, wav, range]);
  const probeDelay = useRef(0); // lần dò đầu chạy ngay; các lần sau (đổi cỡ, fps…) chờ 200 ms
  // Kéo/gõ cỡ xuất sinh nhiều giá trị liên tiếp: chờ 200 ms rồi mới dò bộ mã hoá, và giữ kết quả cũ trong lúc dò (không nháy về 'đang kiểm' làm các ô định dạng giật).
  useEffect(() => { let live = true; const id = setTimeout(() => void vp9AlphaUsable(size.width, size.height).then((v) => live && setVp9Alpha(v)), probeDelay.current); return () => { live = false; clearTimeout(id); }; }, [size]);
  useEffect(() => {
    let live = true;
    const id = setTimeout(() => {
      probeDelay.current = 200;
      detectSupport(browserProbe, { width: size.width, height: size.height, fps, bitrate: pre.bitrate, sampleRate: audio?.buffer.sampleRate, channels: audio?.buffer.numberOfChannels })
        .then((x) => live && setSupport(x), () => live && setSupport({ video: {}, audio: new Set() }));
    }, probeDelay.current);
    return () => { live = false; clearTimeout(id); };
  }, [size, fps, pre.bitrate, audio]);
  // Cơ bản: tự chọn theo thứ tự ưu tiên. Nâng cao: ba ô phụ thuộc nhau; lựa chọn luôn được đưa về trạng thái hợp lệ với định dạng đang chọn.
  const effSel = useMemo(() => (support === 'checking' ? null : normalizeSelection(sel, support, !!audio)), [support, sel, audio]);
  const choice: CodecChoice | null | 'checking' = useMemo(() => {
    if (support === 'checking') return 'checking';
    return advanced ? manualChoice(support, sel, !!audio) : autoChoice(support, !!audio);
  }, [support, sel, advanced, audio]);
  // Báo sớm khi tab khác đang xuất (kiểm lại mỗi 2 giây khi đang ở màn cấu hình).
  useEffect(() => {
    if (phase === 'running' || phase === 'done') return;
    let live = true;
    const tick = () => { void isExportBusy().then((b) => { if (live) setBusy(b); }); };
    tick();
    const id = window.setInterval(tick, 2000);
    return () => { live = false; window.clearInterval(id); };
  }, [phase]);

  useEffect(() => { startBtn.current?.focus(); }, []);
  // Agent: bắt đầu ngay khi đã biết bộ mã hoá (và Bản nhạc đã viết xong); không có bộ mã hoá nào thì báo lỗi.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!auto || autoStarted.current || phase !== 'setup') return;
    if (kind === 'video' && choice === 'checking') return;
    if (notationPending) return;
    autoStarted.current = true;
    if (invalid) { auto.onFinish({ error: tooSmall ? 'invalid size: short side must be at least 128 px' : rangeBad ? 'invalid range: end must be after start' : 'no layers selected' }); return; }
    if (kind === 'video' && !choice) { auto.onFinish({ error: 'unsupported: no video encoder for this size/fps in this browser' }); return; }
    void start();
  }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && phase !== 'running') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, onClose]);
  // Dừng Worker và nhả khoá màn hình nếu đóng hộp thoại giữa chừng; thu hồi URL tải về.
  useEffect(() => () => { handle.current?.cancel(); void lock.current?.release(); exportLock.current?.release(); }, []);
  useEffect(() => () => { if (result?.url) URL.revokeObjectURL(result.url); }, [result]);

  const QUALITY_LABEL: Record<Quality, string> = { low: i18n.t('web.export.quality.low'), medium: i18n.t('web.export.quality.medium'), high: i18n.t('web.export.quality.high') };
  const notes: string[] = [];
  const NOTE: Record<string, string> = {
    ROUNDED_EVEN: i18n.t('web.export.note.ROUNDED_EVEN'), SCALED_DOWN: i18n.t('web.export.note.SCALED_DOWN'),
    NO_AUDIO_ENCODER: i18n.t('web.export.note.NO_AUDIO_ENCODER'), WEBM_NO_H264: i18n.t('web.export.note.WEBM_NO_H264'),
    AUDIO_FALLBACK: choice && choice !== 'checking' && choice.audioCodec ? i18n.t('web.export.note.AUDIO_FALLBACK', { codec: AUDIO_LABEL[choice.audioCodec] }) : '',
    LARGE_IN_MEMORY: i18n.t('web.export.note.LARGE_IN_MEMORY'), SAVE_AFTER: i18n.t('web.export.note.SAVE_AFTER'),
  };
  // Ghi chú về kích thước và tài nguyên: đúng cho cả video lẫn chuỗi PNG.
  const common: string[] = size.notes.map((n) => NOTE[n]);
  if (letterbox) common.push(i18n.t('web.export.note.LETTERBOX'));
  if (choice && choice !== 'checking') for (const n of choice.notices) notes.push(NOTE[n]);
  for (const w of pre.warnings) notes.push(NOTE[w]);
  // Pre-flight tài nguyên (T-21): ảnh widget dùng mà phiên chưa có thì báo trước khi xuất.
  const missing = missingAssets(scene, new Set(derived.images?.keys() ?? []));
  if (missing.length) common.push(i18n.t('web.export.note.MISSING_ASSETS', { n: missing.length }));
  // Phông chưa nạp (cùng cách xác định "đã nạp" như cảnh báo ở thẻ Phong cách: phông đóng gói + phông tài nguyên phiên).
  const noFonts = missingFonts(scene, assetsApi.list.flatMap((a) => a.family ? [a.family] : []));
  if (noFonts.length) common.push(i18n.t('web.export.note.MISSING_FONTS', { n: noFonts.length, list: noFonts.slice(0, 3).join(', ') + (noFonts.length > 3 ? '…' : '') }));
  // Lỗi chặn xuất (nút Bắt đầu bị khoá): nói rõ vì sao.
  const blockers = [tooSmall && i18n.t('web.export.note.TOO_SMALL', { min: MIN_SHORT_EDGE, max: MAX_EDGE }), rangeBad && i18n.t('web.export.note.RANGE_EMPTY'), noLayers && i18n.t('web.export.note.NO_LAYERS')].filter(Boolean) as string[];
  if (!hasFsa) notes.push(NOTE.SAVE_AFTER);

  const format = choice && choice !== 'checking'
    ? `${CONTAINER_LABEL[choice.container]} · ${VIDEO_LABEL[choice.video]}${choice.audioCodec ? ` + ${AUDIO_LABEL[choice.audioCodec]}` : ''}`
    : null;

  const start = async () => {
    if (kind === 'video' && (!choice || choice === 'checking')) return;
    if (invalid) return;
    // Chuỗi PNG không cần bộ mã hoá video: giữ chỗ để thông điệp đủ trường (Worker bỏ qua).
    const codec: CodecChoice = choice && choice !== 'checking' ? choice : { container: 'mp4', video: 'avc', videoCodec: 'png', audioCodec: null, notices: [] };
    setError(null); setErrorCode('ERR_EXPORT_FAILED');
    // Một tab xuất mỗi lần: lấy khoá trước khi hỏi nơi lưu để không bắt người dùng chọn tệp rồi mới báo bận.
    const got = await tryExportLock();
    if (!got) { setBusy(true); return; }
    exportLock.current = got;
    const freeLock = () => { exportLock.current?.release(); exportLock.current = null; };
    const isPng = kind === 'png', base = pngBase;
    const ext = isPng ? 'zip' : CONTAINER_EXT[codec.container];
    const suggestedName = `${isPng ? pngBase : outBase}.${ext}`;
    let file: SaveHandle | undefined;
    let dir: DirTarget | undefined;
    if (isPng && hasDirPicker) {
      try { dir = await (window as unknown as { showDirectoryPicker(o: object): Promise<DirTarget> }).showDirectoryPicker({ id: 'dawviz-png', mode: 'readwrite' }); }
      catch (e) { if ((e as DOMException)?.name === 'AbortError') { freeLock(); return; } dir = undefined; }
    } else if (!isPng && hasFsa) {
      try {
        file = await (window as unknown as { showSaveFilePicker: SavePicker }).showSaveFilePicker({ suggestedName, types: [{ description: ext.toUpperCase(), accept: { [CONTAINER_MIME[codec.container]]: [`.${ext}`] } }] });
      } catch (e) { if ((e as DOMException)?.name === 'AbortError') { freeLock(); return; } file = undefined; }
    }
    const slice = audio && (isPng ? wav : codec.audioCodec)
      ? sliceAudioForRange(Array.from({ length: audio.buffer.numberOfChannels }, (_, c) => audio.buffer.getChannelData(c)), audio.buffer.sampleRate, range.start, range.duration, offsetMs)
      : null;
    setPhase('running'); setProgress(null); setStats(null); setFinalReport(null); setCopiedRun(false); points.current = []; startedAt.current = performance.now(); lastProgress.current = null;
    try { lock.current = await (navigator as unknown as { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock?.request('screen') ?? null; } catch { lock.current = null; }
    // Ảnh nền: bản sao riêng cho Worker (bản của Xem trước vẫn dùng tiếp, vì chuyển quyền sở hữu sẽ làm nó rỗng).
    let background: NonNullable<typeof derived.background> | undefined;
    try { if (derived.background) background = { image: await createImageBitmap(derived.background.image as ImageBitmap), width: derived.background.width, height: derived.background.height }; } catch { background = undefined; }
    let payload: ExportAssets = { images: [], fonts: [] };
    try { payload = await assetsApi.exportPayload(); } catch { /* thiếu tài nguyên: pre-flight đã báo, vẫn xuất phần còn lại */ }
    let h: ExportHandle;
    try { h = startExport({
      ...(payload.images.length ? { images: payload.images } : {}), ...(payload.fonts.length ? { userFonts: payload.fonts } : {}),
      ast, scene, brightness: derived.brightness, spectrum: derived.audio, background, ...(derived.notation?.size ? { notation: [...derived.notation] } : {}), width: size.width, height: size.height, fps, bitrate: pre.bitrate, choice: codec,
      start: range.start, duration: range.duration, style: styleId, ...(layers ? { layers } : {}),
      audio: slice ? { channels: slice.channels, sampleRate: audio!.buffer.sampleRate, offsetMs: slice.offsetMs } : undefined,
      ...(isPng ? { png: { base, wav: !!slice, transparent: true } } : {}),
    }, makeExportWorker, {
      file, ...(dir ? { dir } : {}),
      onProgress: (p, st, thumb) => {
        setProgress(p); lastProgress.current = p;
        if (st) { setStats(st); points.current.push([p.frame, st.drawMs]); }
        if (thumb) { const c = thumbCanvas.current; if (c) { c.width = thumb.width; c.height = thumb.height; c.getContext('2d')?.drawImage(thumb, 0, 0); } thumb.close(); }
      },
    });
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); setPhase('error'); void lock.current?.release(); lock.current = null; freeLock(); return; }
    handle.current = h;
    try {
      const r = await h.result;
      if (r.status === 'cancelled') { setPhase('setup'); auto?.onFinish({ error: 'cancelled' }); return; }
      setResult({ url: r.blob ? URL.createObjectURL(r.blob) : null, name: isPng && !r.blob ? i18n.t('web.export.png.folder') : suggestedName, bytes: r.bytes, ms: r.ms });
      auto?.onFinish({ blob: r.blob ?? null, name: suggestedName, bytes: r.bytes, ms: r.ms });
      setFinalReport(r.report ?? null);
      setPhase('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e)); setErrorCode(e instanceof ExportError ? e.code : 'ERR_EXPORT_FAILED'); setPhase('error');
      auto?.onFinish({ error: e instanceof Error ? e.message : String(e) });
    } finally { handle.current = null; void lock.current?.release(); lock.current = null; freeLock(); }
  };

  /** Báo cáo chẩn đoán lần xuất: cuối lần xuất lấy từ Worker; giữa chừng dựng tạm từ số liệu mới nhất. */
  const exportReportText = (): string | null => {
    const env = { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency ?? null, appVersion: pkg.version };
    if (finalReport) return formatExportReport(finalReport, env);
    const p = lastProgress.current;
    if (!stats || !p) return null;
    return formatExportReport({ stats, series: downsample(points.current), frames: p.frame, fps, width: size.width, height: size.height, totalMs: performance.now() - startedAt.current, bytes: 0, style: styleId }, env);
  };
  const copyExportReport = () => { const t = exportReportText(); if (t) void navigator.clipboard?.writeText(t).then(() => setCopiedRun(true), () => {}); };
  const pill = [styleName, `${size.width}×${size.height}`, `${fps} fps`, format].filter(Boolean).join(' · ');

  const mb = (b: number) => i18n.number(b / 1e6, { maximumFractionDigits: 1 });
  const unsupported = choice === null;
  return (
    <div className="fixed inset-0 z-50 grid content-start justify-items-center overflow-y-auto bg-page/60 p-4 pt-[5vh]" data-testid="export-dialog">
      <div role="dialog" aria-modal="true" aria-labelledby="export-title" className="w-full max-w-md space-y-4 border border-line-strong bg-page p-5 text-fg">
        <h2 id="export-title" className="text-sm font-bold">{i18n.t('web.export.title')}</h2>

        {phase !== 'running' && phase !== 'done' && (
          <div className="space-y-3">
            <div className="seg w-full" role="radiogroup" aria-label={i18n.t('web.export.kind')} onKeyDown={radioKeys} data-testid="export-kind">
              {(['video', 'png'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={kind === k} tabIndex={kind === k ? 0 : -1} className="seg-btn flex-1" onClick={() => setKind(k)} data-testid={`export-kind-${k}`}>{i18n.t(`web.export.kind.${k}`)}</button>)}
            </div>
            <div className="grid grid-cols-[9rem_1fr] items-center gap-2 text-sm">
              <label htmlFor="exp-size" className="text-muted">{i18n.t('web.export.size')}</label>
              <Select id="exp-size" value={cls} onChange={(e) => { const v = e.target.value; if (v === 'custom') { setCustom({ w: size.width, h: size.height }); setCls('custom'); } else setCls(Number(v) as ResolutionClass); }}>
                {CLASSES.map((c) => <option key={c} value={c}>{CLASS_LABEL[c]}</option>)}
                <option value="custom">{i18n.t('web.export.size.custom')}</option>
              </Select>
              {cls === 'custom' && <>
                <span aria-hidden />
                <div className="space-y-1.5" data-testid="export-custom">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5">
                    <NumberField label={i18n.t('web.export.width')} value={custom.w} spec={PX} range={[MIN_SHORT_EDGE, MAX_EDGE]} onChange={(w) => setCustom((c) => ({ w, h: keepRatio ? heightForWidth(w, ratio[0], ratio[1]) : c.h }))} />
                    <span aria-hidden className="text-muted">×</span>
                    <NumberField label={i18n.t('web.export.height')} value={custom.h} spec={PX} range={[MIN_SHORT_EDGE, MAX_EDGE]} onChange={(h) => setCustom((c) => ({ w: keepRatio ? widthForHeight(h, ratio[0], ratio[1]) : c.w, h }))} />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-muted">
                    <input type="checkbox" checked={keepRatio} onChange={(e) => { setKeepRatio(e.target.checked); if (e.target.checked) setCustom((c) => ({ w: c.w, h: heightForWidth(c.w, ratio[0], ratio[1]) })); }} data-testid="export-keep-ratio" />{i18n.t('web.export.keepRatio')}
                  </label>
                  {keepRatio && (
                    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1.5 text-xs text-muted">
                      <label htmlFor="exp-ratio">{i18n.t('web.export.ratio')}</label>
                      <Select id="exp-ratio" value={ratioSel} data-testid="export-ratio" onChange={(e) => { const v = e.target.value; setRatioSel(v); const r = v === 'frame' ? [DW, DH] as [number, number] : v === 'custom' ? parseAspect(ratioText) : parseAspect(v); if (r) setCustom((c) => ({ w: c.w, h: heightForWidth(c.w, r[0], r[1]) })); }}>
                        <option value="frame">{i18n.t('web.export.ratio.frame')}</option>
                        {RATIO_CHOICES.map((r) => <option key={r} value={r}>{r}</option>)}
                        <option value="custom">{i18n.t('web.export.ratio.custom')}</option>
                      </Select>
                      {ratioSel === 'custom' && <>
                        <span aria-hidden />
                        <input type="text" className="field min-h-[var(--hit)] px-2 text-fg" inputMode="decimal" autoComplete="off" spellCheck={false} placeholder="21:9" value={ratioText} aria-label={i18n.t('web.export.ratio')} aria-invalid={ratioBad} data-testid="export-ratio-text"
                          onChange={(e) => { setRatioText(e.target.value); const r = parseAspect(e.target.value); if (r) setCustom((c) => ({ w: c.w, h: heightForWidth(c.w, r[0], r[1]) })); }} />
                      </>}
                    </div>
                  )}
                </div>
              </>}
              <label htmlFor="exp-fps" className="text-muted">{i18n.t('web.export.fps')}</label>
              <Select id="exp-fps" value={fps} onChange={(e) => setFps(Number(e.target.value) as Fps)}>{FPS_CHOICES.map((f) => <option key={f} value={f}>{f}</option>)}</Select>
              <span className="text-muted" id="exp-range-l">{i18n.t('web.export.range')}</span>
              <div className="seg w-full" role="radiogroup" aria-labelledby="exp-range-l" onKeyDown={radioKeys} data-testid="export-range">
                {([false, true] as const).map((p) => <button key={String(p)} type="button" role="radio" aria-checked={part === p} tabIndex={part === p ? 0 : -1} className="seg-btn flex-1" onClick={() => setPart(p)} data-testid={`export-range-${p ? 'part' : 'all'}`}>{i18n.t(p ? 'web.export.range.part' : 'web.export.range.all')}</button>)}
              </div>
              {part && <>
                <span aria-hidden />
                <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5" data-testid="export-range-fields">
                  <TimeField id="export-range-start" label={i18n.t('web.export.range.start')} value={span.start} max={whole.duration} onChange={(v) => setRStart(v ?? 0)} />
                  <span aria-hidden className="text-muted">→</span>
                  <TimeField id="export-range-end" label={i18n.t('web.export.range.end')} value={span.end} max={whole.duration} onChange={(v) => setREnd(v)} />
                </div>
              </>}
              {kind === 'video' && <>
              <label htmlFor="exp-q" className="text-muted">{i18n.t('web.export.quality')}</label>
              <Select id="exp-q" value={quality} onChange={(e) => setQuality(e.target.value as Quality)}>
                {QUALITIES.map((q) => <option key={q} value={q}>{QUALITY_LABEL[q]}</option>)}
              </Select>
              </>}
            </div>
            {kind === 'png' && (
              <div className="space-y-1.5 text-sm" data-testid="export-png">
                <label className="flex items-center gap-2"><input type="checkbox" checked={wav && !!audio} disabled={!audio} onChange={(e) => setWav(e.target.checked)} data-testid="export-png-wav" />{i18n.t('web.export.png.wav')}</label>
                <p className="tabular-nums text-muted" data-testid="export-png-summary">{i18n.t('web.export.png.summary', { frames: i18n.number(pre.frames), size: mb(pngBytes), where: i18n.t(hasDirPicker ? 'web.export.png.toFolder' : 'web.export.png.toZip') })}</p>
                {!hasDirPicker && pngBytes > ZIP_WARN_BYTES && <p role="alert" className="text-warning" data-testid="export-png-big">{i18n.t('web.export.png.big')}</p>}
                <p className="text-muted" data-testid="export-vp9-alpha">{vp9Alpha === null ? '' : i18n.t(vp9Alpha ? 'web.export.png.alphaYes' : 'web.export.png.alphaNo')}</p>
              </div>
            )}
            {(advanced || kind === 'png') && roots.length > 1 && (
              <details className="text-sm" data-testid="export-layers">
                <summary className="disclosure cursor-pointer text-muted">{i18n.t('web.export.layers', { n: roots.length - excluded.size, total: roots.length })}</summary>
                <div className="mt-1.5 space-y-0.5">
                  {/* Không làm mờ bằng opacity (chữ mờ 40 % dưới AA): bật = chữ text gạch dưới, đã chọn hết = text-muted, không gạch. */}
                  <button type="button" className="hit text-xs text-fg underline underline-offset-2 hover:decoration-2 disabled:cursor-default disabled:text-muted disabled:no-underline" disabled={!excluded.size} onClick={() => setExcluded(new Set())} data-testid="export-layers-all">{i18n.t('web.export.layers.all')}</button>
                  <ul className="max-h-40 space-y-0.5 overflow-y-auto" onPointerDown={paintLayers} data-testid="export-layers-list">
                    {roots.map((w) => (
                      <li key={w.id}>
                        <button type="button" role="checkbox" aria-checked={!excluded.has(w.id)} data-paint="xlayer" data-paint-id={w.id} data-testid={`export-layer-${w.id}`}
                          onClick={(e) => { if (clickIsKeyboard(e)) toggleLayer(w.id, excluded.has(w.id)); }}
                          className="flex min-h-[var(--hit)] w-full touch-none select-none items-center gap-2 text-left text-xs">
                          <span aria-hidden className={`grid h-3.5 w-3.5 shrink-0 place-items-center border border-control text-[10px] leading-none ${!excluded.has(w.id) ? 'border-fg bg-fg text-page' : 'bg-raised'}`}>{!excluded.has(w.id) ? '✓' : ''}</span>
                          <span className="min-w-0 truncate text-fg">{lname(w)}</span>
                          {!w.visible && <span className="text-faint">{i18n.t('web.export.layers.hidden')}</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            )}
            {kind === 'video' && advanced && support !== 'checking' && effSel && (
              <div className="grid grid-cols-[9rem_1fr] items-center gap-2 text-sm" data-testid="export-format-pickers">
                <label htmlFor="exp-container" className="text-muted">{i18n.t('web.export.container')}</label>
                <Select id="exp-container" value={effSel.container} onChange={(e) => setSel({ ...effSel, container: e.target.value as ContainerId })}>
                  {usableContainers(support).map((c) => <option key={c} value={c}>{CONTAINER_LABEL[c]}</option>)}
                </Select>
                <label htmlFor="exp-vcodec" className="text-muted">{i18n.t('web.export.videoCodec')}</label>
                <Select id="exp-vcodec" value={effSel.video} onChange={(e) => setSel({ ...effSel, video: e.target.value as VideoId })}>
                  {optionsFor(effSel.container, support).videos.map((v) => <option key={v} value={v}>{VIDEO_LABEL[v]}</option>)}
                </Select>
                <label htmlFor="exp-acodec" className="text-muted">{i18n.t('web.export.audioCodec')}</label>
                <Select id="exp-acodec" value={effSel.audio} disabled={!audio} onChange={(e) => setSel({ ...effSel, audio: e.target.value as AudioId | 'none' })}>
                  {audio ? optionsFor(effSel.container, support).audios.map((a) => <option key={a} value={a}>{AUDIO_LABEL[a]}</option>) : null}
                  <option value="none">{i18n.t('web.export.audioNone')}</option>
                </Select>
              </div>
            )}
            {kind === 'video' && <p className="text-sm tabular-nums text-muted" data-testid="export-summary">
              {i18n.t('web.export.summary', { width: String(size.width), height: String(size.height), fps: String(fps), duration: mmss(range.duration), frames: i18n.number(pre.frames), size: mb(pre.bytes) })}
            </p>}
            <p className="text-sm" aria-live="polite">
              {kind === 'png' ? i18n.t('web.export.format', { format: `PNG ${i18n.t('web.export.png.alpha')}${audio && wav ? ' + WAV' : ''}` }) : choice === 'checking' ? i18n.t('web.export.checking') : unsupported ? '' : i18n.t('web.export.format', { format: format ?? '' })}
            </p>
            <p className="break-all text-sm text-muted" data-testid="export-filename">{i18n.t('web.export.fileName', { name: kind === 'png' ? (hasDirPicker ? `${pngBase}_000001.png…` : `${pngBase}.zip`) : `${outBase}.${choice && choice !== 'checking' ? CONTAINER_EXT[choice.container] : CONTAINER_EXT[sel.container]}` }) }</p>
            {blockers.length > 0 && <ul role="alert" className="space-y-1 text-sm text-danger" data-testid="export-blockers">{blockers.map((n) => <li key={n}>{n}</li>)}</ul>}
            {common.length > 0 && <ul className="space-y-1 text-sm text-warning" data-testid="export-notes">{common.map((n, i) => <li key={i}>{n}</li>)}</ul>}
            {busy && <p role="alert" className="text-sm text-warning" data-testid="export-busy">{i18n.t('web.export.busy')}</p>}
            {notationPending && <p role="status" className="text-sm text-warning" data-testid="export-notation-pending">{i18n.t('web.export.notationPending')}</p>}
            {kind === 'video' && unsupported && <p role="alert" className="text-sm text-danger">{i18n.t('errors.ERR_NO_SUPPORTED_ENCODER')}</p>}
            {kind === 'video' && notes.length > 0 && <ul className="space-y-1 text-sm text-warning">{notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
            <div className="space-y-2">
              <button type="button" className="btn" disabled={report === 'running'} data-testid="export-diagnose"
                onClick={() => { setReport('running'); setCopied(false); runDiagnostics(pkg.version).then(setReport, (e) => setReport(`Diagnostics failed: ${e}`)); }}>
                {report === 'running' ? i18n.t('web.export.diagnose.running') : i18n.t('web.export.diagnose')}
              </button>
              {report && report !== 'running' && (
                <div className="space-y-1.5">
                  <textarea readOnly rows={7} value={report} aria-label={i18n.t('web.export.diagnose.report')} data-testid="export-report" className="field w-full font-mono text-[12px]" />
                  <div className="flex items-center gap-2">
                    <button type="button" className="btn" onClick={() => { void navigator.clipboard?.writeText(report).then(() => setCopied(true), () => {}); }}>{copied ? i18n.t('web.export.diagnose.copied') : i18n.t('web.export.diagnose.copy')}</button>
                    <a className="text-sm text-fg underline underline-offset-2 hover:decoration-2" href="https://github.com/dawviz/dawviz/issues/new?template=test-result.yml" target="_blank" rel="noopener noreferrer">{i18n.t('web.export.diagnose.send')}</a>
                  </div>
                </div>
              )}
            </div>
            {phase === 'error' && <p role="alert" className="text-sm text-danger">{i18n.t(`errors.${errorCode}`)}{error ? ` (${error})` : ''}</p>}
          </div>
        )}

        {phase === 'running' && (
          <div className="space-y-3">
            <div className="relative bg-tray p-2"><div className="relative overflow-hidden border border-line-strong">
              <canvas ref={thumbCanvas} className="block h-auto w-full" aria-label={i18n.t('web.export.preview')} role="img" data-testid="export-thumb" />
              <span className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-12px)] truncate bg-page/80 px-2 py-0.5 text-[11px] text-fg" data-testid="export-pill">{pill}</span>
            </div></div>
            <div className="space-y-2" aria-live="polite">
              <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((progress?.fraction ?? 0) * 100)} aria-label={i18n.t('web.export.running')} className="h-2 w-full overflow-hidden border border-line-strong bg-raised">
                <div className="h-full bg-fg" style={{ width: `${(progress?.fraction ?? 0) * 100}%` }} />
              </div>
              <p className="text-sm tabular-nums text-muted">
                {progress ? `${Math.round(progress.fraction * 100)}% · ${i18n.t('web.export.frame', { frame: i18n.number(progress.frame), total: i18n.number(progress.total) })}` : i18n.t('web.export.running')}
                {progress?.etrSec != null && ` · ${i18n.t('web.export.etr', { time: mmss(progress.etrSec) })}`}
              </p>
            </div>
            <details className="text-sm" data-testid="export-details">
              <summary className="disclosure cursor-pointer text-muted">{i18n.t('web.export.details')}</summary>
              <dl className="mt-2 grid grid-cols-[6.5rem_1fr] gap-x-2 gap-y-1 font-mono text-[12px] tabular-nums">
                <dt className="text-muted">{i18n.t('web.export.stat.speed')}</dt>
                <dd>{progress?.fps != null ? i18n.t('web.export.stat.speedValue', { fps: i18n.number(progress.fps, { maximumFractionDigits: 1 }), speed: i18n.number(progress.speed ?? 0, { maximumFractionDigits: 2 }) }) : '—'}</dd>
                <dt className="text-muted">{i18n.t('web.export.stat.time')}</dt>
                <dd className={stats?.slowing ? 'text-warning' : ''}>{stats ? i18n.t('web.export.stat.timeValue', { draw: i18n.number(stats.drawMs, { maximumFractionDigits: 1 }), encode: i18n.number(stats.encodeMs, { maximumFractionDigits: 1 }) }) : '—'}</dd>
                <dt className="text-muted">{i18n.t('web.export.stat.resources')}</dt>
                <dd>{stats ? i18n.t('web.export.stat.fonts', { n: String(stats.fontFaces) }) : '—'}</dd>
                <dt className="text-muted">{i18n.t('web.export.stat.codec')}</dt>
                <dd className="break-all">{stats ? `${stats.container} · ${stats.videoCodec} · ${stats.audioCodec ?? i18n.t('web.export.audioNone')}` : '—'}</dd>
              </dl>
              {stats?.slowing && <p role="status" className="mt-2 text-warning" data-testid="export-slowing">{i18n.t('web.export.stat.slowing', { first: i18n.number(stats.drawFirstMs ?? 0, { maximumFractionDigits: 1 }), now: i18n.number(stats.drawMs, { maximumFractionDigits: 1 }) })}</p>}
              <button type="button" className="btn mt-2" disabled={!stats} onClick={copyExportReport} data-testid="export-copy-report">{copiedRun ? i18n.t('web.export.diagnose.copied') : i18n.t('web.export.copyReport')}</button>
            </details>
          </div>
        )}

        {phase === 'done' && result && (
          <div className="space-y-2 text-sm" aria-live="polite">
            <p>{i18n.t('web.export.done', { name: result.name, size: mb(result.bytes), seconds: i18n.number(result.ms / 1000, { maximumFractionDigits: 1 }) })}</p>
            {result.url
              ? <a className="btn btn-primary" href={result.url} download={result.name} data-testid="export-download">{i18n.t('web.export.download')}</a>
              : <p className="text-muted">{i18n.t('web.export.saved')}</p>}
            {finalReport && <button type="button" className="btn" onClick={copyExportReport} data-testid="export-copy-report">{copiedRun ? i18n.t('web.export.diagnose.copied') : i18n.t('web.export.copyReport')}</button>}
          </div>
        )}

        <div className="flex justify-end gap-2">
          {phase === 'running'
            ? <button type="button" className="btn" onClick={() => handle.current?.cancel()} data-testid="export-cancel">{i18n.t('web.export.cancel')}</button>
            : <>
                <button type="button" className="btn" onClick={onClose} data-testid="export-close">{i18n.t('web.export.close')}</button>
                {phase !== 'done' && <button ref={startBtn} type="button" disabled={(kind === 'video' && (choice === 'checking' || unsupported)) || busy || notationPending || invalid} onClick={() => void start()}
                  className="btn btn-primary" data-testid="export-start">{i18n.t('web.export.start')}</button>}
              </>}
        </div>
      </div>
    </div>
  );
}
