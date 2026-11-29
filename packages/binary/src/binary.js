// Parser nhị phân khai báo: một file JSON mô tả cấu trúc byte + cách ánh xạ sang UnifiedProjectAST.
// An toàn theo R-05/D-18: KHÔNG eval/new Function; biểu thức do bộ phân tích riêng đánh giá, chỉ dùng danh sách hàm trắng,
// có giới hạn độ sâu, số nút, số phép tính, và mọi đọc byte đều bị chặn trong "vùng" (region) hợp lệ.
// Xem schemas/README.md để biết đặc tả đầy đủ.
import { fail, warn, resolveLimits, toU8, PPQ, buildAST, normalizeTempoOverride, makeTempoMap, tickToSec, sniff, readZipDirectory, extractEntry } from '@dawviz/parser-core';

const NAME_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
const INT = { u8: [1, 'Uint8'], i8: [1, 'Int8'], u16: [2, 'Uint16'], i16: [2, 'Int16'], u32: [4, 'Uint32'], i32: [4, 'Int32'], f32: [4, 'Float32'], f64: [8, 'Float64'], u64: [8, 'BigUint64'], i64: [8, 'BigInt64'] };
const MAX_RTF_TEXT = 256;
const STRINGS = { ascii: 'latin1', latin1: 'latin1', utf8: 'utf-8', utf16le: 'utf-16le', utf16be: 'utf-16be' };
const sbad = (m, p) => fail('ERR_SCHEMA_INVALID', p ? `${m} (tại ${p})` : m);

// ======================= biểu thức =======================
const FUNCS = {
  min: Math.min, max: Math.max, floor: Math.floor, ceil: Math.ceil, round: Math.round, abs: Math.abs, exp: Math.exp,
  // range(n) -> [0, 1, ..., n-1] (n làm tròn xuống, kẹp 0..4096); dùng để sinh mẫu nội suy (vd. tempo automation)
  range: (n) => Array.from({ length: Math.max(0, Math.min(4096, Math.floor(Number(n) || 0))) }, (_, i) => i),
  len: (a) => (a && typeof a.length === 'number' ? a.length : 0),
  beatsToTicks: (b) => b * PPQ,
  clamp: (x, lo, hi) => Math.min(hi, Math.max(lo, x)),
  // splitNum("12.3.0.72", ".", 1) -> 3 (NaN nếu không phải số); dùng đọc số phiên bản dạng chuỗi
  splitNum: (s, sep, i) => (typeof s === 'string' && typeof sep === 'string' && sep ? Number(s.split(sep)[i]) : NaN),
  // basename("C:\\a\\kick.wav") -> "kick" (tên tệp không đuôi, cho tên track dự phòng)
  basename: (s) => (typeof s === 'string' ? s.split(/[\\/]/).pop().replace(/\.[^.]*$/, '') : ''),
  // modInv256(mul, seed) -> i nhỏ nhất 0..255 sao cho (i*mul)&0xFF == seed&0xFF; -1 nếu không có (khoá XOR của Pro Tools)
  modInv256: (mul, seed) => { const m = Number(mul), s = Number(seed); if (!Number.isInteger(m) || !Number.isInteger(s)) return -1; for (let i = 0; i < 256; i++) if (((i * m) & 0xff) === (s & 0xff)) return i; return -1; },
  // rtfText(s): chữ cuối cùng trước dấu "}" cuối của RTF Cocoa (bỏ control word và nhóm), ≤ 256 ký tự
  rtfText: (s) => rtfText(s),
};
// hàm cần bộ đệm đang đọc (budget.u8) và ngân sách: gọi dạng CTX_FUNCS[tên](budget, ...đối số)
const CTX_FUNCS = {
  // find(hex, from, to) -> vị trí đầu tiên của mẫu hằng 1–32 byte trong [from, to) trên bộ đệm đang đọc (đã giải transform), hoặc -1
  find: (budget, hex, from, to) => {
    const pat = hexBytes(hex, 'find');
    const u8 = budget.u8;
    if (!u8 || !Number.isInteger(from) || !Number.isInteger(to)) return -1;
    const lo = Math.max(0, from), last = Math.min(to, u8.length) - pat.length;
    if (lo > last) return -1;
    // tính ngân sách theo số vị trí THỰC SỰ đã quét (không phải cả khoảng [from, to)): chuỗi find nối tiếp từng kết quả (Cubase: mỗi kênh một lần) chỉ tốn cỡ tệp
    const cap = Math.min(last, lo + Math.max(0, budget.ops) - 1);
    for (let i = lo; i <= cap; i++) { let k = 0; while (k < pat.length && u8[i + k] === pat[k]) k++; if (k === pat.length) { budget.ops -= i - lo + 1; return i; } }
    if (cap < last) fail('ERR_AST_TOO_LARGE', 'vượt giới hạn số phép tính biểu thức (find)');
    budget.ops -= last - lo + 1;
    return -1;
  },
};
const hexCache = new Map();
/** Mẫu hex hằng: 1–32 byte, ví dụ "5a0120"; sai -> ERR_AST_INVALID */
function hexBytes(hex, what) {
  if (typeof hex === 'string' && hexCache.has(hex)) return hexCache.get(hex);
  if (typeof hex !== 'string' || !/^(?:[0-9a-fA-F]{2}){1,32}$/.test(hex)) fail('ERR_AST_INVALID', what + ': mẫu hex phải gồm 1–32 byte (' + JSON.stringify(hex) + ')');
  const b = Uint8Array.from(hex.match(/../g), (h) => parseInt(h, 16));
  hexCache.set(hex, b);
  return b;
}
function rtfText(s) {
  if (s instanceof Uint8Array) s = new TextDecoder('latin1').decode(s.subarray(0, 65536));
  if (typeof s !== 'string') return '';
  if (s.length > 65536) s = s.slice(0, 65536);
  const br = []; // vị trí dấu nhóm thật (bỏ qua \{ \} \\)
  for (let i = 0; i < s.length; i++) { const ch = s[i]; if (ch === '\\') i++; else if (ch === '{' || ch === '}') br.push(i); }
  const last = br.length ? br[br.length - 1] : -1;
  const end = last >= 0 && s[last] === '}' ? last : s.length;
  const prev = last >= 0 && s[last] === '}' ? (br.length > 1 ? br[br.length - 2] : -1) : last;
  const t = s.slice(prev + 1, end)
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\u(-?\d{1,6})\??/g, (_, d) => String.fromCharCode((Number(d) + 65536) & 0xffff))
    .replace(/\\([\\{}])/g, (_, c) => (c === '\\' ? '\x01' : c === '{' ? '\x02' : '\x03'))
    .replace(/\\[A-Za-z]+-?\d* ?/g, '')
    .replace(/\\[^A-Za-z]/g, '')
    .replace(/\r?\n/g, '').replace(/\x01/g, '\\').replace(/\x02/g, '{').replace(/\x03/g, '}');
  return t.trim().slice(0, MAX_RTF_TEXT);
}
const cache = new Map();

