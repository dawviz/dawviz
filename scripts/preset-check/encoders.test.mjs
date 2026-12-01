// Test bộ mã hoá PNG/GIF của preset:check --preview (T-31): đọc lại bằng bộ giải độc lập.
import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { encodePng, crc32 } from './png.mjs';
import { encodeGif, buildPalette } from './gif.mjs';

const rgba = (w, h, f) => { const a = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = f(x, y); const i = (y * w + x) * 4; a[i] = r; a[i + 1] = g; a[i + 2] = b; a[i + 3] = 255; } return a; };

test('crc32: giá trị chuẩn của "123456789"', () => assert.equal(crc32(Buffer.from('123456789')), 0xcbf43926));

test('encodePng: chữ ký, IHDR, giải nén IDAT khớp điểm ảnh, tất định', () => {
  const w = 5, h = 3, px = rgba(w, h, (x, y) => [x * 40, y * 80, 7]);
  const a = encodePng(px, w, h), b = encodePng(px, w, h);
  assert.deepEqual(a, b);
  assert.equal(a.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(a.readUInt32BE(16), w); assert.equal(a.readUInt32BE(20), h);
  // tìm IDAT
  let p = 8, idat; while (p < a.length) { const n = a.readUInt32BE(p), ty = a.toString('latin1', p + 4, p + 8); if (ty === 'IDAT') idat = a.subarray(p + 8, p + 8 + n); assert.equal(crc32(a.subarray(p + 4, p + 8 + n)), a.readUInt32BE(p + 8 + n), 'crc ' + ty); p += 12 + n; }
  const raw = zlib.inflateSync(idat);
  for (let y = 0; y < h; y++) { assert.equal(raw[y * (w * 4 + 1)], 0); assert.deepEqual([...raw.subarray(y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1))], [...px.subarray(y * w * 4, (y + 1) * w * 4)]); }
  assert.throws(() => encodePng(new Uint8Array(3), 2, 2));
});

/** Giải LZW GIF tối thiểu để kiểm vòng mã hoá. */
function lzwDecode(data, minCode, count) {
  const clear = 1 << minCode, eoi = clear + 1; let size = minCode + 1, dict = [], out = [], prev = null, cur = 0, nb = 0, pos = 0;
  const reset = () => { dict = []; for (let i = 0; i < clear; i++) dict[i] = [i]; dict[clear] = []; dict[eoi] = []; size = minCode + 1; prev = null; };
  reset();
  while (out.length < count) {
    while (nb < size) { if (pos >= data.length) return out; cur |= data[pos++] << nb; nb += 8; }
    const code = cur & ((1 << size) - 1); cur >>>= size; nb -= size;
    if (code === clear) { reset(); continue; } if (code === eoi) break;
    let e; if (code < dict.length) e = dict[code]; else e = [...prev, prev[0]];
    out.push(...e); if (prev) dict.push([...prev, e[0]]); prev = e;
    if (dict.length === (1 << size) && size < 12) size++;
  }
  return out;
}
function readGif(buf) {
  assert.equal(buf.toString('latin1', 0, 6), 'GIF89a');
  const w = buf.readUInt16LE(6), h = buf.readUInt16LE(8), bits = (buf[10] & 7) + 1; let p = 13; const pal = []; for (let i = 0; i < 1 << bits; i++) pal.push([buf[p++], buf[p++], buf[p++]]);
  const frames = [];
  while (buf[p] !== 0x3b) {
    if (buf[p] === 0x21) { p += 2; while (buf[p]) p += buf[p] + 1; p++; }
    else if (buf[p] === 0x2c) { p += 10; const minCode = buf[p++]; const parts = []; while (buf[p]) { parts.push(buf.subarray(p + 1, p + 1 + buf[p])); p += buf[p] + 1; } p++; frames.push(lzwDecode(Buffer.concat(parts), minCode, w * h)); }
    else throw new Error('khối lạ ' + buf[p]);
  }
  return { w, h, pal, frames };
}

test('encodeGif: đọc lại đúng cỡ, số khung và màu (ảnh ít màu giữ nguyên)', () => {
  const w = 24, h = 16, f1 = rgba(w, h, (x) => (x < 12 ? [255, 0, 0] : [0, 0, 255])), f2 = rgba(w, h, (x, y) => (y < 8 ? [0, 255, 0] : [255, 255, 255]));
  const g = readGif(encodeGif([f1, f2], w, h, 20));
  assert.equal(g.w, w); assert.equal(g.h, h); assert.equal(g.frames.length, 2);
  const px = (fr, x, y) => g.pal[fr[y * w + x]];
  assert.deepEqual(px(g.frames[0], 2, 2), [255, 0, 0]); assert.deepEqual(px(g.frames[0], 20, 2), [0, 0, 255]);
  assert.deepEqual(px(g.frames[1], 2, 2), [0, 255, 0]); assert.deepEqual(px(g.frames[1], 2, 12), [255, 255, 255]);
});

test('encodeGif: ảnh nhiều màu (dốc màu) qua bảng ≤ 256 màu, sai số nhỏ, LZW vòng đủ dài', () => {
  const w = 64, h = 48, f = rgba(w, h, (x, y) => [x * 4, y * 5, (x + y) * 2 % 256]);
  assert.ok(buildPalette([f]).length <= 256);
  const g = readGif(encodeGif([f], w, h));
  let worst = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = g.pal[g.frames[0][y * w + x]], i = (y * w + x) * 4; worst = Math.max(worst, Math.abs(c[0] - f[i]), Math.abs(c[1] - f[i + 1]), Math.abs(c[2] - f[i + 2])); }
  assert.ok(worst <= 24, 'sai số tối đa mỗi kênh ' + worst);
});

test('encodeGif: khung sai cỡ bị từ chối', () => assert.throws(() => encodeGif([new Uint8Array(4)], 2, 2)));
