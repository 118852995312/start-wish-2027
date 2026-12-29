// 《小羊的新年奇幻夜》—— 全局配色、字体与确定性动画工具
// 所有随机都来自 sin 哈希，保证 Remotion 逐帧渲染结果完全可复现。

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const TOTAL_FRAMES = 870; // 29s（前 27 秒为原时间轴 810 帧 + 最后 2 秒延长祝福信展示）

export const C = {
  red: {
    bright: '#ff5a3c',
    hot: '#ff3b2f',
    main: '#e02b20',
    deep: '#a3151a',
    dark: '#5e0a0e',
    ink: '#2b0508',
  },
  gold: {
    white: '#fffbe8',
    light: '#fff3c4',
    soft: '#ffe08a',
    main: '#f6c453',
    deep: '#d99a2b',
    dark: '#a06a1a',
    brown: '#5c3708',
  },
  cream: {
    white: '#fffaf0',
    warm: '#fff1d6',
    shade: '#f0d8b4',
    shadow: '#d2b088',
  },
  night: {
    top: '#040a1e',
    mid: '#0b1a45',
    low: '#1b2a66',
    violet: '#3a2c70',
    glow: '#5b3760',
  },
  snow: {
    white: '#f6f9ff',
    light: '#dde8ff',
    mid: '#b8c9f1',
    shade: '#8599d1',
    deep: '#5c70aa',
  },
};

export const FONT = {
  display: "'ZCOOL KuaiLe', 'Noto Serif SC', 'Microsoft YaHei', sans-serif",
  serif: "'Noto Serif SC', 'Songti SC', 'SimSun', serif",
  brush: "'Ma Shan Zheng', 'STXingkai', 'KaiTi', serif",
  num: "'Cinzel', 'Times New Roman', serif",
};

// ---------- 数学 / 插值 ----------
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (f, a, b) => clamp01((f - a) / (b - a));
export const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeOut2 = (t) => 1 - Math.pow(1 - clamp01(t), 2);
export const easeIn = (t) => Math.pow(clamp01(t), 3);
export const easeIn2 = (t) => Math.pow(clamp01(t), 2);
export const easeInOut = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (t, s = 1.70158) => {
  const x = clamp01(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};
export const easeOutQuint = (t) => 1 - Math.pow(1 - clamp01(t), 5);

// 0 → 1 → 0 的包络：a 开始淡入，b 完全显示，c 开始淡出，d 完全消失
export const envelope = (f, a, b, c, d) => {
  if (f <= a || f >= d) return 0;
  if (f < b) return easeOut2(prog(f, a, b));
  if (f <= c) return 1;
  return 1 - easeIn2(prog(f, c, d));
};

// 行走位移进度 0..1：先匀加速（acc 帧）→ 匀速 → 匀减速停下（dec 帧）。
// 速度曲线连续，起步和停下都是自然的，不会突然启停。
export const walkProgress = (f, start, end, acc = 16, dec = 16) => {
  const T = end - start;
  const t = f - start;
  if (t <= 0) return 0;
  if (t >= T) return 1;
  const vmax = 1 / (T - acc / 2 - dec / 2);
  if (t < acc) return (0.5 * vmax * t * t) / acc;
  if (t < T - dec) return vmax * (acc / 2 + (t - acc));
  const td = T - t;
  return 1 - (0.5 * vmax * td * td) / dec;
};

// ---------- 确定性随机 ----------
export const rand = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const rand2 = (a, b) => rand(a * 57.31 + b * 131.7 + 17.3);
export const randRange = (n, lo, hi) => lo + rand(n) * (hi - lo);

// ---------- 镜头震动：触发后按指数衰减 ----------
export const shake = (t, amp, decay = 6, freq = 2.2) => {
  if (t < 0) return { x: 0, y: 0 };
  const d = Math.exp(-t / decay) * amp;
  return { x: d * Math.sin(t * freq + 0.3), y: d * Math.cos(t * freq * 1.31 + 1.1) };
};
export const addShake = (...arr) => arr.reduce((a, s) => ({ x: a.x + s.x, y: a.y + s.y }), { x: 0, y: 0 });

// ---------- 颜色 ----------
const hex2rgb = (h) => {
  const v = h.replace('#', '');
  const n = parseInt(v.length === 3 ? v.split('').map((c) => c + c).join('') : v, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const mixHex = (a, b, t) => {
  const [r1, g1, b1] = hex2rgb(a);
  const [r2, g2, b2] = hex2rgb(b);
  const k = clamp01(t);
  const to = (v) => Math.round(v).toString(16).padStart(2, '0');
  return `#${to(lerp(r1, r2, k))}${to(lerp(g1, g2, k))}${to(lerp(b1, b2, k))}`;
};
export const rgba = (hex, a) => {
  const [r, g, b] = hex2rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};

// ---------- 文本自适应字号 ----------
export const nameFontSize = (text, max = 116, min = 46, maxWidth = 860) => {
  const n = Math.max(1, [...text].length);
  return Math.max(min, Math.min(max, Math.floor(maxWidth / n)));
};
export const blessingFontSize = (text, maxWidth = 850) => {
  const n = Math.max(1, [...text].length);
  if (n <= 20) return Math.max(40, Math.min(56, Math.floor(maxWidth / n) - 2)); // 单行排下
  if (n <= 34) return 44; // 约两行
  if (n <= 52) return 40; // 约三行
  if (n <= 72) return 36; // 约四行
  return 32; // 100 字约四行
};
