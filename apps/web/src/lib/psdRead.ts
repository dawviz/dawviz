// Đọc tệp Photoshop (.psd) bằng ag-psd (D-79, VISUAL-LAYERS §1) thành cây lớp gọn `PsdDoc`: hộp của lớp, chế độ hoà trộn, độ đục, ẩn/hiện,
// cắt theo lớp dưới (clipping), mặt nạ điểm ảnh và ảnh của từng lớp (đã mã hoá PNG bằng `encode` do nơi gọi cấp: OffscreenCanvas trong Worker,
// hàm giả trong test). Không đụng tới scene: ánh xạ sang lớp/precomp ở lib/psdModel.ts. Tệp là dữ liệu không tin cậy: kiểm chữ ký, cỡ, số lớp, cạnh ảnh.
import { initializeCanvas, readPsd, type Layer, type Psd } from 'ag-psd';
import { PSD_LIMITS, PsdError, checkHeader, to8bit, type Encode, type PsdBox, type PsdDoc, type PsdMode, type PsdNode, type Pixels } from './psdDoc.ts';
export * from './psdDoc.ts';

const box = (l: { left?: number; top?: number; right?: number; bottom?: number }): PsdBox => ({ left: l.left ?? 0, top: l.top ?? 0, right: l.right ?? 0, bottom: l.bottom ?? 0 });
const effectNames = (l: Layer): string[] => {
  const e = l.effects as Record<string, unknown> | undefined;
  if (!e || e.disabled) return [];
  return Object.keys(e).filter((k) => k !== 'scale' && k !== 'disabled' && e[k] !== undefined && !(Array.isArray(e[k]) && !(e[k] as unknown[]).length));
};

// ag-psd cần cách tạo vùng điểm ảnh; ta chỉ đọc dạng điểm ảnh thô (useImageData), không cần canvas (Worker và Node đều chạy được).
let canvasReady = false;
function ensureCanvas(): void {
  if (canvasReady) return; canvasReady = true;
  const mk = (w: number, h: number) => { if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h) as unknown as HTMLCanvasElement; throw new Error('canvas unavailable'); };
  initializeCanvas(mk, (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4), colorSpace: 'srgb' }) as ImageData);
}
/** Đọc PSD → `PsdDoc`. `flat`: chỉ ảnh ghép của cả tệp; `layers`: cây lớp kèm ảnh từng lớp và mặt nạ. */
export async function readPsdDoc(bytes: Uint8Array, mode: PsdMode, encode: Encode): Promise<PsdDoc> {
  checkHeader(bytes); ensureCanvas();
  let psd: Psd;
  try {
    psd = readPsd(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, {
      useImageData: true, skipThumbnail: true, skipLinkedFilesData: true, skipLayerImageData: mode === 'flat', skipCompositeImageData: mode === 'layers',
    });
  } catch (e) { throw new PsdError('ERR_PSD_INVALID', `cannot read PSD: ${(e as Error).message}`); }
  const doc: PsdDoc = { width: psd.width, height: psd.height, nodes: [], images: [], warnings: [] };
  const addImage = async (name: string, p: Pixels): Promise<number | undefined> => {
    if (p.width <= 0 || p.height <= 0) return undefined;
    if (Math.max(p.width, p.height) > PSD_LIMITS.maxEdge) { doc.warnings.push({ code: 'WARN_PSD_LAYER_SKIPPED', details: { name, reason: 'size', width: p.width, height: p.height } }); return undefined; }
    doc.images.push({ name, bytes: await encode(to8bit(p), p.width, p.height), width: p.width, height: p.height });
    return doc.images.length - 1;
  };
  if (mode === 'flat') {
    if (!psd.imageData) throw new PsdError('ERR_PSD_EMPTY', 'PSD has no composite image');
    doc.composite = await addImage('composite', psd.imageData);
    return doc;
  }
  let count = 0;
  const walk = async (layers: Layer[] | undefined): Promise<PsdNode[]> => {
    const out: PsdNode[] = [];
    for (const l of layers ?? []) {
      if (++count > PSD_LIMITS.maxLayers) throw new PsdError('ERR_PSD_TOO_MANY_LAYERS', 'too many layers', { max: PSD_LIMITS.maxLayers });
      const name = (l.name ?? '').trim() || 'Layer';
      const base = { name, hidden: !!l.hidden, opacity: l.opacity ?? 1, blend: l.blendMode ?? 'normal', clipping: !!l.clipping, effects: effectNames(l), text: !!l.text };
      if (l.children) { out.push({ ...base, kind: 'group', children: await walk(l.children) }); continue; }
      if ((l as { adjustment?: unknown }).adjustment) { out.push({ ...base, kind: 'adjustment' }); continue; }
      const b = box(l), w = b.right - b.left, h = b.bottom - b.top;
      const image = l.imageData && w > 0 && h > 0 ? await addImage(name, l.imageData) : undefined;
      if (image === undefined) { out.push({ ...base, kind: 'empty' }); continue; }
      const node: PsdNode = { ...base, kind: 'pixel', box: b, image };
      const m = l.mask;
      if (m && !m.disabled && m.imageData) {
        // Mặt nạ trải ra đúng hộp của lớp: phần ngoài mặt nạ lấy màu mặc định (0 = ẩn, 255 = hiện) như Photoshop.
        const mb = box(m), fill = m.defaultColor ?? 0, md = to8bit(m.imageData), mw = m.imageData.width, mh = m.imageData.height;
        const px = new Uint8ClampedArray(w * h * 4);
        for (let i = 0; i < w * h; i++) { px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = fill; px[i * 4 + 3] = 255; }
        for (let y = 0; y < mh; y++) {
          const ty = mb.top - b.top + y; if (ty < 0 || ty >= h) continue;
          for (let x = 0; x < mw; x++) {
            const tx = mb.left - b.left + x; if (tx < 0 || tx >= w) continue;
            const v = md[(y * mw + x) * 4], o = (ty * w + tx) * 4; px[o] = px[o + 1] = px[o + 2] = v;
          }
        }
        const mi = await addImage(`${name} mask`, { width: w, height: h, data: px });
        if (mi !== undefined) node.mask = { image: mi, box: b };
      }
      out.push(node);
    }
    return out;
  };
  doc.nodes = await walk(psd.children);
  if (!count) throw new PsdError('ERR_PSD_EMPTY', 'PSD has no layers');
  return doc;
}
