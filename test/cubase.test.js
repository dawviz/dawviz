// Steinberg Cubase (.cpr) giai đoạn 1: schema JSON dựng sẵn schemas/cubase.schema.json chạy trên engine nhị phân (D-80, T-153, REQ-FMT-11).
// Tệp tổng hợp do test dựng theo đặc tả (docs/parser/CLOSED-DAW-FORMATS.md §3.3); không chép byte của tệp bên thứ ba.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseProject, detectFormat, probeProject, BUILTIN_SCHEMAS, validateSchema, parseBinaryWithSchema, SUPPORTED } from '@dawviz/parser';
import { test, fx, assertAstInvariants } from './helpers.mjs';

// ---- bộ dựng .cpr tối thiểu (big-endian)
const u16 = (n) => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; };
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
const i64 = (n) => { const b = Buffer.alloc(8); b.writeBigInt64BE(BigInt(n)); return b; };
const f32 = (x) => { const b = Buffer.alloc(4); b.writeFloatBE(x); return b; };
const f64 = (x) => { const b = Buffer.alloc(8); b.writeDoubleBE(x); return b; };
const lp = (s) => Buffer.concat([u32(s.length + 1), Buffer.from(s + '\0')]); // u32 độ dài (gồm NUL) + chuỗi + NUL
const filler = (n) => Buffer.alloc(n, 0x11);
const decl = (cls) => Buffer.concat([Buffer.from([0xff, 0xff, 0xff, 0xff]), lp(cls)]);
// chuỗi giá trị (kiểu 8): bản mới = UTF-8 + NUL + BOM, bản cũ (Cubase 4.5) = UTF-8 trần, độ dài không gồm NUL
const sval = (s, old) => (old ? Buffer.concat([u32(Buffer.byteLength(s)), Buffer.from(s)]) : Buffer.concat([u32(Buffer.byteLength(s) + 4), Buffer.from(s + '\0'), Buffer.from([0xef, 0xbb, 0xbf])]));
const nameRec = (name, old) => Buffer.concat([lp('Name'), u16(2), u16(6), u32(1), lp('String'), u16(8), sval(name, old)]);
const typeRec = (t) => Buffer.concat([lp('Type'), u16(1), i64(t)]);
const volRec = (db) => Buffer.concat([lp('Volume'), u16(2), u16(6), u32(2), lp('Value'), u16(4), f64(25856), lp('AnchorValue'), u16(4), f64(db)]);
const chan = (c, old) => Buffer.concat([nameRec(c.name, old), typeRec(c.type ?? 4), filler(300), c.db === undefined ? filler(40) : volRec(c.db), filler(200)]);

/** opts: ver, app, spb (giây/phách f32, null = không có), cnt, sig [num, den] | null, channels [{name, db?, type?}], dups (chỉ số kênh lặp lại ở cuối), old, pad (byte đệm trước các kênh) */
function cpr(opts = {}) {
  const o = { ver: '14.0.30', app: 'Cubase', spb: 0.5, cnt: 1, sig: [4, 4], channels: [], dups: [], old: false, pad: 0, ...opts };
  const parts = [Buffer.from([0xff, 0xff, 0xff, 0xfe]), lp('CmObject'), filler(8),
    decl('PAppVersion'), u16(2), u32(80), lp(o.app), lp('Version ' + o.ver), lp('Sep 27 2021'), filler(16)];
  if (o.spb !== null) parts.push(filler(30), decl('MTempoTrackEvent'), u16(3), u32(0xc6), u32(o.cnt), f32(o.spb), filler(60));
  if (o.sig) parts.push(filler(30), decl('MSignatureTrackEvent'), u16(1), filler(40), lp('Numerator'), u16(1), i64(o.sig[0]), lp('Denominator'), u16(1), i64(o.sig[1]), filler(40));
  if (o.pad) parts.push(Buffer.alloc(o.pad, 0x22));
  for (const c of o.channels) parts.push(filler(50), chan(c, o.old));
  for (const i of o.dups) parts.push(filler(50), chan(o.channels[i], o.old));
  const arch = Buffer.concat(parts);
  const root = Buffer.concat([u32(7), Buffer.from('Version'), u32(11), Buffer.from('PAppVersion')]);
  const chunks = Buffer.concat([Buffer.from('ROOT'), u32(root.length), root, Buffer.from('ARCH'), u32(arch.length), arch]);
  return Buffer.concat([Buffer.from('RIFF'), u32(chunks.length), Buffer.from('NUND'), chunks]);
}
const three = [{ name: 'Lead', db: 0 }, { name: 'Bass', db: -6.020599913279624 }, { name: 'Pad', db: -12 }];

