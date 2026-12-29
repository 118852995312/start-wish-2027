import React from 'react';
import { rand, clamp01, easeOut, easeOut2, lerp } from '../theme.js';

// ============================================================================
// 烟花系统：多层爆炸（闪光核心 + 冲击环 + 拖尾粒子 + 散落金粉 + 上升彗尾）
// 类型：chrys 菊花 / peony 牡丹 / ring 圆环 / willow 垂柳 / double 双层 / heart 爱心 / crackle 碎金
// ============================================================================

export const PALETTES = {
  gold: { main: ['#ffd76a', '#ffb347', '#ffe9a8'], tip: '#fffbe8', glow: '#ffb347', ring: '#ffe08a' },
  red: { main: ['#ff5a4a', '#ff8a5c', '#ff3b3b'], tip: '#fff0d8', glow: '#ff5a3a', ring: '#ff7a5c' },
  redgold: { main: ['#ff4a3a', '#ffd76a', '#ff8a5c'], tip: '#fff6dc', glow: '#ff7a3a', ring: '#ffd76a' },
  orange: { main: ['#ffb347', '#ff7a45', '#ffd98a'], tip: '#fff3d6', glow: '#ff9a3c', ring: '#ffc35c' },
  pink: { main: ['#ff6a7a', '#ffd76a', '#ff9aa8'], tip: '#fff0e8', glow: '#ff6a7a', ring: '#ffb0b8' },
};