function tokenizeExpr(src) {
  const out = []; let i = 0;
  const re = /\s*(?:(0[xX][0-9a-fA-F]+|\d+\.?\d*(?:[eE][+-]?\d+)?)|([A-Za-z_$][\w$]*)|'([^']*)'|"([^"]*)"|(\|\||&&|==|!=|<=|>=|<<|>>|[-+*\/%()\[\].,?:<>!~&|^]))/y;
  while (i < src.length) {
    re.lastIndex = i; const m = re.exec(src);
    if (!m) { if (/^\s*$/.test(src.slice(i))) break; sbad(`biểu thức không hợp lệ: ${JSON.stringify(src)}`, `ký tự ${i}`); }
    i = re.lastIndex;
    if (m[1] !== undefined) out.push({ t: 'n', v: Number(m[1]) });
    else if (m[2] !== undefined) out.push({ t: 'i', v: m[2] });
    else if (m[3] !== undefined || m[4] !== undefined) out.push({ t: 's', v: m[3] ?? m[4] });
    else out.push({ t: 'o', v: m[5] });
  }
  return out;
}

function compileExpr(src) {
  if (typeof src === 'number' || typeof src === 'boolean') return { k: 'lit', v: src };
  if (typeof src !== 'string') sbad('biểu thức phải là chuỗi hoặc số');
  if (src.length > 500) sbad('biểu thức quá dài');
  if (cache.has(src)) return cache.get(src);
  const tk = tokenizeExpr(src); let p = 0;
  const peek = () => tk[p], isOp = (v) => tk[p] && tk[p].t === 'o' && tk[p].v === v;
  const eat = (v) => { if (!isOp(v)) sbad(`biểu thức ${JSON.stringify(src)}: cần "${v}"`); p++; };
  const levels = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '<=', '>', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
  function bin(lv) {
    if (lv >= levels.length) return unary();
    let l = bin(lv + 1);
    while (tk[p] && tk[p].t === 'o' && levels[lv].includes(tk[p].v)) { const op = tk[p++].v; l = { k: 'bin', op, l, r: bin(lv + 1) }; }
    return l;
  }
  function ternary() { const c = bin(0); if (isOp('?')) { p++; const a = ternary(); eat(':'); const b = ternary(); return { k: 'if', c, a, b }; } return c; }
  function unary() { if (tk[p] && tk[p].t === 'o' && ['-', '!', '~'].includes(tk[p].v)) { const op = tk[p++].v; return { k: 'un', op, e: unary() }; } return postfix(primary()); }
  function primary() {
    const t = tk[p++];
    if (!t) sbad(`biểu thức ${JSON.stringify(src)} kết thúc đột ngột`);
    if (t.t === 'n') return { k: 'lit', v: t.v };
    if (t.t === 's') return { k: 'lit', v: t.v };
    if (t.t === 'i') {
      if (t.v === 'true') return { k: 'lit', v: true };
      if (t.v === 'false') return { k: 'lit', v: false };
      if (isOp('(')) { if (!Object.hasOwn(FUNCS, t.v) && !Object.hasOwn(CTX_FUNCS, t.v)) sbad('hàm "' + t.v + '" không nằm trong danh sách trắng'); p++; const args = []; if (!isOp(')')) { do { args.push(ternary()); } while (isOp(',') && ++p); } eat(')'); if (t.v === 'find' && args[0] && args[0].k === 'lit') { try { hexBytes(args[0].v, 'find'); } catch { sbad('biểu thức ' + JSON.stringify(src) + ': mẫu của find phải là hex 1–32 byte'); } } return { k: 'call', f: t.v, args }; }
      if (FORBIDDEN.has(t.v)) sbad(`tên bị cấm: ${t.v}`);
      return { k: 'id', n: t.v };
    }
    if (t.v === '(') { const e = ternary(); eat(')'); return e; }
    return sbad(`biểu thức ${JSON.stringify(src)}: token không mong đợi "${t.v}"`);
  }
  function postfix(e) {
    for (;;) {
      if (isOp('.')) { p++; const t = tk[p++]; if (!t || t.t !== 'i') sbad(`biểu thức ${JSON.stringify(src)}: cần tên sau "."`); if (FORBIDDEN.has(t.v)) sbad(`tên bị cấm: ${t.v}`); e = { k: 'mem', o: e, n: t.v }; }
      else if (isOp('[')) { p++; const i = ternary(); eat(']'); e = { k: 'idx', o: e, i }; }
      else return e;
    }
  }
  const ast = ternary();
  if (p < tk.length) sbad(`biểu thức ${JSON.stringify(src)}: thừa token "${tk[p].v}"`);
  cache.set(src, ast);
  return ast;
}

const BIN = {
  '||': (a, b) => a || b, '&&': (a, b) => a && b, '|': (a, b) => a | b, '^': (a, b) => a ^ b, '&': (a, b) => a & b, '==': (a, b) => a == b, '!=': (a, b) => a != b, // eslint-disable-line eqeqeq
  '<': (a, b) => a < b, '<=': (a, b) => a <= b, '>': (a, b) => a > b, '>=': (a, b) => a >= b, '<<': (a, b) => a << b, '>>': (a, b) => a >> b,
  '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '%': (a, b) => a % b,
};

