---
doc: SPIKE-6-CHORD-KPI.md
doc_title: "Spike 6: đo KPI-06 (độ chính xác hợp âm) trên bộ mẫu MIDI tự tạo"
section: "Spike 6: đo KPI-06 (độ chính xác hợp âm) trên bộ mẫu MIDI tự tạo (mở đầu)"
path: "Spike 6: đo KPI-06 (độ chính xác hợp âm) trên bộ mẫu MIDI tự tạo (mở đầu)"
chunk: spike-6-do-kpi-06-do-chinh-xac-hop-am-tren-bo-ma.md
source_lines: 1-4
source_sha1: 867f41a180
ids: [AT-08, KPI-06, NFR-ACC-03, OI-05]
---
# Spike 6: đo KPI-06 (độ chính xác hợp âm) trên bộ mẫu MIDI tự tạo

> Ngày 2026-12-03. Đóng phần đo của OI-05: KPI-06 (NFR-ACC-03, AT-08 phần số đo) cần "≥ 90% với hợp âm 3–4 âm (triad, seventh) trên bộ mẫu có đáp án; hợp âm mở rộng là best-effort". Engine: `chordTimeline(hud, tracks, mode)` ở `packages/render-core/src/hud.ts` (@tonaljs/chord-detect 4.9.3), xem [TECHNICAL-DESIGN §ChordTimeline](../../design/TECHNICAL-DESIGN.md).