export function FireworksDefs({ id }) {
  return (
    <defs>
      <radialGradient id={`${id}-flash-warm`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
        <stop offset="0.25" stopColor="#fff3c4" stopOpacity="0.9" />
        <stop offset="0.55" stopColor="#ffb347" stopOpacity="0.4" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-flash-red`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
        <stop offset="0.25" stopColor="#ffd0b8" stopOpacity="0.85" />
        <stop offset="0.55" stopColor="#ff5a3a" stopOpacity="0.4" />
        <stop offset="1" stopColor="#ff5a3a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-glow-gold`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd76a" stopOpacity="0.42" />
        <stop offset="0.5" stopColor="#ffb347" stopOpacity="0.16" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-glow-red`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff5a4a" stopOpacity="0.42" />
        <stop offset="0.5" stopColor="#ff3b2f" stopOpacity="0.16" />
        <stop offset="1" stopColor="#ff3b2f" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-glow-orange`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff9a3c" stopOpacity="0.42" />
        <stop offset="0.5" stopColor="#ff7a35" stopOpacity="0.16" />
        <stop offset="1" stopColor="#ff7a35" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-glow-pink`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff6a7a" stopOpacity="0.42" />
        <stop offset="0.5" stopColor="#ff5a6a" stopOpacity="0.16" />
        <stop offset="1" stopColor="#ff5a6a" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function particlesOf(b) {
  const n = b.count || 46;
  const type = b.type || 'chrys';
  const out = [];
  for (let i = 0; i < n; i++) {
    let angle;
    let radFactor;
    let sizeMul = 1;
    if (type === 'heart') {
      const t = (i / n) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - 3.4;
      angle = Math.atan2(hy, hx);
      radFactor = Math.sqrt(hx * hx + hy * hy) / 13.8;
    } else if (type === 'ring') {
      angle = (i / n) * Math.PI * 2 + (b.rot || 0);
      radFactor = 1;
    } else if (type === 'double') {
      const inner = i < Math.floor(n * 0.42);
      angle = (i / n) * Math.PI * 2 * 1.618 + (b.rot || 0) + rand(b.seed + i) * 0.45;
      radFactor = inner ? 0.46 + rand(b.seed + i + 50) * 0.12 : 0.88 + rand(b.seed + i + 50) * 0.16;
      sizeMul = inner ? 0.82 : 1;
    } else if (type === 'willow') {
      angle = (i / n) * Math.PI * 2 + (b.rot || 0) + (rand(b.seed + i) - 0.5) * 0.16;
      radFactor = 0.68 + rand(b.seed + i + 50) * 0.32;
    } else if (type === 'crackle') {
      angle = rand(b.seed + i) * Math.PI * 2;
      radFactor = 0.25 + rand(b.seed + i + 50) * 0.75;
    } else {
      angle = (i / n) * Math.PI * 2 + (b.rot || 0) + (rand(b.seed + i) - 0.5) * 0.36;
      radFactor = 0.76 + rand(b.seed + i + 50) * 0.28;
    }
    out.push({ angle, radFactor, sizeMul, jitter: rand(b.seed + i + 90) });
  }
  return out;
}

function posAt(p, age, b, expand, gravity) {
  const e = easeOut(clamp01(age / expand));
  const d = b.r * p.radFactor * e;
  const drop = gravity * Math.pow(Math.max(0, age - expand * 0.3), 2) * 0.5;
  return [b.x + Math.cos(p.angle) * d, b.y + Math.sin(p.angle) * d + drop];
}

export function Firework({ id = 'fw', b, frame }) {
  const type = b.type || 'chrys';
  const pal = PALETTES[b.pal || 'gold'];
  const life = b.life || (type === 'willow' ? 92 : type === 'crackle' ? 34 : 64);
  const expand = b.expand || (type === 'willow' ? 20 : 14);
  const gravity = b.gravity ?? (type === 'willow' ? 0.16 : 0.1);
  const trail = b.trail || (type === 'peony' ? 3 : type === 'willow' ? 7 : 5);
  const w = b.w || 4.2;
  const age = frame - b.start;

  // 上升彗尾
  const rise = b.rise || 0;
  if (rise > 0 && age < 0 && age >= -rise) {
    const t = (age + rise) / rise;
    const fromY = b.y + (b.riseFrom || 460);
    const y = lerp(fromY, b.y, easeOut2(t));
    const x = b.x + Math.sin(t * 9 + b.seed) * 14 * (1 - t);
    const dots = [];
    for (let k = 1; k <= 6; k++) {
      const tt = Math.max(0, t - k * 0.055);
      const yy = lerp(fromY, b.y, easeOut2(tt)) + k * 3;
      dots.push(<circle key={k} cx={b.x + Math.sin(tt * 9 + b.seed) * 14 * (1 - tt)} cy={yy} r={5 - k * 0.6} fill="#ffe08a" opacity={0.75 * (1 - k / 7)} />);
    }
    return (
      <g>
        {dots}
        <circle cx={x} cy={y} r="9" fill={`url(#${id}-golddot)`} />
        <circle cx={x} cy={y} r="3.6" fill="#fffbe8" />
      </g>
    );
  }

  if (age < 0 || age > life) return null;
  const fade = age < life * 0.48 ? 1 : Math.pow(clamp01(1 - (age - life * 0.48) / (life * 0.52)), 1.35);
  const parts = particlesOf(b);
  const coreOp = clamp01(1 - age / 11);

  const nodes = [];
  // 光晕
  const glowSize = b.r * 1.25 * (0.5 + 0.5 * easeOut(clamp01(age / expand)));
  nodes.push(<circle key="glow" cx={b.x} cy={b.y} r={glowSize} fill={`url(#${id}-glow-${b.pal === 'redgold' ? 'red' : b.pal})`} opacity={fade * 0.9} />);

  // 冲击环
  if (age < 26 && type !== 'crackle') {
    const rt = clamp01(age / 22);
    const rr = b.r * 1.04 * easeOut(rt);
    nodes.push(
      <circle key="ring" cx={b.x} cy={b.y} r={rr} fill="none" stroke={pal.ring} strokeWidth={7 * (1 - rt) + 1} opacity={0.5 * (1 - rt)} />
    );
  }

  // 拖尾粒子
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    const [x, y] = posAt(p, age, b, expand, gravity);
    const prevAge = Math.max(0, age - trail);
    const [px, py] = posAt(p, prevAge, b, expand, gravity);
    const taper = Math.pow(clamp01(1 - age / life), 0.55);
    const twinkle = age > life * 0.55 ? 0.55 + 0.45 * Math.abs(Math.sin(age * 0.75 + i * 2.3)) : 1;
    const op = fade * twinkle;
    const col = pal.main[Math.floor(p.jitter * pal.main.length) % pal.main.length];
    const width = Math.max(0.7, w * p.sizeMul * taper);
    nodes.push(
      <g key={i} opacity={op}>
        <line x1={px} y1={py} x2={x} y2={y} stroke={col} strokeWidth={width * 0.85} strokeLinecap="round" />
        <circle cx={x} cy={y} r={width * 0.95} fill={pal.tip} />
        <circle cx={x} cy={y} r={width * 1.9} fill={col} opacity="0.22" />
      </g>
    );
  }

  // 散落金粉
  const sparks = type === 'crackle' ? 8 : 16;
  for (let s = 0; s < sparks; s++) {
    const a = rand(b.seed + 700 + s) * Math.PI * 2;
    const d = b.r * (0.35 + rand(b.seed + 800 + s) * 0.85) * easeOut(clamp01(age / (expand * 1.25)));
    const drop = 0.05 * Math.pow(Math.max(0, age - expand), 2) * (0.4 + rand(b.seed + 900 + s));
    const sx = b.x + Math.cos(a) * d;
    const sy = b.y + Math.sin(a) * d + drop;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(age * 0.42 + s * 1.9));
    const sr = 1.6 + rand(b.seed + 1000 + s) * 2.2;
    nodes.push(<circle key={`s${s}`} cx={sx} cy={sy} r={sr * 2.4} fill={`url(#${id}-golddot)`} opacity={fade * tw * 0.9} />);
  }

  // 核心闪光
  if (coreOp > 0) {
    const isRed = b.pal === 'red' || b.pal === 'redgold' || b.pal === 'pink';
    const fr = b.r * (0.42 + 0.3 * easeOut(clamp01(age / 9)));
    nodes.push(<circle key="flash" cx={b.x} cy={b.y} r={fr} fill={`url(#${id}-${isRed ? 'flash-red' : 'flash-warm'})`} opacity={coreOp} />);
    nodes.push(<circle key="flash2" cx={b.x} cy={b.y} r={18 + age * 2.2} fill="#ffffff" opacity={coreOp * 0.9} />);
  }

  return <g>{nodes}</g>;
}

export function Fireworks({ id = 'fw', bursts, frame }) {
  return (
    <g>
      {bursts.map((b, i) => (
        <Firework key={i} id={id} b={b} frame={frame} />
      ))}
    </g>
  );
}