test('Cubase: nhận dạng theo đuôi + magic; schema dựng sẵn khớp schemas/cubase.schema.json và hợp lệ', () => {
  const buf = cpr({ channels: three });
  assert.equal(detectFormat('a.cpr', buf).format, 'cubase');
  assert.equal(detectFormat('A.CPR', buf).format, 'cubase');
  assert.deepEqual(probeProject('a.cpr', buf), { format: 'cubase', needs: { externalMidi: [], schema: false } });
  assert.ok(SUPPORTED.some((s) => s.format === 'cubase' && s.ext.includes('.cpr')));
  const json = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../schemas/cubase.schema.json'), 'utf8'));
  assert.deepEqual(BUILTIN_SCHEMAS.find((s) => s.id === 'cubase'), json, 'chạy: node scripts/gen-builtin-schemas.mjs');
  validateSchema(json);
  assert.equal(json.ast.sourceFormat, 'cubase');
  // schema người dùng nạp thắng schema dựng sẵn
  assert.equal(detectFormat('a.cpr', buf, { schemas: [{ ...json, id: 'mine' }] }).schema.id, 'mine');
});

test('Cubase: phiên bản, tên kênh làm track (bỏ kênh lặp), tempo đầu, nhịp đầu, fader tĩnh; không có nốt kèm WARN_CPR_NO_NOTES', async () => {
  const r = await parseProject('Song.cpr', cpr({ channels: three, dups: [0, 1], spb: Math.fround(60 / 130), sig: [3, 4] }));
  const { ast } = r;
  assert.equal(r.format, 'cubase');
  assert.equal(ast.meta.sourceFormat, 'cubase'); assert.equal(ast.meta.sourceVersion, 'Cubase 14.0.30'); assert.equal(ast.meta.sourcePPQ, 480);
  assert.equal(ast.meta.title, 'Song');
  assert.deepEqual(ast.tracks.map((t) => t.name), ['Lead', 'Bass', 'Pad']);
  assert.ok(ast.tracks.every((t) => t.notes.length === 0 && t.isVisible && !t.isMuted));
  assert.equal(ast.tempoMap.length, 1);
  assert.equal(ast.tempoMap[0].bpm, 130); assert.equal(ast.meta.tempoSource, 'file');
  assert.equal(ast.tempoMap[0].timeSigNumerator, 3); assert.equal(ast.tempoMap[0].timeSigDenominator, 4);
  const gain = (n) => ast.tracks.find((t) => t.name === n).automation.volume.points;
  assert.equal(gain('Lead').length, 1); assert.equal(gain('Lead')[0].tick, 0); assert.equal(gain('Lead')[0].value, 1);
  assert.ok(Math.abs(gain('Bass')[0].value - 0.5) < 1e-9, 'AnchorValue −6,02 dB → gain 0,5');
  assert.ok(Math.abs(gain('Pad')[0].value - 10 ** (-12 / 20)) < 1e-9);
  assert.deepEqual(r.warnings.map((w) => w.code), ['WARN_CPR_NO_NOTES']);
  assertAstInvariants(assert, ast);
});

test('Cubase: chuỗi kiểu cũ (Cubase 4.5, không NUL/BOM) và tên có dấu, khoảng trắng, chuỗi rỗng', async () => {
  const r = await parseProject('a.cpr', cpr({ ver: '4.5.2', old: true, channels: [{ name: 'Bè Điệp khúc', db: 0 }, { name: 'FX 1-Reverb' }, { name: '' }] }));
  assert.equal(r.ast.meta.sourceVersion, 'Cubase 4.5.2');
  assert.deepEqual(r.ast.tracks.map((t) => t.name), ['Bè Điệp khúc', 'FX 1-Reverb', 'Channel 3']);
  assert.equal((await parseProject('a.cpr', cpr({ channels: [{ name: '' }] }))).ast.tracks[0].name, 'Channel 1', 'tên rỗng kiểu mới (chỉ NUL + BOM)');
  const u = await parseProject('a.cpr', cpr({ app: 'Nuendo', ver: '13.0.50', channels: [{ name: 'Dàn dây' }] }));
  assert.equal(u.ast.meta.sourceVersion, 'Nuendo 13.0.50'); assert.equal(u.ast.tracks[0].name, 'Dàn dây');
});

test('Cubase: fader lấy bản ghi Volume đầu tiên của chính kênh, không mượn của kênh sau; −∞ dB → gain 0; NaN → bỏ điểm', async () => {
  const r = await parseProject('a.cpr', cpr({ channels: [{ name: 'A' }, { name: 'B', db: -6.020599913279624 }, { name: 'C', db: -Infinity }, { name: 'D', db: NaN }] }));
  const t = Object.fromEntries(r.ast.tracks.map((x) => [x.name, x]));
  assert.equal(t.A.automation, undefined, 'A không có Volume: không lấy của B');
  assert.ok(Math.abs(t.B.automation.volume.points[0].value - 0.5) < 1e-9);
  assert.equal(t.C.automation.volume.points[0].value, 0);
  assert.equal(t.D.automation, undefined);
});

