// Đổi mốc keyframe GIỮ LOẠI MỐC (một nơi dùng chung: timeline lớp, Timeline keyframe, Graph Editor). Giây giữ giây; beat/tick/ô nhịp.phách giữ
// loại mốc nhạc qua tempo map và lưới ô nhịp (đổi nhịp giữa bài vẫn đúng). Không DOM; test ở keyTime.test.ts.
import { buildBarGrid, keyTimeSec, type BarGrid, type Key, type KeyTime, type TempoPoint } from '@dawviz/render-core';

const PPQ = 960;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
/** Giây → tick theo tempo map (như secToTick của parser-core). */
function secToTick(map: readonly TempoPoint[], sec: number): number {
  if (!map.length) return sec * 2 * PPQ; // không có tempo: 120 BPM
  let lo = 0, hi = map.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (map[mid].timeSeconds <= sec) lo = mid; else hi = mid - 1; }
  const p = map[lo];
  return p.tick + ((sec - p.timeSeconds) * p.bpm / 60) * PPQ;
}
/** Tick → ô nhịp.phách (đếm từ 1; phách có phần lẻ) theo lưới ô nhịp: ngược của barBeatToTick. */
function tickToBarBeat(g: BarGrid, tick: number): { bar: number; beat: number } {
  let sg = g.sigs[0];
  for (const s of g.sigs) if (s.tick <= tick + 1e-6) sg = s; else break;
  if (!sg) return { bar: 1, beat: 1 + tick / g.ppq };
  const perBeat = g.ppq * 4 / sg.den, beats = Math.max(0, (tick - sg.tick) / perBeat);
  const k = Math.floor(beats / sg.num + 1e-9);
  return { bar: sg.barStart + k + 1, beat: r6(1 + beats - k * sg.num) };
}
/** Mốc mới tại `sec` cùng loại với `at`: giây giữ giây, beat giữ beat, tick giữ tick (làm tròn), ô nhịp.phách giữ ô nhịp.phách. */
export function retime(at: KeyTime, sec: number, tempoMap: readonly TempoPoint[], grid?: BarGrid): KeyTime {
  const s = Math.max(0, sec);
  if ('sec' in at) return { sec: r3(s) };
  const tick = secToTick(tempoMap, s);
  if ('tick' in at) return { tick: Math.max(0, Math.round(tick)) };
  if ('beat' in at && !('bar' in at)) return { beat: Math.max(0, r6(tick / PPQ)) };
  return tickToBarBeat(grid ?? buildBarGrid(tempoMap as TempoPoint[]), Math.max(0, tick));
}
/** Sắp keyframe theo thời điểm thật (mốc nhạc đổi qua tempo map), ổn định; mốc hỏng xuống cuối. */
export function sortByTime(keys: readonly Key[], tempoMap: readonly TempoPoint[], grid: BarGrid = buildBarGrid(tempoMap as TempoPoint[])): Key[] {
  const ctx = { tempoMap, grid };
  return keys.map((k, i) => ({ k, i, t: keyTimeSec(k.at, ctx) })).sort((a, b) => (Number.isFinite(a.t) ? a.t : 1e9) - (Number.isFinite(b.t) ? b.t : 1e9) || a.i - b.i).map((x) => x.k);
}
