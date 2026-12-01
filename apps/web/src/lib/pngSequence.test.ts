import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
import { dirSink, estimatePngBytes, pngName, safeBase, vp9AlphaSupported, vp9AlphaUsable, wavBytes, zipSink } from './pngSequence.ts';

test('tên tệp: đếm từ 1, đủ chữ số (tối thiểu 6); tên gốc an toàn', () => {
  assert.equal(pngName('bai', 0, 10), 'bai_000001.png');
  assert.equal(pngName('bai', 1233999, 1234567), 'bai_1234000.png');
  assert.equal(safeBase('My: song/v2*.als'), 'My_ song_v2_');
  assert.equal(safeBase(''), 'dawviz');
});

test('ước tính dung lượng: PNG theo điểm ảnh × số khung, cộng WAV', () => {
  assert.equal(estimatePngBytes({ width: 100, height: 100, frames: 10 }), 30000);
  assert.equal(estimatePngBytes({ width: 0, height: 0, frames: 0, wavSeconds: 1, sampleRate: 1000, channels: 2 }), 44 + 4000);
});

test('WAV 16 bit: đầu tệp đúng, mẫu xen kẽ kênh, kẹp −1…1', () => {
  const w = wavBytes([Float32Array.from([0, 1, -1, 2]), Float32Array.from([0.5, -0.5, 0, -3])], 8000), v = new DataView(w.buffer);
  assert.equal(strFromU8(w.subarray(0, 4)), 'RIFF'); assert.equal(strFromU8(w.subarray(8, 12)), 'WAVE');
  assert.equal(v.getUint16(22, true), 2); assert.equal(v.getUint32(24, true), 8000); assert.equal(v.getUint32(40, true), 16);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map((i) => v.getInt16(44 + i * 2, true)), [0, 16384, 32767, -16384, -32768, 0, 32767, -32768]);
});

test('đích zip: lưu nguyên (passthrough), đọc lại đúng từng tệp; đích thư mục ghi từng tệp', async () => {
  const z = zipSink();
  await z.write('a_000001.png', new Uint8Array([137, 80, 78, 71, 1, 2]));
  await z.write('a.wav', new Uint8Array([9, 9]));
  const blob = (await z.finish())!;
  const files = unzipSync(new Uint8Array(await blob.arrayBuffer()));
  assert.deepEqual(Object.keys(files).sort(), ['a.wav', 'a_000001.png']);
  assert.deepEqual([...files['a_000001.png']], [137, 80, 78, 71, 1, 2]);
  assert.ok(z.bytes() > 0);
  const written = new Map<string, Uint8Array>();
  const dir = { async getFileHandle(name: string) { return { async createWritable() { return { async write(d: Uint8Array) { written.set(name, d); }, async close() {} }; } }; } };
  const d = dirSink(dir);
  await d.write('x.png', new Uint8Array([1, 2, 3]));
  assert.equal(await d.finish(), null); assert.deepEqual([...written.get('x.png')!], [1, 2, 3]); assert.equal(d.bytes(), 3);
});

test('phát hiện VP9 alpha: theo isConfigSupported; không có VideoEncoder hoặc lỗi → false', async () => {
  assert.equal(await vp9AlphaSupported(1920, 1080, { isConfigSupported: async (c) => ({ supported: (c as { alpha?: string }).alpha === 'keep' }) }), true);
  assert.equal(await vp9AlphaSupported(1920, 1080, { isConfigSupported: async () => { throw new Error('x'); } }), false);
  assert.equal(await vp9AlphaSupported(1920, 1080, { isConfigSupported: async () => ({}) }), false);
});

type FakeEnc = NonNullable<Parameters<typeof vp9AlphaUsable>[2]>['Encoder'];
/** Bộ mã hoá giả: `supported` do ca thử quy định; `alphaBytes` > 0 thì gói đầu ra mang alphaSideData. */
function fakeEncoder(o: { supported: boolean; alphaBytes?: number; configureThrows?: boolean; hang?: boolean }) {
  const log = { closed: 0, frameClosed: 0, cfg: null as null | { alpha?: string; codec?: string } };
  class E {
    static isConfigSupported = async (c: object) => { log.cfg = c as { alpha?: string; codec?: string }; return { supported: o.supported }; };
    out: (c: unknown, m?: { alphaSideData?: { byteLength: number } }) => void;
    constructor(init: { output: E['out']; error(e: Error): void }) { this.out = init.output; }
    configure() { if (o.configureThrows) throw new Error('Alpha encoding is not currently supported.'); }
    encode() { this.out({}, o.alphaBytes ? { alphaSideData: { byteLength: o.alphaBytes } } : {}); }
    flush() { return o.hang ? new Promise<void>(() => {}) : Promise.resolve(); }
    close() { log.closed++; }
  }
  return { Encoder: E as unknown as FakeEnc, log, makeFrame: () => ({ close: () => { log.frameClosed++; } }) };
}

test('dò VP9 alpha bằng mã hoá thật: chỉ true khi gói có alphaSideData (ca Chrome, Firefox, hợp lệ, lỗi, treo)', async () => {
  // Chrome 157/159: isConfigSupported false
  const chrome = fakeEncoder({ supported: false });
  assert.equal(await vp9AlphaUsable(1920, 1080, chrome), false);
  assert.equal(chrome.log.cfg?.alpha, 'keep'); assert.equal(chrome.log.cfg?.codec, 'vp09.00.10.08');
  // Chrome khi cố tình configure: ném lỗi → false, vẫn dọn
  const ex = fakeEncoder({ supported: true, configureThrows: true });
  assert.equal(await vp9AlphaUsable(1920, 1080, ex), false); assert.equal(ex.log.closed, 1);
  // Firefox 159: báo supported nhưng không phát alpha → false
  const ff = fakeEncoder({ supported: true });
  assert.equal(await vp9AlphaUsable(1920, 1080, ff), false); assert.equal(ff.log.frameClosed, 1); assert.equal(ff.log.closed, 1);
  // Trình duyệt thật sự hỗ trợ
  const ok = fakeEncoder({ supported: true, alphaBytes: 120 });
  assert.equal(await vp9AlphaUsable(1920, 1080, ok), true); assert.equal(ok.log.frameClosed, 1); assert.equal(ok.log.closed, 1);
  // Treo → quá hạn → false
  assert.equal(await vp9AlphaUsable(640, 360, fakeEncoder({ supported: true, alphaBytes: 1, hang: true }), 20), false);
  // Không có VideoEncoder (node) → false
  assert.equal(await vp9AlphaUsable(640, 360), false);
});
