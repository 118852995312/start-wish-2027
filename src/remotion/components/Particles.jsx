import React from 'react';
import { W, H, rand, rand2 } from '../theme.js';

// ============================================================================
// 粒子系统：星星、雪花、金色浮尘、散景光斑 —— 全部确定性生成
// ============================================================================

export function ParticleDefs({ id }) {
  return (
    <defs>
      <radialGradient id={`${id}-flake`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
        <stop offset="0.45" stopColor="#eaf2ff" stopOpacity="0.7" />
        <stop offset="1" stopColor="#dbe8ff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-golddot`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fffbe8" stopOpacity="1" />
        <stop offset="0.3" stopColor="#ffd76a" stopOpacity="0.92" />
        <stop offset="0.62" stopColor="#ffb347" stopOpacity="0.36" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-golddot-soft`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
        <stop offset="0.4" stopColor="#ffd76a" stopOpacity="0.55" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-bokeh-gold`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd98a" stopOpacity="0.42" />
        <stop offset="0.7" stopColor="#ffc35c" stopOpacity="0.26" />
        <stop offset="0.86" stopColor="#ffb347" stopOpacity="0.4" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-bokeh-red`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff8a5c" stopOpacity="0.36" />
        <stop offset="0.72" stopColor="#ff4a2f" stopOpacity="0.22" />
        <stop offset="0.87" stopColor="#ff6a45" stopOpacity="0.34" />
        <stop offset="1" stopColor="#ff6a45" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-bokeh-white`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff6e0" stopOpacity="0.34" />
        <stop offset="0.75" stopColor="#ffe9c4" stopOpacity="0.18" />
        <stop offset="0.9" stopColor="#fff1d6" stopOpacity="0.26" />
        <stop offset="1" stopColor="#fff1d6" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

// 星空：小星点 + 少量十字闪星
export function Stars({ frame = 0, count = 90, seed = 1, yMax = 1100, twinkle = 0.06, opacity = 1 }) {
  const nodes = [];
  for (let i = 0; i < count; i++) {
    const x = rand(seed + i) * W;
    const y = Math.pow(rand(seed + i + 200), 1.25) * yMax;
    const r = 0.9 + Math.pow(rand(seed + i + 400), 2.4) * 2.6;
    const ph = rand(seed + i + 600) * 6.283;
    const sp = 0.55 + rand(seed + i + 800) * 1.1;
    const tw = 0.42 + 0.58 * Math.abs(Math.sin(frame * twinkle * sp + ph));
    const warm = rand(seed + i + 1000);
    const fill = warm > 0.72 ? '#ffe9b8' : warm > 0.4 ? '#ffffff' : '#cfe0ff';
    nodes.push(<circle key={i} cx={x} cy={y} r={r} fill={fill} opacity={tw * 0.85} />);
  }
  // 6 颗十字闪星
  for (let j = 0; j < 6; j++) {
    const x = 60 + rand(seed + 3000 + j) * (W - 120);
    const y = 60 + rand(seed + 3100 + j) * (yMax * 0.62);
    const s = 7 + rand(seed + 3200 + j) * 9;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame * twinkle * 1.3 + j * 1.7));
    nodes.push(
      <g key={`sp${j}`} transform={`translate(${x} ${y}) scale(${s})`} opacity={tw}>
        <path d="M 0 -1.6 L 0.32 -0.32 L 1.6 0 L 0.32 0.32 L 0 1.6 L -0.32 0.32 L -1.6 0 L -0.32 -0.32 Z" fill="#fff6d8" />
        <circle r="0.42" fill="#ffffff" />
      </g>
    );
  }
  return <g opacity={opacity}>{nodes}</g>;
}

// 雪花：far 为实心小点，near 为柔边大雪花
export function Snow({
  id = 'p',
  frame = 0,
  count = 70,
  seed = 7,
  speed = 2.2,
  size = 3,
  opacity = 0.85,
  near = false,
  x0 = -80,
  y0 = -100,
  w = W + 160,
  h = H + 220,
  wind = 0,
}) {
  const nodes = [];
  for (let i = 0; i < count; i++) {
    const baseX = x0 + rand(seed + i) * w;
    const sp = 0.5 + rand(seed + i + 500) * 0.95;
    const ph = rand(seed + i + 900) * 6.283;
    const drift = Math.sin(frame * 0.02 * sp + ph) * (near ? 34 : 16 + rand(seed + i + 700) * 20) + frame * wind;
    const x = ((baseX + drift - x0) % w + w) % w + x0;
    const fall = rand(seed + i + 300) * h + frame * speed * sp;
    const y = y0 + (((fall - y0) % h) + h) % h;
    const r = near ? 6 + rand(seed + i + 600) * 9 : size * (0.45 + rand(seed + i + 400) * 0.95);
    const op = opacity * (0.4 + rand(seed + i + 800) * 0.6);
    nodes.push(
      near ? (
        <circle key={i} cx={x} cy={y} r={r} fill={`url(#${id}-flake)`} opacity={op * 0.85} />
      ) : (
        <circle key={i} cx={x} cy={y} r={r} fill="#eef4ff" opacity={op} />
      )
    );
  }
  return <g>{nodes}</g>;
}

// 金色浮尘：缓缓上升的金色光点
export function GoldDust({
  id = 'p',
  frame = 0,
  count = 36,
  seed = 11,
  x0 = -40,
  y0 = -60,
  w = W + 80,
  h = H + 160,
  rise = 1.3,
  size = 1,
  opacity = 1,
  soft = false,
}) {
  const nodes = [];
  for (let i = 0; i < count; i++) {
    const bx = x0 + rand(seed + i) * w;
    const sp = 0.45 + rand(seed + i + 100) * 0.9;
    const ph = rand(seed + i + 200) * 6.283;
    const x = bx + Math.sin(frame * 0.028 * sp + ph) * 34;
    const up = rand(seed + i + 300) * h + frame * rise * sp;
    const y = y0 + ((((up - y0) % h) + h) % h);
    const r = (2.2 + rand(seed + i + 400) * 5.5) * size;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.09 * sp + ph));
    nodes.push(
      <circle
        key={i}
        cx={x}
        cy={y}
        r={r}
        fill={`url(#${id}-${soft ? 'golddot-soft' : 'golddot'})`}
        opacity={opacity * tw}
      />
    );
  }
  return <g>{nodes}</g>;
}

