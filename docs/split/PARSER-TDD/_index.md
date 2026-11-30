# Chỉ mục PARSER-TDD.md — TDD — Tài liệu kiểm thử: Thư viện parser DAW Visualizer

nguồn: `PARSER-TDD.md` (sha1 13b689331e)

| # | Mục | File | Ký tự | ID |
|---|---|---|---|---|
| 0 | TDD — Tài liệu kiểm thử: Thư viện parser DAW Visualizer (mở đầu) | [tdd-tai-lieu-kiem-thu-thu-vien-parser-daw-visual.md](tdd-tai-lieu-kiem-thu-thu-vien-parser-daw-visual.md) | 164 |  |
| 1 | 1. Chiến lược | [1-chien-luoc.md](1-chien-luoc.md) | 816 |  |
| 2 | 2. Công cụ dùng chung (`test/helpers.mjs`) | [2-cong-cu-dung-chung-test-helpers-mjs.md](2-cong-cu-dung-chung-test-helpers-mjs.md) | 473 |  |
| 3 | 3. Danh mục test (77 test, 8 file) > 3.1 `als.test.js` (18) — REQ-FMT-01, REQ-ALS-* | [3-1-als-test-js-18-req-fmt-01-req-als.md](3-1-als-test-js-18-req-fmt-01-req-als.md) | 2240 | ERR_ARCHIVE_TOO_LARGE, ERR_AST_INVALID, ERR_NO_NOTES, ERR_UNSUPPORTED_FORMAT, REQ-FMT-01, WARN_ALS_DEVICE_AUTOMATION_SKIPPED… |
| 4 | 3. Danh mục test (77 test, 8 file) > 3.2 `midi-alp.test.js` (11) — REQ-MIDI-*, REQ-ALP-01, REQ-CMP-01 | [3-2-midi-alp-test-js-11-req-midi-req-alp-01-req.md](3-2-midi-alp-test-js-11-req-midi-req-alp-01-req.md) | 586 | REQ-ALP-01, REQ-CMP-01 |
| 5 | 3. Danh mục test (77 test, 8 file) > 3.3 `rpp.test.js` (19) — REQ-RPP-* | [3-3-rpp-test-js-19-req-rpp.md](3-3-rpp-test-js-19-req-rpp.md) | 2041 | ERR_NO_NOTES, WARN_RPP_ENVELOPES_IGNORED, WARN_RPP_ENVELOPE_SHAPE_APPROX, WARN_RPP_SRC_UNIT |
| 6 | 3. Danh mục test (77 test, 8 file) > 3.4 `dawproject.test.js` (7) — REQ-DAWP-* | [3-4-dawproject-test-js-7-req-dawp.md](3-4-dawproject-test-js-7-req-dawp.md) | 262 |  |
| 7 | 3. Danh mục test (77 test, 8 file) > 3.5 `binary.test.js` (9) — REQ-BIN-* | [3-5-binary-test-js-9-req-bin.md](3-5-binary-test-js-9-req-bin.md) | 371 |  |
| 8 | 3. Danh mục test (77 test, 8 file) > 3.5c `protools.test.js` (11, 2 tự bỏ qua khi thiếu tệp thật) — REQ-FMT-10 | [3-5c-protools-test-js-11-2-tu-bo-qua-khi-thieu-t.md](3-5c-protools-test-js-11-2-tu-bo-qua-khi-thieu-t.md) | 576 | REQ-FMT-10, WARN_PTX_TEMPO_UNKNOWN |
| 9 | 3. Danh mục test (77 test, 8 file) > 3.5b `flp.test.js` (8, 1 tự bỏ qua khi thiếu tệp thật) — REQ-FMT-08, REQ-BIN-05/06 | [3-5b-flp-test-js-8-1-tu-bo-qua-khi-thieu-tep-tha.md](3-5b-flp-test-js-8-1-tu-bo-qua-khi-thieu-tep-tha.md) | 731 | REQ-BIN-05, REQ-FMT-08, WARN_FLP_CLIPS_SKIPPED |
| 10 | 3. Danh mục test (77 test, 8 file) > 3.5c `cubase.test.js` (16: 11 tổng hợp + 5 tệp thật tự bỏ qua khi thiếu) — REQ-FMT-11, REQ-BIN-08 | [3-5c-cubase-test-js-16-11-tong-hop-5-tep-that-tu.md](3-5c-cubase-test-js-16-11-tong-hop-5-tep-that-tu.md) | 602 | REQ-BIN-08, REQ-FMT-11 |
| 11 | 3. Danh mục test (77 test, 8 file) > 3.6 `detect-bundle.test.js` (4) — REQ-CORE-02, REQ-CORE-05 | [3-6-detect-bundle-test-js-4-req-core-02-req-core.md](3-6-detect-bundle-test-js-4-req-core-02-req-core.md) | 299 | REQ-CORE-02, REQ-CORE-05 |
| 12 | 3. Danh mục test (77 test, 8 file) > 3.7 `i18n.test.js` (5) — REQ-I18N-* | [3-7-i18n-test-js-5-req-i18n.md](3-7-i18n-test-js-5-req-i18n.md) | 622 |  |
| 13 | 4. Ma trận truy vết (rút gọn) | [4-ma-tran-truy-vet-rut-gon.md](4-ma-tran-truy-vet-rut-gon.md) | 521 | REQ-ALS-02, REQ-AST-02, REQ-BIN-03, REQ-CMP-01, REQ-LIM-02, REQ-RPP-04… |
| 14 | 5. Khoảng trống kiểm thử (cần dữ liệu thật, xem SRS §6) | [5-khoang-trong-kiem-thu-can-du-lieu-that-xem-srs.md](5-khoang-trong-kiem-thu-can-du-lieu-that-xem-srs.md) | 1135 | KPI-01 |
| 15 | 6. Kiểm thử thủ công trình duyệt | [6-kiem-thu-thu-cong-trinh-duyet.md](6-kiem-thu-thu-cong-trinh-duyet.md) | 436 | ERR_NO_NOTES |
| 16 | 7. Quy ước viết test mới | [7-quy-uoc-viet-test-moi.md](7-quy-uoc-viet-test-moi.md) | 383 |  |
| 17 | 8. Tiêu chí chấp nhận | [8-tieu-chi-chap-nhan.md](8-tieu-chi-chap-nhan.md) | 189 |  |
