// Mã hoá GIF động (Node, không phụ thuộc): lượng tử hoá cắt trung vị (median cut) một bảng màu chung ≤ 256 màu cho cả đoạn, LZW chuẩn GIF89a, lặp vô hạn.
// Đủ cho ảnh xem trước vài giây cỡ nhỏ (preset:check --preview x.gif). Không phải bộ mã hoá tổng quát: không có trong suốt, không khử nhiễu màu.

/** Bảng màu chung từ các khung RGBA: median cut trên lưới 5 bit/kênh (đếm tần suất) → tối đa 256 màu [r,g,b]. */
export function buildPalette(frames, maxColors = 256) {
  const hist = new Map();
  for (const f of frames) for (let i = 0; i < f.length; i += 4) { const k = ((f[i] >> 3) << 10) | ((f[i + 1] >> 3) << 5) | (f[i + 2] >> 3), e = hist.get(k) ?? { r: 0, g: 0, b: 0, n: 0 }; e.r += f[i]; e.g += f[i + 1]; e.b += f[i + 2]; e.n++; hist.set(k, e); }
  let boxes = [[...hist.values()].map((e) => ({ r: e.r / e.n, g: e.g / e.n, b: e.b / e.n, n: e.n }))];
  const span = (bx, ch) => { let lo = 255, hi = 0; for (const c of bx) { lo = Math.min(lo, c[ch]); hi = Math.max(hi, c[ch]); } return hi - lo; };
  while (boxes.length < maxColors) {
    let bi = -1, best = 0, ch = 'r';
    boxes.forEach((bx, i) => { if (bx.length < 2) return; for (const c of ['r', 'g', 'b']) { const s = span(bx, c) * Math.sqrt(bx.reduce((a, x) => a + x.n, 0)); if (s > best) { best = s; bi = i; ch = c; } } });
    if (bi < 0) break;
    const bx = boxes[bi].slice().sort((a, b) => a[ch] - b[ch] || a.n - b.n), half = bx.reduce((a, x) => a + x.n, 0) / 2;
    let acc = 0, cut = 0; while (cut < bx.length - 1 && acc + bx[cut].n < half) acc += bx[cut++].n;
    cut = Math.min(Math.max(cut, 1), bx.length - 1);
    boxes.splice(bi, 1, bx.slice(0, cut), bx.slice(cut));
  }
  return boxes.filter((b) => b.length).map((bx) => { const n = bx.reduce((a, c) => a + c.n, 0); return [Math.round(bx.reduce((a, c) => a + c.r * c.n, 0) / n), Math.round(bx.reduce((a, c) => a + c.g * c.n, 0) / n), Math.round(bx.reduce((a, c) => a + c.b * c.n, 0) / n)]; });
}
/** Chỉ số bảng màu gần nhất (bộ đệm theo màu 15 bit). */
function indexer(palette) {
  const cache = new Map();
  return (r, g, b) => {
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3), hit = cache.get(key); if (hit !== undefined) return hit;
    let best = 0, bd = Infinity; for (let i = 0; i < palette.length; i++) { const p = palette[i], d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2; if (d < bd) { bd = d; best = i; } }
    cache.set(key, best); return best;
  };
}
function lzw(indices, minCode) {
  const out = []; let cur = 0, nbits = 0;
  const emit = (code, size) => { cur |= code << nbits; nbits += size; while (nbits >= 8) { out.push(cur & 255); cur >>>= 8; nbits -= 8; } };
  const clear = 1 << minCode, eoi = clear + 1;
  let size = minCode + 1, next = eoi + 1, dict = new Map();
  emit(clear, size);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i], key = (prefix << 8) | k, hit = dict.get(key);
    if (hit !== undefined) { prefix = hit; continue; }
    emit(prefix, size);
    if (next < 4096) { dict.set(key, next++); if (next - 1 === (1 << size) && size < 12) size++; }
    else { emit(clear, size); dict = new Map(); size = minCode + 1; next = eoi + 1; }
    prefix = k;
  }
  emit(prefix, size); emit(eoi, size);
  if (nbits) out.push(cur & 255);
  return out;
}
/**
 * @param {(Uint8Array|Uint8ClampedArray)[]} frames RGBA, cùng cỡ  @param {number} delayCs độ trễ mỗi khung (1/100 giây)
 * @returns {Buffer}
 */
export function encodeGif(frames, width, height, delayCs = 10) {
  if (!frames.length || frames.some((f) => f.length !== width * height * 4)) throw new Error('encodeGif: khung sai cỡ');
  const palette = buildPalette(frames), bits = Math.max(1, Math.ceil(Math.log2(Math.max(2, palette.length)))), size = 1 << bits;
  while (palette.length < size) palette.push([0, 0, 0]);
  const find = indexer(palette), bytes = [];
  const u16 = (v) => bytes.push(v & 255, (v >> 8) & 255);
  bytes.push(...Buffer.from('GIF89a')); u16(width); u16(height); bytes.push(0x80 | (7 << 4) | (bits - 1), 0, 0);
  for (const p of palette) bytes.push(p[0], p[1], p[2]);
  bytes.push(0x21, 0xff, 11, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0); // lặp vô hạn
  const minCode = Math.max(2, bits);
  for (const f of frames) {
    bytes.push(0x21, 0xf9, 4, 0x08, delayCs & 255, (delayCs >> 8) & 255, 0, 0); // giữ khung (disposal 2)
    bytes.push(0x2c); u16(0); u16(0); u16(width); u16(height); bytes.push(0);
    const idx = new Uint8Array(width * height);
    for (let i = 0, j = 0; i < f.length; i += 4, j++) { const a = f[i + 3] / 255; idx[j] = find(Math.round(f[i] * a), Math.round(f[i + 1] * a), Math.round(f[i + 2] * a)); }
    bytes.push(minCode);
    const data = lzw(idx, minCode);
    for (let i = 0; i < data.length; i += 255) { const n = Math.min(255, data.length - i); bytes.push(n); for (let k = 0; k < n; k++) bytes.push(data[i + k]); }
    bytes.push(0);
  }
  bytes.push(0x3b);
  return Buffer.from(bytes);
}