// 散景光斑（用于红色梦幻背景）
export function Bokeh({ id = 'p', frame = 0, count = 16, seed = 21, size = 1, speed = 0.5, opacity = 1, x0 = -100, y0 = -100, w = W + 200, h = H + 200 }) {
  const nodes = [];
  const kinds = ['gold', 'red', 'white'];
  for (let i = 0; i < count; i++) {
    const bx = x0 + rand(seed + i) * w;
    const by = y0 + rand(seed + i + 100) * h;
    const sp = 0.4 + rand(seed + i + 200) * 0.8;
    const ph = rand(seed + i + 300) * 6.283;
    const x = bx + Math.sin(frame * 0.012 * sp + ph) * 46;
    const y = by + Math.cos(frame * 0.009 * sp + ph * 1.3) * 36 - ((frame * speed * sp) % 160);
    const r = (42 + rand(seed + i + 400) * 96) * size;
    const kind = kinds[Math.floor(rand(seed + i + 500) * 3) % 3];
    const op = (0.35 + 0.5 * Math.abs(Math.sin(frame * 0.03 * sp + ph))) * opacity;
    nodes.push(<circle key={i} cx={x} cy={y} r={r} fill={`url(#${id}-bokeh-${kind})`} opacity={op} />);
  }
  return <g>{nodes}</g>;
}
