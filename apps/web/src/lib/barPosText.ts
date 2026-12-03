// Ô vị trí nhạc của thanh phát (`ô.phách.phần tư phách`, cùng cách hiện `012.3.3`): đọc chuỗi người dùng gõ thành giây theo lưới ô nhịp của dự án (tempo map + dấu nhịp,
// đổi nhịp/tempo giữa bài vẫn đúng). Hàm thuần, không eval. Tick theo PPQ của lưới (960 tick một nốt đen; một phách = ppq × 4 / mẫu nhịp).
//
// Tuyệt đối: `12` (đầu ô 12), `12.3` (phách 3), `12.3.3` (phần tư phách thứ 3, 1–4, như số thứ ba ô đang hiện); số 0 đứng đầu được (`012.3.1`).
// Tương đối với vị trí hiện tại: `+=2` (tiến 2 ô nhịp, giữ chỗ trong ô), `-=1.2` (lùi 1 ô 2 phách), `+=0.1` (tiến 1 phách), `+=0.0.2` (tiến 2 phần tư phách).
// Kết quả kẹp trong [0, duration]. Không đọc được, phách/phần tư phách vượt ô → null.
import type { BarGrid } from '@dawviz/render-core';

type Sig = BarGrid['sigs'][number];

const lastLE = <T>(arr: readonly T[], key: (x: T) => number, v: number): T => {
  let lo = 0, hi = arr.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (key(arr[mid]) <= v) lo = mid; else hi = mid - 1; }
  return arr[lo];
};
const perBeat = (g: BarGrid, s: Sig) => g.ppq * 4 / s.den;
const sigAtBar = (g: BarGrid, bar0: number) => lastLE(g.sigs, (s) => s.barStart, bar0);
const sigAtTick = (g: BarGrid, tick: number) => lastLE(g.sigs, (s) => s.tick, tick);

/** Giây → tick theo tempo của lưới. */
export function gridSecToTick(g: BarGrid, sec: number): number {
  const s = Math.max(0, sec), tp = lastLE(g.tempo, (x) => x.sec, s);
  return tp.tick + (s - tp.sec) * tp.bpm / 60 * g.ppq;
}
/** Tick → giây theo tempo của lưới (tick âm → 0). */
export function gridTickToSec(g: BarGrid, tick: number): number {
  const k = Math.max(0, tick), tp = lastLE(g.tempo, (x) => x.tick, k);
  return tp.sec + (k - tp.tick) / g.ppq * 60 / tp.bpm;
}
/** Tick đầu ô nhịp `bar0` (đếm từ 0). */
export function barStartTick(g: BarGrid, bar0: number): number {
  const b = Math.max(0, bar0), s = sigAtBar(g, b);
  return s.tick + (b - s.barStart) * perBeat(g, s) * s.num;
}
/** Ô nhịp (đếm từ 0) chứa tick và quãng tick tính từ đầu ô. */
function barOfTick(g: BarGrid, tick: number): { bar0: number; inBar: number } {
  const s = sigAtTick(g, tick), len = perBeat(g, s) * s.num;
  const n = Math.floor((tick - s.tick) / len + 1e-9);
  return { bar0: s.barStart + n, inBar: tick - (s.tick + n * len) };
}

const RE = /^(\d{1,5})(?:\.(\d{1,3})(?:\.(\d{1,3}))?)?$/;
/** Số thứ ba = phần tư phách (cùng nghĩa với số thứ ba ô vị trí đang hiện). */
const SUBS = 4;

/**
 * Chuỗi `ô.phách.tick` → giây (đã kẹp trong [0, duration]), hoặc null nếu sai.
 * `currentSec` là vị trí đang phát, dùng cho `+=`/`-=`.
 */
export function parseBarPosInput(text: string, g: BarGrid, currentSec: number, duration: number): number | null {
  let s = text.trim().replace(/\s+/g, '');
  if (!s || s.length > 32) return null;
  let rel: 1 | -1 | 0 = 0;
  const m = /^([+-])=/.exec(s);
  if (m) { rel = m[1] === '+' ? 1 : -1; s = s.slice(2); }
  const r = RE.exec(s);
  if (!r) return null;
  const bars = Number(r[1]), beats = r[2] === undefined ? (rel ? 0 : 1) : Number(r[2]), subs = r[3] === undefined ? (rel ? 0 : 1) : Number(r[3]);
  let tick: number;
  if (!rel) {
    if (bars < 1 || beats < 1) return null;
    const sg = sigAtBar(g, bars - 1), pb = perBeat(g, sg);
    if (beats > sg.num || subs < 1 || subs > SUBS) return null;
    tick = barStartTick(g, bars - 1) + (beats - 1) * pb + (subs - 1) * pb / SUBS;
  } else {
    // Tương đối: dời số ô nhịp (giữ chỗ trong ô, không vượt độ dài ô đích), rồi dời thêm phách + phần tư phách theo nhịp tại đó.
    const cur = barOfTick(g, gridSecToTick(g, currentSec));
    const bar0 = cur.bar0 + rel * bars;
    if (bar0 < 0) return 0;
    const sg = sigAtBar(g, bar0), pb = perBeat(g, sg);
    const base = barStartTick(g, bar0) + Math.min(cur.inBar, pb * sg.num);
    tick = base + rel * (beats * pb + subs * pb / SUBS);
  }
  const sec = gridTickToSec(g, tick);
  if (!Number.isFinite(sec)) return null;
  return Math.min(Math.max(0, duration), Math.max(0, sec));
}