test('Cubase: tempo — nhiều điểm giữ điểm đầu + WARN_CPR_TEMPO_CHANGES; thiếu hoặc vô lý → 120 BPM + WARN_TEMPO_FALLBACK; tempoOverride thắng', async () => {
  const codes = (r) => r.warnings.map((w) => w.code);
  const multi = await parseProject('a.cpr', cpr({ channels: three, cnt: 3, spb: Math.fround(60 / 90) }));
  assert.equal(multi.ast.tempoMap[0].bpm, 90); assert.ok(codes(multi).includes('WARN_CPR_TEMPO_CHANGES'));
  for (const spb of [null, 0, -0.5, 9, 0.01, NaN, Infinity]) {
    const r = await parseProject('a.cpr', cpr({ channels: three, spb }));
    assert.equal(r.ast.meta.tempoSource, 'fallback', String(spb)); assert.equal(r.ast.tempoMap[0].bpm, 120);
    assert.ok(codes(r).includes('WARN_TEMPO_FALLBACK'));
  }
  const ov = await parseProject('a.cpr', cpr({ channels: three, spb: null }), { tempoOverride: 100 });
  assert.equal(ov.ast.meta.tempoSource, 'user'); assert.equal(ov.ast.tempoMap[0].bpm, 100);
  // biên: 20 BPM (3 s/phách) và 240 BPM (0,25) đọc đúng
  assert.equal((await parseProject('a.cpr', cpr({ spb: 3 }))).ast.tempoMap[0].bpm, 20);
  assert.equal((await parseProject('a.cpr', cpr({ spb: 0.25 }))).ast.tempoMap[0].bpm, 240);
});

test('Cubase: nhịp — thiếu hoặc vô lý thì 4/4; 6/8 đọc đúng', async () => {
  const g = async (sig) => { const m = (await parseProject('a.cpr', cpr({ channels: three, sig }))).ast.tempoMap[0]; return [m.timeSigNumerator, m.timeSigDenominator]; };
  assert.deepEqual(await g([6, 8]), [6, 8]);
  assert.deepEqual(await g([7, 16]), [7, 16]);
  assert.deepEqual(await g(null), [4, 4]);
  assert.deepEqual(await g([0, 4]), [4, 4]);
  assert.deepEqual(await g([4, 3]), [4, 4]);
  assert.deepEqual(await g([999, 4]), [4, 4]);
});

test('Cubase: không nhận ra kênh nào → không có track kèm WARN_CPR_NO_CHANNELS (không lỗi, không im lặng)', async () => {
  const r = await parseProject('a.cpr', cpr({ channels: [] }));
  assert.equal(r.ast.tracks.length, 0);
  assert.deepEqual(r.warnings.map((w) => w.code), ['WARN_CPR_NO_NOTES', 'WARN_CPR_NO_CHANNELS']);
});

test('Cubase: từ 2048 bản ghi kênh trở lên → đọc 2048 và báo WARN_CPR_TRACKS_TRUNCATED', async () => {
  const many = Array.from({ length: 2100 }, (_, i) => ({ name: 'Ch ' + i, db: 0 }));
  const r = await parseProject('a.cpr', cpr({ channels: many }));
  assert.equal(r.ast.tracks.length, 2048);
  assert.ok(r.warnings.some((w) => w.code === 'WARN_CPR_TRACKS_TRUNCATED'));
  assert.ok(!(await parseProject('a.cpr', cpr({ channels: many.slice(0, 2047) }))).warnings.some((w) => w.code === 'WARN_CPR_TRACKS_TRUNCATED'));
});

test('Cubase: tệp lớn (8 MB đệm trước kênh) vẫn đọc nhanh trong ngân sách phép tính', async () => {
  const t0 = performance.now();
  const r = await parseProject('a.cpr', cpr({ channels: [{ name: 'Lead', db: -3 }], pad: 8 * 1024 * 1024 }));
  assert.ok(performance.now() - t0 < 5000);
  assert.deepEqual(r.ast.tracks.map((t) => t.name), ['Lead']);
});

