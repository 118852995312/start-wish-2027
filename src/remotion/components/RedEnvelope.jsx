import React from 'react';
import { FONT } from '../theme.js';

// ============================================================================
// 中国红红包 —— 金色纹样、祥云、小羊金徽、可翻开的封口与金光
// 局部坐标：300 × 430，原点在红包左上角，顶部中心为 (150, 0)
// ============================================================================

export function EnvelopeDefs({ id }) {
  return (
    <defs>
      <linearGradient id={`${id}-envBody`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff6e4a" />
        <stop offset="0.28" stopColor="#e8351f" />
        <stop offset="0.68" stopColor="#c01e1b" />
        <stop offset="1" stopColor="#8a1014" />
      </linearGradient>
      <linearGradient id={`${id}-envFlap`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff8058" />
        <stop offset="0.45" stopColor="#ee3d27" />
        <stop offset="1" stopColor="#c4201c" />
      </linearGradient>
      <linearGradient id={`${id}-envGold`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff8dc" />
        <stop offset="0.45" stopColor="#ffd264" />
        <stop offset="1" stopColor="#c98a2e" />
      </linearGradient>
      <radialGradient id={`${id}-envSeal`} cx="0.36" cy="0.28" r="0.82">
        <stop offset="0" stopColor="#fffbe0" />
        <stop offset="0.4" stopColor="#ffe08a" />
        <stop offset="0.78" stopColor="#e8a834" />
        <stop offset="1" stopColor="#a86a16" />
      </radialGradient>
      <radialGradient id={`${id}-envLight`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fffdf0" stopOpacity="1" />
        <stop offset="0.3" stopColor="#ffe9a8" stopOpacity="0.85" />
        <stop offset="0.65" stopColor="#ffc35c" stopOpacity="0.35" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-envRay`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#fffbe6" stopOpacity="0.95" />
        <stop offset="0.5" stopColor="#ffe08a" stopOpacity="0.5" />
        <stop offset="1" stopColor="#ffc35c" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

// 小羊金徽（金色线描的小羊头，放在红包正中）
function LambEmblem({ id }) {
  return (
    <g>
      <circle r="62" fill="#8f1216" stroke={`url(#${id}-envGold)`} strokeWidth="5" />
      <circle r="53" fill="none" stroke="#ffd76a" strokeWidth="2" opacity="0.55" />
      <g transform="translate(0 6)">
        {/* 耳朵 */}
        <ellipse cx="-36" cy="-10" rx="20" ry="10" fill={`url(#${id}-envGold)`} transform="rotate(-24 -36 -10)" />
        <ellipse cx="36" cy="-10" rx="20" ry="10" fill={`url(#${id}-envGold)`} transform="rotate(24 36 -10)" />
        {/* 羊毛 */}
        <circle cx="-15" cy="-28" r="14" fill={`url(#${id}-envGold)`} />
        <circle cx="15" cy="-28" r="14" fill={`url(#${id}-envGold)`} />
        <circle cx="0" cy="-34" r="15" fill={`url(#${id}-envGold)`} />
        <circle cx="0" cy="-6" r="33" fill={`url(#${id}-envGold)`} />
        {/* 脸蛋 */}
        <ellipse cx="0" cy="6" rx="22" ry="19" fill="#a3171a" />
        <circle cx="-9" cy="2" r="4" fill={`url(#${id}-envGold)`} />
        <circle cx="9" cy="2" r="4" fill={`url(#${id}-envGold)`} />
        <ellipse cx="0" cy="13" rx="4" ry="3" fill="#ffd76a" />
        {/* 围巾 */}
        <path d="M -22 20 Q 0 30 22 20 L 22 27 Q 0 38 -22 27 Z" fill={`url(#${id}-envGold)`} />
        <circle cx="0" cy="33" r="5" fill={`url(#${id}-envGold)`} />
      </g>
    </g>
  );
}

// 金色祥云小纹
function EnvCloud({ x, y, s = 1, flip = false, color = '#ffd76a', opacity = 0.8 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={opacity} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round">
      <path d="M -30 6 Q -30 -10 -14 -10 Q -12 -26 8 -24 Q 22 -22 22 -8 Q 36 -6 34 6 Q 32 14 20 12 L -18 12 Q -30 12 -30 6 Z" />
      <path d="M -12 4 Q -8 -4 2 -3 Q 10 -2 8 6" />
    </g>
  );
}

export function RedEnvelope({
  id = 'env',
  x = 540,
  y = 400,
  s = 1,
  rot = 0,
  flap = 1,
  open = 0,
  glow = 0,
  opacity = 1,
}) {
  const flipped = flap < 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-150 0)`} opacity={opacity}>
      {/* 外部光晕 */}
      {glow > 0 && <ellipse cx="150" cy="215" rx="330" ry="360" fill={`url(#${id}-envLight)`} opacity={glow * 0.75} />}

      {/* 打开的袋口内光 */}
      {open > 0 && <ellipse cx="150" cy="150" rx={190 * open + 40} ry={120 * open + 30} fill={`url(#${id}-envLight)`} opacity={open} />}

      {/* 袋身 */}
      <rect x="0" y="0" width="300" height="430" rx="22" fill={`url(#${id}-envBody)`} />
      {/* 袋口暗部（翻开后可见） */}
      <rect x="10" y="10" width="280" height="418" rx="16" fill="#5a0a0e" opacity={0.85 * Math.max(0, open)} />
      <rect x="10" y="10" width="280" height="160" rx="16" fill={`url(#${id}-envLight)`} opacity={open * 0.9} />

      {/* 纸面光泽 */}
      <path d="M 30 0 L 120 0 L 40 430 L 0 430 L 0 60 Z" fill="#ffffff" opacity="0.07" />
      <path d="M 190 0 L 230 0 L 150 430 L 110 430 Z" fill="#ffffff" opacity="0.05" />

      {/* 金色边框 */}
      <rect x="13" y="13" width="274" height="404" rx="14" fill="none" stroke={`url(#${id}-envGold)`} strokeWidth="4" />
      <rect x="22" y="22" width="256" height="386" rx="9" fill="none" stroke="#ffd76a" strokeWidth="1.6" opacity="0.5" />

      {/* 四角祥云 */}
      <EnvCloud x={48} y={404} s={0.72} opacity={0.85} />
      <EnvCloud x={252} y={404} s={0.72} flip opacity={0.85} />
      <EnvCloud x={46} y={206} s={0.6} opacity={0.7} />
      <EnvCloud x={254} y={206} s={0.6} flip opacity={0.7} />

      {/* 小羊金徽 */}
      <g transform="translate(150 300) scale(1.08)">
        <LambEmblem id={id} />
      </g>

      {/* 底部年份 */}
      <text x="150" y="404" textAnchor="middle" fontFamily={FONT.num} fontWeight="900" fontSize="26" fill="#ffe08a" letterSpacing="6">
        2027
      </text>

      {/* 封口翻盖（绕顶边翻转） */}
      <g transform={`translate(150 0) scale(1 ${flap}) translate(-150 0)`}>
        <path d="M 0 22 Q 0 0 22 0 L 278 0 Q 300 0 300 22 L 300 148 Q 150 212 0 148 Z" fill={flipped ? '#8f1216' : `url(#${id}-envFlap)`} />
        {flipped ? (
          <>
            <path d="M 14 18 L 286 18 L 286 138 Q 150 192 14 138 Z" fill={`url(#${id}-envGold)`} opacity="0.92" />
            <path d="M 14 18 L 286 18 L 286 138 Q 150 192 14 138 Z" fill="none" stroke="#b3741a" strokeWidth="3" opacity="0.6" />
            <path d="M 40 60 Q 150 110 260 60" fill="none" stroke="#e2a132" strokeWidth="5" opacity="0.6" />
          </>
        ) : (
          <>
            <path d="M 0 148 Q 150 212 300 148" fill="none" stroke={`url(#${id}-envGold)`} strokeWidth="5" />
            <path d="M 18 22 L 282 22" stroke="#ffd76a" strokeWidth="2" opacity="0.45" />
            <EnvCloud x={64} y={62} s={0.66} opacity={0.85} />
            <EnvCloud x={236} y={62} s={0.66} flip opacity={0.85} />
            <path d="M 96 48 Q 150 76 204 48" fill="none" stroke="#ffd76a" strokeWidth="3" opacity="0.5" strokeLinecap="round" />
            {/* 金色封印“福” */}
            <circle cx="150" cy="152" r="40" fill={`url(#${id}-envSeal)`} stroke="#8a5214" strokeWidth="3" />
            <circle cx="150" cy="152" r="32" fill="none" stroke="#b3741a" strokeWidth="2" opacity="0.7" />
            <text x="150" y="170" textAnchor="middle" fontFamily={FONT.serif} fontWeight="900" fontSize="46" fill="#b81c1a">
              福
            </text>
            <ellipse cx="136" cy="136" rx="10" ry="6" fill="#ffffff" opacity="0.5" transform="rotate(-30 136 136)" />
          </>
        )}
      </g>
    </g>
  );
}

// 红包打开时向上喷薄的金色光束
export function EnvelopeRays({ id = 'env', x = 540, y = 560, open = 0, frame = 0, s = 1 }) {
  if (open <= 0) return null;
  const rays = [];
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = -90 + (i - (n - 1) / 2) * 13 + Math.sin(frame * 0.12 + i) * 3;
    const len = (380 + (i % 3) * 110) * (0.5 + 0.5 * open) * s;
    const wdt = 5 + (i % 4) * 3;
    const rad = (a * Math.PI) / 180;
    const x2 = x + Math.cos(rad) * len;
    const y2 = y + Math.sin(rad) * len;
    const nx = -Math.sin(rad);
    const ny = Math.cos(rad);
    rays.push(
      <path
        key={i}
        d={`M ${x + nx * 4} ${y + ny * 4} L ${x2 + nx * wdt} ${y2 + ny * wdt} L ${x2 - nx * wdt} ${y2 - ny * wdt} L ${x - nx * 4} ${y - ny * 4} Z`}
        fill={`url(#${id}-envRay)`}
        opacity={open * (0.5 + 0.3 * Math.sin(frame * 0.2 + i * 1.7))}
      />
    );
  }
  return (
    <g>
      <circle cx={x} cy={y} r={300 * s * (0.5 + 0.5 * open)} fill={`url(#${id}-envLight)`} opacity={open * 0.9} />
      {rays}
    </g>
  );
}