/** scope: { vars, parent, special } ; tìm biến từ trong ra ngoài. */
function evalNode(n, scope, budget) {
  if (--budget.ops < 0) fail('ERR_AST_TOO_LARGE', 'vượt giới hạn số phép tính biểu thức');
  switch (n.k) {
    case 'lit': return n.v;
    case 'id': {
      if (n.n[0] === '$') { for (let s = scope; s; s = s.parent) if (s.special && n.n in s.special) { const v = s.special[n.n]; return typeof v === 'function' ? v() : v; } return undefined; }
      if (n.n === 'parent') return scope.parent ? scope.parent.vars : undefined;
      if (n.n === 'root') { let s = scope; while (s.parent) s = s.parent; return s.vars; }
      for (let s = scope; s; s = s.parent) if (Object.hasOwn(s.vars, n.n)) return s.vars[n.n];
      return undefined;
    }
    case 'mem': { const o = evalNode(n.o, scope, budget); return o !== null && typeof o === 'object' && Object.hasOwn(o, n.n) ? o[n.n] : undefined; }
    case 'idx': { const o = evalNode(n.o, scope, budget), i = evalNode(n.i, scope, budget); return o instanceof Map ? o.get(i) : Array.isArray(o) || ArrayBuffer.isView(o) ? o[i] : undefined; }
    case 'un': { const v = evalNode(n.e, scope, budget); return n.op === '-' ? -v : n.op === '!' ? !v : ~v; }
    case 'if': return evalNode(n.c, scope, budget) ? evalNode(n.a, scope, budget) : evalNode(n.b, scope, budget);
    case 'call': { const args = n.args.map((a) => evalNode(a, scope, budget)); return Object.hasOwn(CTX_FUNCS, n.f) ? CTX_FUNCS[n.f](budget, ...args) : FUNCS[n.f](...args); }
    case 'bin': {
      if (n.op === '&&') { const l = evalNode(n.l, scope, budget); return l ? evalNode(n.r, scope, budget) : l; }
      if (n.op === '||') { const l = evalNode(n.l, scope, budget); return l ? l : evalNode(n.r, scope, budget); }
      return BIN[n.op](evalNode(n.l, scope, budget), evalNode(n.r, scope, budget));
    }
    default: return fail('ERR_AST_INVALID', 'nút biểu thức lạ');
  }
}
const ev = (src, scope, budget) => evalNode(compileExpr(src), scope, budget);

