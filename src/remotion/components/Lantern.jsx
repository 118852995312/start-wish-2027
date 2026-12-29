import React from 'react';

// ============================================================================
// 红灯笼 —— 带金色上下盖、流苏、发光光晕与轻微摇晃
// 局部坐标：挂点为 (0, 0)，灯体中心在 (0, 94)，总长约 220。
// ============================================================================

export function LanternDefs({ id }) {
  return (
    <defs>
      <radialGradient id={`${id}-lantern-body`} cx="0.36" cy="0.3" r="0.78">
        <stop offset="0" stopColor="#ff8a5e" />
        <stop offset="0.28" stopColor="#f74a32" />
        <stop offset="0.62" stopColor="#d9221d" />
        <stop offset="0.88" stopColor="#9c1218" />
        <stop offset="1" stopColor="#6e0b11" />
      </radialGradient>
      <linearGradient id={`${id}-lantern-gold`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff3c4" />
        <stop offset="0.45" stopColor="#f6c453" />
        <stop offset="1" stopColor="#b3741a" />
      </linearGradient>
      <linearGradient id={`${id}-lantern-tassel`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe08a" />
        <stop offset="0.55" stopColor="#f0a93a" />
        <stop offset="1" stopColor="#c2331f" />
      </linearGradient>
      <radialGradient id={`${id}-lantern-glow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffb24d" stopOpacity="0.55" />
        <stop offset="0.35" stopColor="#ff7a3a" stopOpacity="0.3" />
        <stop offset="0.7" stopColor="#ff5a2a" stopOpacity="0.1" />
        <stop offset="1" stopColor="#ff5a2a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-lantern-light`} cx="0.5" cy="0.42" r="0.55">
        <stop offset="0" stopColor="#ffd27a" stopOpacity="0.75" />
        <stop offset="0.5" stopColor="#ff8a3c" stopOpacity="0.28" />
        <stop offset="1" stopColor="#ff5a2a" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

export function Lantern({
  id = 'l',
  x = 0,
  y = 0,
  s = 1,
  swing = 0,
  lit = 1,
  glow = 1,
  fu = false,
  string = 36,
  opacity = 1,
  tassel = true,
}) {
  const l = Math.max(0, Math.min(1, lit));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      {/* 光晕（不随灯笼摆动） */}
      {glow > 0 && l > 0 && (
        <circle cx="0" cy="94" r="190" fill={`url(#${id}-lantern-glow)`} opacity={l * glow} />
      )}
      <g transform={`rotate(${swing})`}>
        {/* 挂绳 */}
        <line x1="0" y1="0" x2="0" y2={string + 4} stroke="#e8b45a" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
        <circle cx="0" cy={string + 2} r="4" fill={`url(#${id}-lantern-gold)`} />

        {/* 灯体 */}
        <g transform={`translate(0 ${string + 58})`}>
          <ellipse cx="0" cy="0" rx="56" ry="58" fill={`url(#${id}-lantern-body)`} />
          {/* 竖向骨架 */}
          <path d="M -30 -50 Q -46 0 -30 50" fill="none" stroke="#7a0d12" strokeWidth="2.6" opacity="0.4" />
          <path d="M 30 -50 Q 46 0 30 50" fill="none" stroke="#7a0d12" strokeWidth="2.6" opacity="0.4" />
          <path d="M 0 -57 L 0 57" fill="none" stroke="#7a0d12" strokeWidth="2.2" opacity="0.25" />
          {/* 点亮时的内部暖光 */}
          <ellipse cx="0" cy="2" rx="44" ry="46" fill={`url(#${id}-lantern-light)`} opacity={l} />
          {/* 高光 */}
          <ellipse cx="-20" cy="-22" rx="12" ry="20" fill="#ffffff" opacity={0.16 + l * 0.16} transform="rotate(24 -20 -22)" />
          {/* 未点亮时的暗部 */}
          <ellipse cx="0" cy="0" rx="56" ry="58" fill="#1c0a14" opacity={(1 - l) * 0.5} />
          {/* 金“福” */}
          {fu && (
            <text
              x="0"
              y="17"
              textAnchor="middle"
              fontFamily="'Ma Shan Zheng','STXingkai','KaiTi',serif"
              fontSize="50"
              fill="#ffe08a"
              opacity={0.55 + l * 0.45}
            >
              福
            </text>
          )}
          {/* 上下金盖 */}
          <rect x="-24" y="-68" width="48" height="15" rx="5" fill={`url(#${id}-lantern-gold)`} />
          <rect x="-24" y="53" width="48" height="15" rx="5" fill={`url(#${id}-lantern-gold)`} />
          <rect x="-30" y="-71" width="60" height="5" rx="2.5" fill="#ffe9a8" opacity="0.8" />
        </g>

        {/* 流苏 */}
        {tassel && (
          <g transform={`translate(0 ${string + 122})`}>
            <circle cx="0" cy="0" r="7" fill={`url(#${id}-lantern-gold)`} />
            <path d="M -9 6 L 9 6 L 15 58 Q 0 68 -15 58 Z" fill={`url(#${id}-lantern-tassel)`} opacity={0.65 + l * 0.35} />
            <path d="M -3 10 L -5 58 M 3 10 L 5 58" fill="none" stroke="#a3541a" strokeWidth="1.6" opacity="0.5" />
          </g>
        )}
      </g>
    </g>
  );
}
