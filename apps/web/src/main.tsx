// Điểm vào của ứng dụng web: dựng React root với I18nProvider.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nProvider } from './i18n/I18nProvider.tsx';
import { App } from './App.tsx';
// Phông giao diện tự host (CSP chỉ cho font-src 'self'; D-84): JetBrains Mono 400 và 700, mọi bộ chữ (có tiếng Việt),
// trình duyệt chỉ tải bộ chữ cần theo unicode-range.
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode><I18nProvider><App /></I18nProvider></StrictMode>,
);