// ======================= kiểm tra schema =======================
export function validateSchema(schema) {
  if (!schema || typeof schema !== 'object') sbad('schema phải là object');
  if (schema.schemaVersion !== 1) sbad('schemaVersion phải là 1');
  if (!schema.root || !Array.isArray(schema.root.fields)) sbad('thiếu root.fields');
  const types = schema.types || {};
  for (const k of Object.keys(types)) { if (!NAME_RE.test(k) || FORBIDDEN.has(k)) sbad(`tên kiểu không hợp lệ: ${k}`); if (!Array.isArray(types[k].fields)) sbad(`kiểu ${k} thiếu fields`); }
  const checkType = (t, path) => {
    if (typeof t === 'string') { if (!(t in INT) && !(t in STRINGS) && !['vlq', 'leb128', 'cstring', 'bytes', 'skip', 'computed', 'struct', 'array', 'switch', 'uint'].includes(t) && !Object.hasOwn(types, t)) sbad(`kiểu không biết: ${t}`, path); }
    else if (t && typeof t === 'object') checkField(t, path, true); else sbad('đặc tả kiểu không hợp lệ', path);
  };
  const checkField = (f, path, anon = false) => {
    if (f.assert !== undefined) { compileExpr(f.assert); return; }
    if (!anon && !(f.type === 'skip' && f.name === undefined)) { if (typeof f.name !== 'string' || !NAME_RE.test(f.name) || FORBIDDEN.has(f.name)) sbad(`tên trường không hợp lệ: ${JSON.stringify(f.name)}`, path); }
    checkType(f.type, `${path}.type`);
    for (const k of ['length', 'count', 'when', 'offset', 'expr', 'on', 'size']) if (f[k] !== undefined) compileExpr(f[k]);
    if (f.type === 'uint') { if (f.bytes === undefined) sbad('uint cần "bytes" (số hoặc biểu thức, 1–6)', path); compileExpr(f.bytes); }
    if (f.endian !== undefined && !['big', 'little'].includes(f.endian)) sbad('endian phải là big|little', path);
    if (f.type === 'struct' && !Array.isArray(f.fields)) sbad('struct cần fields', path);
    if (f.type === 'array') { if (f.of === undefined) sbad('array cần "of"', path); checkType(f.of, `${path}.of`); if (f.scan !== undefined) checkScan(f, path); else if (f.count === undefined && f.until === undefined && f.size === undefined) sbad('array cần count, size, until hoặc scan', path); if (typeof f.until === 'string' && f.until !== 'end') compileExpr(f.until); }
    if (f.type === 'switch') { if (f.on === undefined || !f.cases) sbad('switch cần on và cases', path); for (const [k, v] of Object.entries(f.cases)) checkType(v, `${path}.cases.${k}`); if (f.default !== undefined) checkType(f.default, `${path}.default`); }
    if (f.type === 'computed' && f.expr === undefined) sbad('computed cần expr', path);
    if (f.fields) f.fields.forEach((x, i) => checkField(x, `${path}.fields[${i}]`));
  };
  const checkScan = (f, path) => {
    const s = f.scan;
    if (!s || typeof s !== 'object' || Array.isArray(s)) sbad('scan phải là object {lead, check?, skip?}', path);
    try { hexBytes(s.lead, 'scan.lead'); } catch { sbad('scan.lead phải là hex 1–32 byte', path); }
    if (s.check !== undefined) compileExpr(s.check);
    if (s.skip !== undefined) compileExpr(s.skip);
    if (f.count !== undefined || f.until !== undefined || f.size !== undefined) sbad('scan không đi kèm count/size/until', path);
  };
  if (schema.header !== undefined) {
    if (!schema.header || !Array.isArray(schema.header.fields)) sbad('header cần fields[]');
    if (schema.header.endian !== undefined && !['big', 'little'].includes(schema.header.endian)) sbad('header.endian phải là big|little');
    schema.header.fields.forEach((f, i) => checkField(f, 'header.fields[' + i + ']'));
  }
  if (schema.transform !== undefined) {
    const t = schema.transform;
    if (!t || typeof t !== 'object' || Array.isArray(t) || t.type !== 'xorKeystream') sbad('transform.type phải là "xorKeystream"');
    if (!schema.header) sbad('transform cần mục "header" (đọc trước trên byte gốc)');
    if (t.delta === undefined) sbad('transform.delta là bắt buộc');
    compileExpr(t.delta); if (t.from !== undefined) compileExpr(t.from);
    if (t.keyIndex !== undefined && !['byte', 'page4k'].includes(t.keyIndex)) sbad('transform.keyIndex phải là byte|page4k');
    if (t.keyIndexOn !== undefined) compileExpr(t.keyIndexOn); // biểu thức trên header, trả "byte" | "page4k" (Pro Tools: kiểu XOR 1 theo byte, kiểu 5 theo trang 4 KiB)
  }
  if (schema.container !== undefined) {
    const z = schema.container && schema.container.zip;
    if (!z || typeof z !== 'object' || typeof z.match !== 'string' || !z.match || z.match.length > 256) sbad('container.zip.match phải là mẫu đường dẫn (1–256 ký tự)');
    if (z.exclude !== undefined && (!Array.isArray(z.exclude) || z.exclude.length > 16 || z.exclude.some((x) => typeof x !== 'string' || !x || x.length > 256))) sbad('container.zip.exclude phải là mảng ≤ 16 mẫu');
    if (z.pick !== undefined && !['first', 'shortest', 'name'].includes(z.pick)) sbad('container.zip.pick phải là first|shortest|name');
  }
  schema.root.fields.forEach((f, i) => checkField(f, `root.fields[${i}]`));
  for (const [k, t] of Object.entries(types)) t.fields.forEach((f, i) => checkField(f, `types.${k}.fields[${i}]`));
  if (schema.ast) validateMapping(schema.ast);
  return schema;
}
function validateMapping(a) {
  for (const k of ['title', 'ppq', 'sourceVersion']) if (a[k] !== undefined) compileExpr(a[k]);
  if (a.allowEmpty !== undefined && typeof a.allowEmpty !== 'boolean') sbad('ast.allowEmpty phải là true/false');
  if (a.sourceFormat !== undefined && !/^[a-z0-9_]{1,24}$/.test(a.sourceFormat)) sbad('ast.sourceFormat phải là [a-z0-9_]{1,24}');
  const rule = (r, keys, path) => {
    if (r.each !== undefined) compileExpr(r.each);
    if (r.filter !== undefined) compileExpr(r.filter);
    if (r.as !== undefined && !NAME_RE.test(r.as)) sbad('"as" không hợp lệ', path);
    for (const k of keys) if (r[k] !== undefined && typeof r[k] !== 'object') compileExpr(r[k]);
    if (r.inner !== undefined) { if (!r.inner || r.inner.each === undefined) sbad('"inner" cần "each"', path); rule(r.inner, [], `${path}.inner`); }
  };
  const T = Array.isArray(a.tempo) ? a.tempo : a.tempo ? [a.tempo] : [];
  T.forEach((r, i) => rule(r, ['tick', 'bpm', 'num', 'den'], `ast.tempo[${i}]`));
  if (a.tracks) {
    for (const [k, e] of Object.entries(a.tracks.let || {})) { if (!NAME_RE.test(k) || FORBIDDEN.has(k)) sbad(`tên let không hợp lệ: ${k}`, 'ast.tracks.let'); compileExpr(e); }
    (a.tracks.automation || []).forEach((r, i) => { if (!['volume', 'pan', 'mute'].includes(r.kind)) sbad('automation.kind phải là volume|pan|mute', `ast.tracks.automation[${i}]`); if (r.tick === undefined || r.value === undefined) sbad('automation cần tick và value', `ast.tracks.automation[${i}]`); rule(r, ['tick', 'value'], `ast.tracks.automation[${i}]`); });
    rule(a.tracks, ['name', 'muted'], 'ast.tracks'); if (a.tracks.notes) rule(a.tracks.notes, ['pitch', 'startTick', 'durationTick', 'endTick', 'velocity', 'channel'], 'ast.tracks.notes'); }
  for (const [name, r] of Object.entries(a.index || {})) {
    if (!NAME_RE.test(name) || FORBIDDEN.has(name)) sbad(`tên index không hợp lệ: ${name}`, 'ast.index');
    if (r.each === undefined || r.value === undefined) sbad('index cần "each" và "value"', `ast.index.${name}`);
    if (!r.list && r.key === undefined) sbad('index cần "key" (hoặc "list": true)', `ast.index.${name}`);
    rule(r, ['key', 'value'], `ast.index.${name}`);
  }
  if (a.markers) { if (a.markers.tick === undefined || a.markers.name === undefined || a.markers.each === undefined) sbad('markers cần each, tick và name', 'ast.markers'); rule(a.markers, ['tick', 'name'], 'ast.markers'); }
  (a.warnings || []).forEach((w, i) => {
    if (!w || typeof w.code !== 'string' || !/^WARN_[A-Z0-9_]+$/.test(w.code) || w.when === undefined) sbad('warnings[] cần when + code (WARN_*)', `ast.warnings[${i}]`);
    compileExpr(w.when);
  });
}

