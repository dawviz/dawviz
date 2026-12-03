/** @type {import('tailwindcss').Config} */
// Màu giao diện đọc từ token CSS (src/index.css, UI-DIRECTION 5.2) nên đổi theme không cần sửa class trong component (D-52).
// Tên lớp ↔ token: page=bg, surface, raised=surface-raised, tray, line, control=line-control, line-strong, fg=text,
// muted=text-muted, faint=text-faint, accent, on-accent=accent-text, focus, selection, danger, warning, success,
// scrub-played, scrub-rest, waveform, guide. Không dùng màu Tailwind có sẵn (red-500, amber-…) trong giao diện app.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        page: v('bg'), surface: v('surface'), raised: v('surface-raised'), tray: v('tray'),
        line: v('line'), control: v('line-control'), 'line-strong': v('line-strong'),
        fg: v('text'), muted: v('text-muted'), faint: v('text-faint'),
        accent: v('accent'), 'on-accent': v('accent-text'), focus: v('focus'), selection: v('selection'),
        danger: v('danger'), warning: v('warning'), success: v('success'),
        'scrub-played': v('scrub-played'), 'scrub-rest': v('scrub-rest'), waveform: v('waveform'), guide: v('guide'),
      },
      // Một phông mono tự host cho mọi chữ của giao diện (Datamatics, D-84): JetBrains Mono, OFL, có glyph tiếng Việt.
      // Thang chữ Datamatics (D-84): nhãn và nút 11 px giãn −0,02 em (`text-xs`), chữ chính và giá trị 12 px (`text-sm`).
      fontSize: {
        xs: ['11px', { lineHeight: '16px', letterSpacing: '-0.02em' }],
        sm: ['12px', { lineHeight: '18px' }],
      },
      // Bo góc 0–2 px (Datamatics); `rounded-full` vẫn dùng cho chấm tròn.
      borderRadius: { none: '0', sm: '1px', DEFAULT: '2px', md: '2px', lg: '2px' },
      // Đổi trạng thái tức thì hoặc ≤ 90 ms (hợp đồng Datamatics): `transition` không ghi thời lượng thì 80 ms thay vì 150 ms của Tailwind.
      transitionDuration: { DEFAULT: '80ms' },
      fontFamily: { sans: ['"JetBrains Mono"', 'ui-monospace', 'monospace'], mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'] },
    },
  },
  plugins: [],
};