test('Cubase: tệp cụt, sai dạng, độ dài giả → lỗi có mã, không treo', async () => {
  const good = cpr({ channels: three });
  const code = async (b, name = 'a.cpr') => { try { await parseProject(name, b); return 'ok'; } catch (e) { return e.code; } };
  assert.equal(await code(good.subarray(0, good.length - 1)), 'ERR_AST_INVALID', 'cỡ RIFF lớn hơn dữ liệu còn lại');
  assert.equal(await code(good.subarray(0, 11)), 'ERR_AST_INVALID');
  const wav = Buffer.from(good); wav.write('WAVE', 8);
  assert.equal(await code(wav), 'ERR_AST_INVALID', 'RIFF nhưng không phải NUND');
  assert.equal(await code(Buffer.from([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 0x60])), 'ERR_UNSUPPORTED_FORMAT');
  assert.equal(await code(Buffer.alloc(0)), 'ERR_UNSUPPORTED_FORMAT');
  assert.match((() => { try { detectFormat('a.cpr', Buffer.from('RIF2....NUND')); } catch (e) { return e.message; } })(), /DAWproject/);
  // tên dài 0 thành kênh tên rỗng; độ dài khổng lồ thì bỏ qua bản ghi, không đọc lố
  const bad = Buffer.from(good); const at = bad.indexOf(lp('String')) + lp('String').length + 2;
  for (const n of [0, 1025, 0x7fffffff, 0xffffffff]) { bad.writeUInt32BE(n, at); const r = await parseProject('a.cpr', bad); assert.equal(r.ast.tracks.length, n === 0 ? 3 : 2, 'n=' + n); }
  // đột biến ngẫu nhiên có hạt giống: chỉ được trả kết quả hoặc DawParseError có mã
  let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 300; i++) {
    const m = Buffer.from(good);
    for (let k = 0; k < 1 + (i % 6); k++) m[12 + Math.floor(rnd() * (m.length - 12))] = Math.floor(rnd() * 256);
    const c = await code(m);
    assert.ok(c === 'ok' || /^ERR_[A-Z_]+$/.test(c), c);
  }
});

test('Cubase: allowEmpty chỉ mở cho schema khai báo; schema thường vẫn ERR_NO_NOTES', async () => {
  const mk = (extra) => ({ schemaVersion: 1, id: 't', name: 't', version: 1, endian: 'big', root: { fields: [{ name: 'xs', type: 'array', of: 'u8', count: 2 }] },
    ast: { tracks: { each: 'xs', as: 'x', name: "'T' + x" }, ...extra } });
  await assert.rejects(parseBinaryWithSchema(Buffer.from([1, 2]), mk({})), { code: 'ERR_NO_NOTES' });
  const r = await parseBinaryWithSchema(Buffer.from([1, 2]), mk({ allowEmpty: true }));
  assert.deepEqual(r.ast.tracks.map((t) => [t.name, t.notes.length]), [['T1', 0], ['T2', 0]]);
  assert.ok(!r.warnings.some((w) => w.code === 'WARN_ALL_TRACKS_MUTED'));
  assert.throws(() => validateSchema(mk({ allowEmpty: 'yes' })), { code: 'ERR_SCHEMA_INVALID' });
});

// ---- tệp thật (dự án mẫu của Steinberg qua kho MIT của bên thứ ba; KHÔNG commit, tự bỏ qua khi thiếu)
const REAL = [['Example Project (Cubase 4.5 64-bit).cpr', 'Cubase 4.5.2'], ['Example Project (Cubase 9.5).cpr', 'Cubase 9.5.50'], ['Example Project (Cubase 11).cpr', 'Cubase 11.0.41'],
  ['Example Project (Cubase 13).cpr', 'Cubase 13.0.10'], ['Example Project (Cubase 14).cpr', 'Cubase 14.0.30']];
for (const [file, ver] of REAL) {
  test('Cubase thật: ' + file + ' → ' + ver + ', 6 kênh, 120 BPM 4/4, fader 0 dB', { skip: fx(file).length === 0 && 'thiếu tệp mẫu bên thứ ba (test/fixtures/third-party/cubase/)' }, async () => {
    const r = await parseProject(file, fx(file));
    assert.equal(r.ast.meta.sourceVersion, ver);
    assert.deepEqual(r.ast.tracks.map((t) => t.name), ['Acid Bass', 'Solo Vocalist', 'FX 1-Reverb', 'Stereo In', 'Stereo Out', 'Hive']);
    assert.equal(r.ast.tempoMap.length, 1); assert.equal(r.ast.tempoMap[0].bpm, 120); assert.equal(r.ast.meta.tempoSource, 'file');
    assert.equal(r.ast.tempoMap[0].timeSigNumerator, 4);
    assert.ok(r.ast.tracks.every((t) => t.automation.volume.points[0].value === 1));
    assert.deepEqual(r.warnings.map((w) => w.code), ['WARN_CPR_NO_NOTES']);
    assertAstInvariants(assert, r.ast);
  });
}