// ======================= đọc nhị phân =======================
class Ctx {
  constructor(u8, limits) { this.u8 = u8; this.dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength); this.pos = 0; this.limits = limits; this.nodes = 0; this.budget = { ops: 5e7, u8 }; }
}
const rbad = (c, m) => fail('ERR_AST_INVALID', `schema nhị phân: ${m} (offset ${c.pos})`, { offset: c.pos });

function readNumber(c, type, endian, end) {
  const [size, name] = INT[type];
  if (c.pos + size > end) rbad(c, `đọc ${type} vượt quá vùng (còn ${end - c.pos} byte)`);
  const le = endian === 'little';
  const v = name === 'BigUint64' || name === 'BigInt64' ? c.dv[`get${name}`](c.pos, le) : name === 'Uint8' || name === 'Int8' ? c.dv[`get${name}`](c.pos) : c.dv[`get${name}`](c.pos, le);
  c.pos += size;
  if (typeof v === 'bigint') { if (v > BigInt(Number.MAX_SAFE_INTEGER) || v < -BigInt(Number.MAX_SAFE_INTEGER)) rbad(c, `${type} vượt 2^53`); return Number(v); }
  return v;
}

function readValue(c, spec, scope, end, endian, schema, depth) {
  if (++c.nodes > c.limits.maxBinaryNodes) fail('ERR_AST_TOO_LARGE', `schema nhị phân: vượt ${c.limits.maxBinaryNodes} nút`);
  if (depth > c.limits.maxBinaryDepth) fail('ERR_AST_INVALID', 'schema nhị phân: lồng quá sâu');
  const f = typeof spec === 'string' ? { type: spec } : spec;
  const en = f.endian || endian;
  const t = f.type;
  const lenOf = () => { const n = ev(f.length, scope, c.budget); if (!Number.isInteger(n) || n < 0) rbad(c, `length không hợp lệ: ${n}`); return n; };
  if (t in INT) return readNumber(c, t, en, end);
  if (t in STRINGS) { const n = lenOf(); if (c.pos + n > end) rbad(c, 'chuỗi vượt quá vùng'); const s = new TextDecoder(STRINGS[t]).decode(c.u8.subarray(c.pos, c.pos + n)); c.pos += n; return s.replace(/\0+$/, ''); }
  if (t === 'cstring') { let q = c.pos; while (q < end && c.u8[q] !== 0) q++; if (q >= end) rbad(c, 'cstring không có byte 0 kết thúc'); const s = new TextDecoder('utf-8').decode(c.u8.subarray(c.pos, q)); c.pos = q + 1; return s; }
  if (t === 'bytes') { const n = lenOf(); if (c.pos + n > end) rbad(c, 'bytes vượt quá vùng'); const b = c.u8.subarray(c.pos, c.pos + n); c.pos += n; return b; }
  if (t === 'skip') { const n = lenOf(); if (c.pos + n > end) rbad(c, 'skip vượt quá vùng'); c.pos += n; return undefined; }
  if (t === 'vlq') { let v = 0, n = 0, b; do { if (c.pos >= end || n++ >= 5) rbad(c, 'vlq hỏng'); b = c.u8[c.pos++]; v = v * 128 + (b & 0x7f); } while (b & 0x80); return v; }
  if (t === 'leb128') { let v = 0, sh = 1, n = 0, b; do { if (c.pos >= end || n++ >= 8) rbad(c, 'leb128 hỏng'); b = c.u8[c.pos++]; v += (b & 0x7f) * sh; sh *= 128; } while (b & 0x80); return v; }
  if (t === 'computed') return ev(f.expr, scope, c.budget);
  if (t === 'uint') { // số nguyên không dấu n byte (n kẹp 0–6, 0 -> 0), luôn < 2^53
    const nb = Math.max(0, Math.min(6, Math.floor(Number(ev(f.bytes, scope, c.budget)) || 0)));
    if (c.pos + nb > end) rbad(c, 'đọc uint' + nb + ' vượt quá vùng (còn ' + (end - c.pos) + ' byte)');
    let v = 0;
    if (en === 'little') for (let i = nb - 1; i >= 0; i--) v = v * 256 + c.u8[c.pos + i]; else for (let i = 0; i < nb; i++) v = v * 256 + c.u8[c.pos + i];
    c.pos += nb; return v;
  }

  // ---- kiểu phức hợp: có thể bị giới hạn vùng bằng "length"
  let rEnd = end;
  if (f.length !== undefined && (t === 'struct' || t === 'array' || t === 'switch' || Object.hasOwn(schema.types || {}, t))) { const n = lenOf(); if (c.pos + n > end) rbad(c, 'vùng con vượt quá vùng cha'); rEnd = c.pos + n; }
  let result;
  if (t === 'struct') result = readStruct(c, f.fields, scope, rEnd, en, schema, depth + 1);
  else if (t === 'array') {
    const out = [];
    const ofSpec = f.of;
    let last; // $last: phần tử liền trước (undefined ở phần tử đầu) — cho phép mang "trạng thái chạy" qua dòng sự kiện (vd. pattern hiện tại của FLP)
    const item = (i) => { const sc = { vars: {}, parent: scope, special: { $index: i, $last: last, $pos: () => c.pos, $remaining: () => rEnd - c.pos } }; return (last = readValue(c, ofSpec, sc, rEnd, en, schema, depth + 1)); };
    if (f.scan !== undefined) {
      const sc = f.scan, lead = hexBytes(sc.lead, 'scan.lead');
      if (sc.skip !== undefined) { const k = ev(sc.skip, scope, c.budget); if (!Number.isInteger(k) || k < 0 || c.pos + k > rEnd) rbad(c, 'scan.skip không hợp lệ: ' + k); c.pos += k; }
      while (c.pos < rEnd) {
        const q = c.pos;
        if (++c.nodes > c.limits.maxBinaryNodes) fail('ERR_AST_TOO_LARGE', 'schema nhị phân: vượt ' + c.limits.maxBinaryNodes + ' nút (scan)');
        let hit = q + lead.length <= rEnd; for (let k = 0; hit && k < lead.length; k++) if (c.u8[q + k] !== lead[k]) hit = false;
        if (hit && sc.check !== undefined) hit = !!ev(sc.check, { vars: {}, parent: scope, special: { $peek: c.u8.subarray(q, Math.min(q + 16, rEnd)), $pos: q, $remaining: rEnd - q, $index: out.length } }, c.budget);
        if (!hit) { c.pos = q + 1; continue; }
        out.push(item(out.length));
        if (c.pos <= q) rbad(c, 'phần tử scan không tiến con trỏ');
        if (c.pos > rEnd) rbad(c, 'mảng vượt quá vùng');
      }
    } else if (f.count !== undefined) {
      const n = ev(f.count, scope, c.budget);
      if (!Number.isInteger(n) || n < 0 || n > c.limits.maxBinaryNodes) rbad(c, `count không hợp lệ: ${n}`);
      for (let i = 0; i < n; i++) out.push(item(i));
    } else if (f.size !== undefined) {
      const n = ev(f.size, scope, c.budget); const stop = c.pos + n; if (stop > rEnd) rbad(c, 'size vượt quá vùng');
      for (let i = 0; c.pos < stop; i++) { const before = c.pos; out.push(item(i)); if (c.pos === before) rbad(c, 'phần tử mảng không tiến con trỏ'); }
    } else {
      for (let i = 0; ; i++) {
        if (f.until === 'end' && c.pos >= rEnd) break;
        const before = c.pos; out.push(item(i));
        if (c.pos === before) rbad(c, 'phần tử mảng không tiến con trỏ');
        if (f.until !== 'end' && ev(f.until, { vars: {}, parent: scope, special: { $item: out[out.length - 1], $index: out.length - 1 } }, c.budget)) break;
        if (c.pos > rEnd) rbad(c, 'mảng vượt quá vùng');
      }
    }
    result = out;
  } else if (t === 'switch') {
    const key = String(ev(f.on, scope, c.budget));
    const target = Object.hasOwn(f.cases, key) ? f.cases[key] : f.default;
    if (target === undefined) rbad(c, `switch không có case cho giá trị ${key}`);
    result = readValue(c, target, scope, rEnd, en, schema, depth + 1);
  } else if (Object.hasOwn(schema.types || {}, t)) result = readStruct(c, schema.types[t].fields, scope, rEnd, schema.types[t].endian || en, schema, depth + 1);
  else rbad(c, `kiểu không biết: ${t}`);
  if (rEnd !== end || f.length !== undefined) { if (c.pos > rEnd) rbad(c, 'đọc lố vùng'); c.pos = rEnd; }
  return result;
}

