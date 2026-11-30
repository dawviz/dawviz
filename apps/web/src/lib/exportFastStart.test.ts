// T-09 / SOI-10: fast-start khi ghi thẳng đĩa. Phần chọn chế độ (thuần) và hành vi thật của Mediabunny 'reserve' qua StreamTarget (ghi theo vị trí).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EncodedPacket, EncodedVideoPacketSource, Mp4OutputFormat, Output, StreamTarget } from 'mediabunny';
import { fastStartPlan, reservePacketCounts } from './exportPlan.ts';

test('reservePacketCounts: video đúng một gói mỗi khung (dư nhẹ); âm thanh theo cận dưới mẫu mỗi gói, dư 33%', () => {
  const a = reservePacketCounts({ duration: 10, fps: 30 })!;
  assert.ok(a.video >= 300 && a.video <= 345 && a.audio === undefined);
  const b = reservePacketCounts({ duration: 10, fps: 30, audio: { codec: 'aac', sampleRate: 48000 } })!;
  assert.ok(b.audio! >= Math.ceil((10 * 48000) / 1024) && b.audio! <= Math.ceil((10 * 48000) / 1024 * 1.4) + 20);
  assert.ok(reservePacketCounts({ duration: 10, fps: 30, audio: { codec: 'opus', sampleRate: 48000 } })!.audio! >= 1000);
});
test('reservePacketCounts: FLAC và PCM không có cận chắc → null (dùng in-memory)', () => {
  assert.equal(reservePacketCounts({ duration: 10, fps: 30, audio: { codec: 'flac', sampleRate: 48000 } }), null);
  assert.equal(reservePacketCounts({ duration: 10, fps: 30, audio: { codec: 'pcm', sampleRate: 48000 } }), null);
});
test('fastStartPlan: chỉ ghi thẳng tệp mới dùng reserve', () => {
  assert.equal(fastStartPlan({ toFile: false, duration: 5, fps: 30 }).mode, 'in-memory');
  assert.equal(fastStartPlan({ toFile: true, duration: 5, fps: 30 }).mode, 'reserve');
  assert.equal(fastStartPlan({ toFile: true, duration: 5, fps: 30, audio: { codec: 'pcm', sampleRate: 48000 } }).mode, 'in-memory');
});

/** Ghi bằng 'reserve' qua StreamTarget; trả byte tệp và vị trí (offset) của hộp đầu tiên theo tên. */
async function mux(frames: number, maxPackets: number) {
  const buf: number[] = [];
  const sink = new WritableStream<{ type: 'write'; data: Uint8Array; position: number }>({ write(c) { for (let i = 0; i < c.data.length; i++) buf[c.position + i] = c.data[i]; } });
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'reserve' }), target: new StreamTarget(sink, { chunked: true }) });
  const src = new EncodedVideoPacketSource('vp9');
  output.addVideoTrack(src, { frameRate: 30, maximumPacketCount: maxPackets });
  await output.start();
  const meta = { decoderConfig: { codec: 'vp09.00.10.08', codedWidth: 64, codedHeight: 64 } };
  for (let k = 0; k < frames; k++) await src.add(new EncodedPacket(new Uint8Array(200).fill(k & 255), k % 60 === 0 ? 'key' : 'delta', k / 30, 1 / 30), k === 0 ? meta : undefined);
  await output.finalize();
  return Uint8Array.from(buf);
}
const boxes = (b: Uint8Array) => { const out: string[] = []; for (let p = 0; p + 8 <= b.length;) { const n = new DataView(b.buffer).getUint32(p); out.push(String.fromCharCode(...b.subarray(p + 4, p + 8))); if (n < 8) break; p += n; } return out; };

test('Mediabunny reserve + StreamTarget: moov nằm TRƯỚC mdat (fast-start), đủ khung, không cần giữ cả tệp trong bộ nhớ muxer', async () => {
  const n = 120, counts = reservePacketCounts({ duration: n / 30, fps: 30 })!;
  const file = await mux(n, counts.video);
  const order = boxes(file);
  assert.deepEqual(order.filter((x) => ['ftyp', 'moov', 'mdat'].includes(x)), ['ftyp', 'moov', 'mdat']);
  assert.ok(file.length > n * 200);
});
test('Mediabunny reserve: vượt trần số gói thì ném lỗi (không ghi tệp hỏng thầm lặng)', async () => {
  await assert.rejects(mux(50, 10));
});
