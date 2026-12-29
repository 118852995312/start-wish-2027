import React from 'react';
import { createRoot } from 'react-dom/client';

// 项目内置字体（SIL Open Font License，离线可用，与视频渲染使用同一套字体）
import '@fontsource/zcool-kuaile/chinese-simplified-400.css';
import '@fontsource/noto-serif-sc/chinese-simplified-600.css';
import '@fontsource/noto-serif-sc/chinese-simplified-700.css';
import '@fontsource/noto-serif-sc/chinese-simplified-900.css';
import '@fontsource/cinzel/latin-700.css';
import '@fontsource/cinzel/latin-900.css';
import '@fontsource/ma-shan-zheng/chinese-simplified-400.css';

import App from './ui/App.jsx';
import './ui/styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