function readStruct(c, fields, parentScope, end, endian, schema, depth, init) {
  const vars = init ? { ...init } : {};
  const scope = { vars, parent: parentScope, special: { $pos: () => c.pos, $remaining: () => end - c.pos } };
  for (const f of fields) {
    if (f.assert !== undefined) { if (!ev(f.assert, scope, c.budget)) rbad(c, f.message || `assert thất bại: ${f.assert}`); continue; }
    if (f.when !== undefined && !ev(f.when, scope, c.budget)) continue;
    let save = -1;
    if (f.offset !== undefined) { const o = ev(f.offset, scope, c.budget); if (!Number.isInteger(o) || o < 0 || o > c.u8.length) rbad(c, `offset không hợp lệ: ${o}`); save = c.pos; c.pos = o; }
    const v = readValue(c, f, scope, f.offset !== undefined ? c.u8.length : end, endian, schema, depth);
    if (save >= 0 && f.peek) c.pos = save;
    if (f.align) { const a = f.align; if (Number.isInteger(a) && a > 0) c.pos = Math.min(end, Math.ceil(c.pos / a) * a); }
    if (f.name !== undefined && v !== undefined && f.type !== 'skip') vars[f.name] = v;
  }
  return vars;
}

export function readBinary(buffer, schema, options = {}) {
  validateSchema(schema);
  const limits = resolveLimits(options.limits);
  const u8 = toU8(buffer);
  if (u8.length > limits.maxFileBytes) fail('ERR_FILE_TOO_LARGE', `${u8.length} byte`);
  if (schema.magic && !matchMagic(u8, schema.magic)) fail('ERR_UNSUPPORTED_FORMAT', `magic bytes không khớp schema "${schema.id || schema.name || ''}"`);
  const c = new Ctx(u8, limits);
  let init;
  if (schema.header) { // header đọc trước trên byte gốc; transform (nếu có) tính từ trường của header
    const header = readStruct(c, schema.header.fields, null, u8.length, schema.header.endian || schema.endian || 'big', schema, 0);
    init = { header };
    if (schema.transform) {
      const t = schema.transform, hs = { vars: { ...header, header }, parent: null, special: {} };
      const from = t.from === undefined ? 0 : ev(t.from, hs, c.budget), delta = ev(t.delta, hs, c.budget);
      if (!Number.isInteger(from) || from < 0 || from > u8.length) fail('ERR_AST_INVALID', 'transform.from không hợp lệ: ' + from);
      if (!Number.isInteger(delta)) fail('ERR_AST_INVALID', 'transform.delta không hợp lệ: ' + delta);
      let mode = t.keyIndex;
      if (t.keyIndexOn !== undefined) { mode = ev(t.keyIndexOn, hs, c.budget); if (mode !== 'byte' && mode !== 'page4k') fail('ERR_AST_INVALID', 'transform.keyIndexOn phải trả "byte" hoặc "page4k", nhận: ' + JSON.stringify(mode)); }
      const out = new Uint8Array(u8), page = mode === 'page4k', d = delta & 0xff;
      for (let off = from; off < out.length; off++) out[off] ^= ((page ? (off >> 12) & 0xff : off & 0xff) * d) & 0xff;
      c.u8 = out; c.dv = new DataView(out.buffer); c.budget.u8 = out;
    }
    c.pos = 0;
  } else if (schema.transform) sbad('transform cần mục "header"');
  const root = readStruct(c, schema.root.fields, null, c.u8.length, schema.endian || 'big', schema, 0, init);
  return { root, bytesRead: c.pos, budget: c.budget };
}

function matchMagic(u8, m) {
  const off = m.offset || 0;
  const bytes = m.hex ? (m.hex.match(/../g) || []).map((h) => parseInt(h, 16)) : [...new TextEncoder().encode(m.ascii || '')];
  return bytes.length > 0 && bytes.every((b, i) => u8[off + i] === b);
}

/** Chọn schema theo phần mở rộng + magic. */
export function matchSchema(fileName, u8, schemas = []) {
  const ext = (fileName.split('.').pop() || '').toLowerCase();
  const exts = (s) => (s.extensions || []).map((e) => e.replace(/^\./, '').toLowerCase());
  const isZip = (s) => s.container && s.container.zip && sniff(u8) === 'zip'; // magic của schema áp lên tệp bên trong, không phải ZIP ngoài
  // 1) khớp đuôi (+ magic nếu có); 2) schema không khai đuôi: chọn chỉ theo magic (hoặc, với container ZIP, theo entry khớp mẫu)
  return schemas.find((s) => exts(s).includes(ext) && (isZip(s) || !s.magic || matchMagic(u8, s.magic)))
    || schemas.find((s) => exts(s).length === 0 && (isZip(s) ? zipMatches(u8, s.container.zip).length > 0 : !!s.magic && matchMagic(u8, s.magic))) || null;
}

// ======================= container ZIP =======================
// Khớp đường dẫn: * = một đoạn (không '/'), ** = qua nhiều đoạn, "**" + "/" = không hoặc nhiều thư mục. Không dùng regex.
export function globMatch(pat, s) {
  if (s.length > 1024) return false;
  const T = [];
  for (let i = 0; i < pat.length;) {
    if (pat.startsWith('**/', i)) { T.push('**/'); i += 3; } else if (pat.startsWith('**', i)) { T.push('**'); i += 2; } else T.push(pat[i++]);
  }
  const memo = new Map(), W = s.length + 1;
  const go = (i, j) => {
    const k = i * W + j; if (memo.has(k)) return memo.get(k);
    const t = T[i]; let ok = false;
    if (t === undefined) ok = j === s.length;
    else if (t === '**/') { ok = go(i + 1, j); for (let q = j; !ok && q < s.length; q++) if (s[q] === '/') ok = go(i + 1, q + 1); }
    else if (t === '**') { for (let q = j; !ok && q <= s.length; q++) ok = go(i + 1, q); }
    else if (t === '*') { for (let q = j; !ok && q <= s.length; q++) { ok = go(i + 1, q); if (s[q] === '/') break; } }
    else ok = j < s.length && s[j] === t && go(i + 1, j + 1);
    memo.set(k, ok); return ok;
  };
  return go(0, 0);
}
function zipMatches(u8, z, limits) {
  let entries;
  try { entries = readZipDirectory(u8, resolveLimits(limits)); } catch (e) { if (limits) throw e; return []; }
  return entries.filter((e) => !e.isDir && globMatch(z.match, e.name) && !(z.exclude || []).some((x) => globMatch(x, e.name)));
}
/** Nếu tệp vào là ZIP và schema có container.zip: chọn một entry rồi giải nén riêng nó. */
async function resolveContainer(u8, schema, limits) {
  const z = schema.container && schema.container.zip;
  if (!z || sniff(u8) !== 'zip') return { u8, matches: 0, entry: '' };
  const found = zipMatches(u8, z, limits);
  if (!found.length) fail('ERR_UNSUPPORTED_FORMAT', 'ZIP không có tệp khớp "' + z.match + '" cho schema "' + (schema.id || schema.name || '') + '"', { pattern: z.match });
  const pick = z.pick === 'shortest' ? found.reduce((a, b) => (b.name.length < a.name.length ? b : a)) : z.pick === 'name' ? found.reduce((a, b) => (b.name < a.name ? b : a)) : found[0];
  return { u8: await extractEntry(u8, pick, limits), matches: found.length, entry: pick.name };
}

// ======================= ánh xạ sang AST =======================
export async function parseBinaryWithSchema(buffer, schema, options = {}) {
  const limits = resolveLimits(options.limits);
  validateSchema(schema);
  const ct = await resolveContainer(toU8(buffer), schema, limits);
  const { root, budget } = readBinary(ct.u8, schema, options);
  const warnings = [];
  const a = schema.ast;
  if (!a || !a.tracks) fail('ERR_SCHEMA_INVALID', 'schema thiếu mục "ast.tracks" để ánh xạ sang AST');
  const top = { vars: { ...root }, parent: null, special: { $containerMatches: ct.matches, $containerEntry: ct.entry } };
  const E = (src, sc) => ev(src, sc, budget);
  // duyệt "each" (kèm "inner" lồng nhau, kiểu flatMap); inner không phải mảng = rỗng, each ngoài cùng phải là mảng
  const walk = (rule, sc, cb, nested) => {
    const arr = E(rule.each, sc);
    if (!Array.isArray(arr)) { if (nested && (arr === undefined || arr === null)) return; fail('ERR_AST_INVALID', `"each": ${rule.each} không trả về mảng`); }
    for (let i = 0; i < arr.length; i++) {
      const s2 = { vars: { [rule.as || 'it']: arr[i] }, parent: sc, special: { $index: i } };
      if (rule.filter !== undefined && !E(rule.filter, s2)) continue;
      if (rule.inner) walk(rule.inner, s2, cb, true); else cb(s2, arr[i]);
    }
  };
  const iter = (rule, sc, cb) => walk(rule, sc, cb, false);
  // bảng tra: dựng một lần, rồi dùng như biến trong biểu thức (name[key]); list => mảng, collect => key -> mảng, mặc định key -> giá trị cuối
  for (const [name, r] of Object.entries(a.index || {})) {
    const tbl = r.list ? [] : new Map();
    iter(r, top, (s) => {
      const v = E(r.value, s);
      if (r.list) tbl.push(v);
      else { const k = E(r.key, s); if (r.collect) { const l = tbl.get(k); if (l) l.push(v); else tbl.set(k, [v]); } else tbl.set(k, v); }
    });
    top.vars[name] = tbl;
  }
  const ppq = a.ppq !== undefined ? Number(E(a.ppq, top)) : PPQ;
  if (!(ppq > 0)) fail('ERR_AST_INVALID', `ppq không hợp lệ: ${ppq}`);
  const unit = a.timeUnit || 'ticks';
  if (!['ticks', 'beats'].includes(unit)) fail('ERR_SCHEMA_INVALID', 'timeUnit phải là ticks|beats');
  const toTicks = unit === 'beats' ? (x) => x * PPQ : (x) => (x * PPQ) / ppq;

  const ov = normalizeTempoOverride(options.tempoOverride);
  let tempoPoints = [], tempoSource = 'file';
  const T = Array.isArray(a.tempo) ? a.tempo : a.tempo ? [a.tempo] : [];
  for (const r of T) {
    if (r.each) iter(r, top, (s) => tempoPoints.push({ tick: Math.round(toTicks(r.tick !== undefined ? E(r.tick, s) : 0)), bpm: Number(E(r.bpm, s)), num: r.num !== undefined ? E(r.num, s) : 4, den: r.den !== undefined ? E(r.den, s) : 4 }));
    else tempoPoints.push({ tick: r.tick !== undefined ? Math.round(toTicks(E(r.tick, top))) : 0, bpm: Number(E(r.bpm, top)), num: r.num !== undefined ? E(r.num, top) : 4, den: r.den !== undefined ? E(r.den, top) : 4 });
  }
  if (ov) { tempoPoints = ov; tempoSource = 'user'; }
  else if (!tempoPoints.length || tempoPoints.some((p) => !Number.isFinite(p.bpm))) { tempoPoints = [{ tick: 0, bpm: 120, num: 4, den: 4 }]; tempoSource = 'fallback'; }

  const tmap = makeTempoMap(tempoPoints);
  const tracks = [];
  let total = 0, autoTotal = 0;
  iter(a.tracks, top, (ts, item) => {
    const tr = a.tracks;
    const notes = [];
    for (const [k, e] of Object.entries(tr.let || {})) ts.vars[k] = E(e, ts); // biến riêng của track (vd. insert mixer), đánh giá một lần
    if (tr.notes) iter(tr.notes, ts, (ns) => {
      const r = tr.notes;
      const start = toTicks(Number(E(r.startTick, ns)));
      const end = r.endTick !== undefined ? toTicks(Number(E(r.endTick, ns))) : start + toTicks(Number(E(r.durationTick, ns)));
      notes.push({ pitch: Number(E(r.pitch, ns)), startTick: start, endTick: end, velocity: r.velocity !== undefined ? Number(E(r.velocity, ns)) : 100, ...(r.channel !== undefined ? { channel: Number(E(r.channel, ns)) } : {}) });
      if (++total > limits.maxNotes) fail('ERR_AST_TOO_LARGE', `vượt ${limits.maxNotes} nốt`);
    });
    // automation: mỗi luật gom điểm {tick, value}, sắp theo tick (trùng tick: điểm sau thắng), thành lane {kind, points} như Reaper
    const byKind = {};
    for (const r of tr.automation || []) iter(r, ts, (as) => {
      const tick = Math.round(toTicks(Number(E(r.tick, as)))), value = Number(E(r.value, as));
      if (!Number.isFinite(tick) || tick < 0 || !Number.isFinite(value)) return;
      (byKind[r.kind] ||= []).push({ tick, value });
      if (++autoTotal > limits.maxNotes) fail('ERR_AST_TOO_LARGE', `vượt ${limits.maxNotes} điểm automation`);
    });
    const automation = {};
    for (const [kind, raw] of Object.entries(byKind)) {
      const pts = [];
      raw.map((q, i) => [q, i]).sort((x, y) => x[0].tick - y[0].tick || x[1] - y[1]).forEach(([q]) => { const p = { tick: q.tick, timeSeconds: tickToSec(tmap, q.tick), value: q.value, shape: 0 }; if (pts.length && pts[pts.length - 1].tick === p.tick) pts[pts.length - 1] = p; else pts.push(p); });
      automation[kind] = { kind, points: pts };
    }
    tracks.push({ name: tr.name !== undefined ? String(E(tr.name, ts)) : '', muted: tr.muted !== undefined ? !!E(tr.muted, ts) : false, notes, ...(Object.keys(automation).length ? { automation } : {}) });
  });
  // marker (P-10): mỗi luật {each, as, filter?, inner?, tick, name}; tick đổi theo ppq/timeUnit; buildAST lọc, sắp, cắt chữ
  const markers = [];
  if (a.markers) iter(a.markers, top, (s) => {
    markers.push({ tick: toTicks(Number(E(a.markers.tick, s))), name: String(E(a.markers.name, s)) });
    if (markers.length > limits.maxNotes) fail('ERR_AST_TOO_LARGE', `vượt ${limits.maxNotes} marker`);
  });
  for (const w of a.warnings || []) if (E(w.when, top)) warn(warnings, w.code, w.message || w.code);
  const title = options.title || (a.title !== undefined ? String(E(a.title, top)) : schema.name || 'Binary project');
  const { ast } = buildAST({ title, sourceFormat: a.sourceFormat || 'custom_binary', sourceVersion: a.sourceVersion !== undefined ? String(E(a.sourceVersion, top)) : `${schema.id || schema.name || 'schema'}@${schema.version || 1}`, sourcePPQ: ppq, ...(a.allowEmpty ? { allowEmpty: true } : {}), tempoPoints, tempoSource, tracks, warnings, markers }, { maxNotes: limits.maxNotes, showMuted: options.showMuted });
  return { ast, warnings, info: { schema: schema.id || schema.name } };
}
