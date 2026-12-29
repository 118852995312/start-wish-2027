import React from 'react';
import { rand, clamp01, FONT } from '../theme.js';
import { Lantern } from './Lantern.jsx';

// ============================================================================
// 童话小镇：远景房屋群、远景钟楼、雪顶小屋、灯笼串、中国结、松树、雪堆
// ============================================================================

export function TownDefs({ id }) {
  return (
    <defs>
      <linearGradient id={`${id}-wallA`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4a4f96" />
        <stop offset="0.55" stopColor="#2d3272" />
        <stop offset="1" stopColor="#1c2054" />
      </linearGradient>
      <linearGradient id={`${id}-wallB`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#553c7a" />
        <stop offset="0.55" stopColor="#352659" />
        <stop offset="1" stopColor="#21183f" />
      </linearGradient>
      <linearGradient id={`${id}-wallC`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4f456f" />
        <stop offset="0.55" stopColor="#332a55" />
        <stop offset="1" stopColor="#201a3c" />
      </linearGradient>
      <linearGradient id={`${id}-roof`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3d4790" />
        <stop offset="1" stopColor="#222a63" />
      </linearGradient>
      <linearGradient id={`${id}-snowRoof`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.5" stopColor="#e6efff" />
        <stop offset="1" stopColor="#b9c9f0" />
      </linearGradient>
      <linearGradient id={`${id}-window`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff6cf" />
        <stop offset="0.5" stopColor="#ffc75e" />
        <stop offset="1" stopColor="#ff9a3a" />
      </linearGradient>
      <radialGradient id={`${id}-windowGlow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffc45c" stopOpacity="0.6" />
        <stop offset="0.45" stopColor="#ff9a3c" stopOpacity="0.28" />
        <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-door`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d83a28" />
        <stop offset="0.6" stopColor="#a31c1c" />
        <stop offset="1" stopColor="#6e0f14" />
      </linearGradient>
      <linearGradient id={`${id}-snowBank`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f2f7ff" />
        <stop offset="0.45" stopColor="#cfdcf8" />
        <stop offset="1" stopColor="#93a7dc" />
      </linearGradient>
      <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9fb2e4" />
        <stop offset="0.3" stopColor="#8499d2" />
        <stop offset="0.7" stopColor="#6c81bd" />
        <stop offset="1" stopColor="#566aa6" />
      </linearGradient>
      <linearGradient id={`${id}-farHouse`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#243472" />
        <stop offset="1" stopColor="#182252" />
      </linearGradient>
      <linearGradient id={`${id}-farRoof`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e8f0ff" />
        <stop offset="1" stopColor="#9db1e2" />
      </linearGradient>
      <radialGradient id={`${id}-farGlow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffcf72" stopOpacity="0.75" />
        <stop offset="0.5" stopColor="#ff9a3c" stopOpacity="0.3" />
        <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-warmPool`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffc670" stopOpacity="0.5" />
        <stop offset="0.5" stopColor="#ff9a4a" stopOpacity="0.2" />
        <stop offset="1" stopColor="#ff9a4a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-smoke`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#cdd8f5" stopOpacity="0.34" />
        <stop offset="1" stopColor="#cdd8f5" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-knot`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff5a3c" />
        <stop offset="0.55" stopColor="#d4221c" />
        <stop offset="1" stopColor="#8a1013" />
      </linearGradient>
      <linearGradient id={`${id}-pine`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1a5158" />
        <stop offset="1" stopColor="#0c2a38" />
      </linearGradient>
      <linearGradient id={`${id}-hills`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2c3d7e" />
        <stop offset="1" stopColor="#18255a" />
      </linearGradient>
      <linearGradient id={`${id}-hillsFar`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a4a92" />
        <stop offset="1" stopColor="#243070" />
      </linearGradient>
      <linearGradient id={`${id}-post`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3a1418" />
        <stop offset="0.35" stopColor="#a8302a" />
        <stop offset="0.6" stopColor="#7a1c1c" />
        <stop offset="1" stopColor="#2e0e12" />
      </linearGradient>
    </defs>
  );
}

// ---------------------------------------------------------------------------
// 雪顶小屋（正面立面，局部坐标：墙面左上角 (0,0)，宽 w 高 h，屋顶在 y<0）
// ---------------------------------------------------------------------------
export function House({
  id,
  x,
  y,
  w,
  h,
  roofH = 120,
  seed = 1,
  frame = 0,
  litAt = 0,
  lit = 1,
  variant = 0,
  chimney = false,
  door = true,
  doorLantern = false,
  eaveLanterns = false,
}) {
  const wallFill = [`url(#${id}-wallA)`, `url(#${id}-wallB)`, `url(#${id}-wallC)`][variant % 3];
  const ww = Math.min(74, w * 0.24);
  const wh = ww * 1.22;
  const winTop = Math.min(h * 0.16, 60);
  const winCount = w > 300 ? 3 : 2;
  const wins = [];
  for (let k = 0; k < winCount; k++) {
    const cx = winCount === 2 ? w * (k === 0 ? 0.28 : 0.72) : w * [0.22, 0.5, 0.78][k];
    wins.push({ cx, cy: winTop + wh / 2 });
  }
  const doorW = Math.min(96, w * 0.26);
  const doorH = Math.min(170, h * 0.46);
  const doorX = w * 0.5 - doorW / 2;
  const doorY = h - doorH;
  const icicles = [];
  const nIc = Math.round(w / 46);
  for (let i = 0; i < nIc; i++) {
    const ix = -18 + ((i + 0.5) / nIc) * (w + 36);
    const il = 10 + rand(seed + 400 + i) * 20;
    icicles.push(<path key={i} d={`M ${ix - 5} 4 L ${ix + 5} 4 L ${ix} ${4 + il} Z`} fill="#d5e3ff" opacity="0.85" />);
  }
  // 屋檐悬挂灯笼：沿屋檐均匀排布，房子越大灯笼越大（远处小、近处大）
  const eave = [];
  if (eaveLanterns) {
    const n = w >= 400 ? 3 : 2;
    const ls = Math.max(0.3, Math.min(0.52, w / 900));
    for (let k = 0; k < n; k++) {
      const lx = (w * (k + 1)) / (n + 1);
      const on = clamp01((frame - (litAt + 8 + k * 5)) / 9) * lit;
      eave.push(
        <Lantern
          key={`eave${k}`}
          id={id}
          x={lx}
          y={12}
          s={ls}
          swing={Math.sin(frame * 0.07 + seed + k * 1.6) * 6}
          lit={on}
          string={14}
        />
      );
    }
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* 屋顶 */}
      <path d={`M -26 6 L ${w * 0.5} ${-roofH} L ${w + 26} 6 Z`} fill={`url(#${id}-roof)`} />
      {/* 屋顶积雪 */}
      <path
        d={`M -34 8 Q -22 -6 -8 -10 L ${w * 0.5 - 12} ${-roofH + 8} Q ${w * 0.5} ${-roofH - 16} ${w * 0.5 + 12} ${-roofH + 8} L ${w + 8} -10 Q ${w + 22} -6 ${w + 34} 8 Q ${w + 10} 16 ${w + 4} 6 Q ${w * 0.72} -8 ${w * 0.5} ${-roofH + 26} Q ${w * 0.28} -8 0 6 Q -10 16 -34 8 Z`}
        fill={`url(#${id}-snowRoof)`}
      />
      {/* 冰凌 */}
      {icicles}
      {/* 烟囱 */}
      {chimney && (
        <g transform={`translate(${w * 0.72} ${-roofH * 0.86})`}>
          <rect x="-16" y="-40" width="32" height="56" fill="#2a2f68" />
          <rect x="-20" y="-48" width="40" height="14" rx="6" fill={`url(#${id}-snowRoof)`} />
          {[0, 1, 2].map((s) => {
            const t = ((frame * 0.012 + s * 0.33) % 1);
            return (
              <circle
                key={s}
                cx={6 + Math.sin(t * 6 + s) * 14 + t * 20}
                cy={-56 - t * 90}
                r={10 + t * 22}
                fill={`url(#${id}-smoke)`}
                opacity={(1 - t) * 0.8}
              />
            );
          })}
        </g>
      )}
      {/* 墙体 */}
      <rect x="0" y="0" width={w} height={h} fill={wallFill} />
      {/* 木筋与灰泥墙面 */}
      <rect x={w * 0.06} y={h * 0.08} width={w * 0.88} height={h * 0.5} fill="#cfc8e8" opacity="0.14" rx="6" />
      <rect x="0" y="0" width={w} height="10" fill="#15173f" opacity="0.85" />
      <rect x="0" y={h * 0.62} width={w} height="7" fill="#15173f" opacity="0.7" />
      <rect x="0" y="0" width="9" height={h} fill="#15173f" opacity="0.75" />
      <rect x={w - 9} y="0" width="9" height={h} fill="#15173f" opacity="0.75" />
      <rect x={w * 0.5 - 4} y="0" width="8" height={h * 0.62} fill="#15173f" opacity="0.5" />
      {/* 底部积雪 */}
      <path
        d={`M -8 ${h + 10} Q ${w * 0.12} ${h - 26} ${w * 0.3} ${h - 4} Q ${w * 0.5} ${h - 24} ${w * 0.72} ${h - 2} Q ${w * 0.9} ${h - 22} ${w + 10} ${h + 10} Z`}
        fill={`url(#${id}-snowBank)`}
      />
      {/* 窗户 */}
      {wins.map((win, k) => {
        const on = clamp01((frame - (litAt + k * 7)) / 8) * lit;
        return (
          <g key={k}>
            <circle cx={win.cx} cy={win.cy} r={ww * 2.3} fill={`url(#${id}-windowGlow)`} opacity={on} />
            <rect x={win.cx - ww / 2 - 6} y={win.cy - wh / 2 - 6} width={ww + 12} height={wh + 12} rx="8" fill="#15173f" />
            <rect x={win.cx - ww / 2} y={win.cy - wh / 2} width={ww} height={wh} rx="4" fill={`url(#${id}-window)`} />
            <rect x={win.cx - ww / 2} y={win.cy - wh / 2} width={ww} height={wh} rx="4" fill="#0c1030" opacity={(1 - on) * 0.82} />
            <rect x={win.cx - 2.5} y={win.cy - wh / 2} width="5" height={wh} fill="#15173f" opacity="0.75" />
            <rect x={win.cx - ww / 2} y={win.cy - 2.5} width={ww} height="5" fill="#15173f" opacity="0.75" />
            <rect x={win.cx - ww / 2 - 8} y={win.cy + wh / 2 + 3} width={ww + 16} height="9" rx="4" fill={`url(#${id}-snowRoof)`} />
          </g>
        );
      })}
      {/* 红色小门 */}
      {door && (
        <g>
          <path
            d={`M ${doorX} ${doorY + doorH} L ${doorX} ${doorY + doorW * 0.5} Q ${doorX + doorW / 2} ${doorY - doorW * 0.16} ${doorX + doorW} ${doorY + doorW * 0.5} L ${doorX + doorW} ${doorY + doorH} Z`}
            fill="#15173f"
          />
          <path
            d={`M ${doorX + 7} ${doorY + doorH} L ${doorX + 7} ${doorY + doorW * 0.5} Q ${doorX + doorW / 2} ${doorY - doorW * 0.04} ${doorX + doorW - 7} ${doorY + doorW * 0.5} L ${doorX + doorW - 7} ${doorY + doorH} Z`}
            fill={`url(#${id}-door)`}
          />
          <line x1={doorX + doorW / 2} y1={doorY + 14} x2={doorX + doorW / 2} y2={doorY + doorH} stroke="#5e0a0e" strokeWidth="3" opacity="0.7" />
          <circle cx={doorX + doorW * 0.68} cy={doorY + doorH * 0.58} r="5.5" fill="#ffd76a" />
          <circle cx={doorX + doorW * 0.32} cy={doorY + doorH * 0.58} r="5.5" fill="#ffd76a" />
          {/* 门口暖光 */}
          <ellipse cx={doorX + doorW / 2} cy={h + 10} rx={doorW * 1.5} ry="34" fill={`url(#${id}-warmPool)`} opacity="0.85" />
        </g>
      )}
      {/* 门边小灯笼 */}
      {doorLantern && (
        <Lantern id={id} x={doorX - 26} y={doorY - 26} s={0.34} swing={Math.sin(frame * 0.07 + seed) * 5} lit={clamp01((frame - litAt) / 10) * lit} string={16} />
      )}
      {/* 屋檐悬挂灯笼（挂在屋檐下方，沿外墙排布） */}
      {eave}
    </g>
  );
}

// ---------------------------------------------------------------------------
// 灯笼杆：立在街道两侧，杆顶弯臂伸出，灯笼挂在弯臂末端（明显高于地面，不占道路）
//   side = +1：弯臂伸向右侧（放在街道左侧的灯杆）；side = -1：伸向左侧
// ---------------------------------------------------------------------------
export function LampPost({ id, x, y, h = 360, s = 0.6, side = 1, frame = 0, lit = 1, seed = 0 }) {
  const sw = Math.sin(frame * 0.07 + seed) * 5.5 + Math.sin(frame * 0.11 + seed * 1.7) * 2;
  const armX = side * 56;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* 杆脚积雪与暖光 */}
      <ellipse cx="0" cy="5" rx={30 + 12 * s} ry="10" fill={`url(#${id}-snowBank)`} />
      <ellipse cx="0" cy="6" rx={70 + 30 * s} ry="20" fill={`url(#${id}-warmPool)`} opacity={0.55 * lit} />
      {/* 灯杆（朱红木杆 + 金色底座/顶帽） */}
      <rect x="-7" y={-h} width="14" height={h} rx="5" fill={`url(#${id}-post)`} />
      <rect x="-13" y="-24" width="26" height="24" rx="6" fill="#f6c453" />
      <rect x="-13" y="-8" width="26" height="8" rx="3" fill="#b3741a" />
      <rect x="-10" y={-h - 8} width="20" height="14" rx="5" fill="#ffd76a" />
      {/* 杆顶积雪 */}
      <ellipse cx="0" cy={-h - 10} rx="18" ry="7" fill="#f4f8ff" />
      {/* 弯臂 */}
      <path d={`M 0 ${-h + 12} Q ${side * 24} ${-h - 12} ${armX} ${-h + 4}`} fill="none" stroke="#7a4a2a" strokeWidth="8" strokeLinecap="round" />
      <path d={`M 0 ${-h + 12} Q ${side * 24} ${-h - 12} ${armX} ${-h + 4}`} fill="none" stroke="#f6c453" strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />
      <circle cx={armX} cy={-h + 4} r="6.5" fill="#ffd76a" stroke="#a06a1a" strokeWidth="2" />
      {/* 灯笼挂在弯臂末端 */}
      <Lantern id={id} x={armX} y={-h + 4} s={s} swing={sw} lit={lit} string={16} />
      {/* 杆身上的中国结 */}
      <ChineseKnot id={id} x={0} y={-h + 70} s={0.46 + 0.2 * s} frame={frame} seed={seed} />
    </g>
  );
}

// ---------------------------------------------------------------------------
// 灯笼串：两点之间下垂的绳子 + 一排小灯笼
// ---------------------------------------------------------------------------
export function LanternString({
  id,
  x1,
  y1,
  x2,
  y2,
  sag = 70,
  count = 7,
  s = 0.42,
  frame = 0,
  litAt = 0,
  litStep = 5,
  seed = 1,
  lit = 1,
  t0 = 0.06,
  t1 = 0.94,
  swingAmp = 7,
  glow = 1,
}) {
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2 + sag * 2;
  const lanterns = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : t0 + ((t1 - t0) * i) / (count - 1);
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    const on = clamp01((frame - (litAt + i * litStep)) / 9) * lit;
    const sw = Math.sin(frame * 0.075 + i * 1.37 + seed) * swingAmp + Math.sin(frame * 0.11 + i) * swingAmp * 0.35;
    lanterns.push(<Lantern key={i} id={id} x={px} y={py} s={s} swing={sw} lit={on} glow={glow} string={18} />);
  }
  return (
    <g>
      <path d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} fill="none" stroke="#1a1638" strokeWidth="4" opacity="0.9" />
      <path d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} fill="none" stroke="#b98a4a" strokeWidth="1.6" opacity="0.5" />
      {lanterns}
    </g>
  );
}

// ---------------------------------------------------------------------------
// 中国结
// ---------------------------------------------------------------------------
export function ChineseKnot({ id, x, y, s = 1, frame = 0, swing = 0, seed = 0 }) {
  const sw = swing + Math.sin(frame * 0.08 + seed) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`rotate(${sw})`}>
        <line x1="0" y1="0" x2="0" y2="18" stroke="#e8b45a" strokeWidth="3" />
        <g transform="translate(0 46)">
          <rect x="-21" y="-21" width="42" height="42" rx="7" transform="rotate(45)" fill={`url(#${id}-knot)`} stroke="#ffd76a" strokeWidth="2.6" />
          <rect x="-10" y="-10" width="20" height="20" rx="4" transform="rotate(45)" fill="none" stroke="#ffd76a" strokeWidth="2" opacity="0.9" />
          <circle r="5" fill="#ffe08a" />
          <circle cx="-28" cy="0" r="8" fill="none" stroke="#ffd76a" strokeWidth="2.4" opacity="0.85" />
          <circle cx="28" cy="0" r="8" fill="none" stroke="#ffd76a" strokeWidth="2.4" opacity="0.85" />
        </g>
        <g transform="translate(0 74)">
          <circle cx="0" cy="0" r="6" fill="#ffd76a" />
          <path d="M -8 6 L 8 6 L 12 46 Q 0 54 -12 46 Z" fill={`url(#${id}-knot)`} />
          <path d="M -2 10 L -4 46 M 2 10 L 4 46" stroke="#ffd76a" strokeWidth="1.4" opacity="0.6" fill="none" />
        </g>
      </g>
    </g>
  );
}

// ---------------------------------------------------------------------------
// 雪松
// ---------------------------------------------------------------------------
export function PineTree({ id, x, y, h = 220, s = 1 }) {
  const w = h * 0.62;
  const tier = (ty, tw, th, key) => (
    <g key={key}>
      <path d={`M ${-tw} ${ty} L 0 ${ty - th} L ${tw} ${ty} Z`} fill={`url(#${id}-pine)`} />
      <path d={`M ${-tw * 0.62} ${ty - th * 0.36} L 0 ${ty - th} L ${tw * 0.62} ${ty - th * 0.36} Q ${tw * 0.2} ${ty - th * 0.46} 0 ${ty - th * 0.36} Q ${-tw * 0.2} ${ty - th * 0.46} ${-tw * 0.62} ${ty - th * 0.36} Z`} fill="#e9f1ff" opacity="0.92" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-9" y="-34" width="18" height="36" rx="4" fill="#2a1d3c" />
      {tier(-28, w * 0.56, h * 0.38, 0)}
      {tier(-28 - h * 0.24, w * 0.44, h * 0.34, 1)}
      {tier(-28 - h * 0.46, w * 0.31, h * 0.3, 2)}
      <ellipse cx="0" cy="4" rx={w * 0.62} ry="12" fill={`url(#${id}-snowBank)`} opacity="0.85" />
    </g>
  );
}

// ---------------------------------------------------------------------------
// 雪堆
// ---------------------------------------------------------------------------
export function SnowBank({ id, x, y, w = 300, h = 120, seed = 1 }) {
  const r = (k) => (rand(seed + k) - 0.5) * 0.3;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d={`M ${-w / 2} 20 Q ${-w * 0.36} ${-h * (0.85 + r(1))} ${-w * 0.12} ${-h * (0.92 + r(2))} Q ${w * 0.06} ${-h * (1.05 + r(3))} ${w * 0.2} ${-h * 0.86} Q ${w * 0.38} ${-h * (0.72 + r(4))} ${w / 2} 20 Z`}
        fill={`url(#${id}-snowBank)`}
      />
      <path
        d={`M ${-w * 0.36} ${-h * 0.72} Q ${-w * 0.12} ${-h * 0.94} ${w * 0.12} ${-h * 0.9}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.55"
      />
    </g>
  );
}

// ---------------------------------------------------------------------------
// 远景山丘
// ---------------------------------------------------------------------------
export function Hills({ id, baseY = 1060, frame = 0 }) {
  return (
    <g>
      <path
        d={`M -60 ${baseY + 40} Q 90 ${baseY - 150} 260 ${baseY - 40} Q 400 ${baseY - 200} 600 ${baseY - 60} Q 800 ${baseY - 190} 1140 ${baseY - 30} L 1140 ${baseY + 120} L -60 ${baseY + 120} Z`}
        fill={`url(#${id}-hillsFar)`}
      />
      <path
        d={`M -60 ${baseY + 60} Q 140 ${baseY - 90} 330 ${baseY + 10} Q 520 ${baseY - 120} 760 ${baseY + 20} Q 940 ${baseY - 70} 1140 ${baseY + 30} L 1140 ${baseY + 160} L -60 ${baseY + 160} Z`}
        fill={`url(#${id}-hills)`}
      />
      {/* 山脊雪线 */}
      <path d={`M -40 ${baseY - 4} Q 140 ${baseY - 86} 330 ${baseY + 12}`} fill="none" stroke="#cfdcff" strokeWidth="5" opacity="0.4" strokeLinecap="round" />
      <path d={`M 520 ${baseY - 74} Q 640 ${baseY - 104} 760 ${baseY + 22}`} fill="none" stroke="#cfdcff" strokeWidth="5" opacity="0.35" strokeLinecap="round" />
      {/* 远处暖色地平线光 */}
      <ellipse cx="560" cy={baseY + 20} rx="520" ry="120" fill={`url(#${id}-warmPool)`} opacity="0.55" />
    </g>
  );
}

// ---------------------------------------------------------------------------
// 远景小镇（一排小房子）
// ---------------------------------------------------------------------------
export function FarTown({ id, baseY = 1070, seed = 50, frame = 0, lit = 1 }) {
  const nodes = [];
  for (let i = 0; i < 17; i++) {
    const x = -20 + i * 68 + (rand(seed + i) - 0.5) * 22;
    const w = 44 + rand(seed + i + 20) * 40;
    const h = 44 + rand(seed + i + 40) * 66;
    const roofH = 24 + rand(seed + i + 60) * 30;
    const on = clamp01((frame - (i * 3)) / 10) * lit;
    nodes.push(
      <g key={i} transform={`translate(${x} ${baseY - h})`}>
        <rect x="0" y="0" width={w} height={h} fill={`url(#${id}-farHouse)`} />
        <path d={`M -10 4 L ${w / 2} ${-roofH} L ${w + 10} 4 Z`} fill={`url(#${id}-farRoof)`} />
        <rect x={w * 0.2} y={h * 0.22} width="9" height="12" rx="2" fill="#ffd27a" opacity={on} />
        <rect x={w * 0.58} y={h * 0.22} width="9" height="12" rx="2" fill="#ffd27a" opacity={on} />
        {h > 70 && <rect x={w * 0.4} y={h * 0.56} width="9" height="12" rx="2" fill="#ffc25c" opacity={on * 0.9} />}
        <circle cx={w * 0.3} cy={h * 0.28} r="18" fill={`url(#${id}-farGlow)`} opacity={on * 0.8} />
      </g>
    );
  }
  return <g>{nodes}</g>;
}

// ---------------------------------------------------------------------------
// 远景钟楼剪影（小尺寸，出现在场景一、二的远景中）
// ---------------------------------------------------------------------------
export function FarTower({ id, x = 640, baseY = 1065, h = 330 }) {
  const u = (k) => baseY - h * k;
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx="0" cy={u(0.5)} rx={h * 0.5} ry={h * 0.62} fill={`url(#${id}-farGlow)`} opacity="0.5" />
      {/* 基座 */}
      <rect x={-h * 0.125} y={u(0.4)} width={h * 0.25} height={h * 0.4} fill="#1f2c66" />
      <rect x={-h * 0.105} y={u(0.62)} width={h * 0.21} height={h * 0.22} fill="#27367a" />
      {/* 一层飞檐 */}
      <path d={`M ${-h * 0.2} ${u(0.62)} Q ${-h * 0.14} ${u(0.6)} ${-h * 0.115} ${u(0.7)} L ${h * 0.115} ${u(0.7)} Q ${h * 0.14} ${u(0.6)} ${h * 0.2} ${u(0.62)} Q ${h * 0.12} ${u(0.65)} ${h * 0.1} ${u(0.66)} L ${-h * 0.1} ${u(0.66)} Q ${-h * 0.12} ${u(0.65)} ${-h * 0.2} ${u(0.62)} Z`} fill="#e0a83c" />
      <path d={`M ${-h * 0.17} ${u(0.635)} Q ${-h * 0.08} ${u(0.69)} 0 ${u(0.715)} Q ${h * 0.08} ${u(0.69)} ${h * 0.17} ${u(0.635)}`} fill="none" stroke="#fff3d0" strokeWidth={h * 0.02} strokeLinecap="round" opacity="0.85" />
      {/* 钟面层 */}
      <rect x={-h * 0.095} y={u(0.86)} width={h * 0.19} height={h * 0.16} fill="#2b2a6a" />
      <circle cx="0" cy={u(0.79)} r={h * 0.085} fill={`url(#${id}-farGlow)`} />
      <circle cx="0" cy={u(0.79)} r={h * 0.062} fill="#ffe9a8" stroke="#f6c453" strokeWidth={h * 0.018} />
      <line x1="0" y1={u(0.79)} x2="0" y2={u(0.79) + h * 0.045} stroke="#7a4a12" strokeWidth={h * 0.012} strokeLinecap="round" />
      <line x1="0" y1={u(0.79)} x2={h * 0.03} y2={u(0.79) + h * 0.012} stroke="#7a4a12" strokeWidth={h * 0.012} strokeLinecap="round" />
      {/* 顶层屋檐 */}
      <path d={`M ${-h * 0.17} ${u(0.86)} Q ${-h * 0.11} ${u(0.85)} ${-h * 0.09} ${u(0.92)} L ${h * 0.09} ${u(0.92)} Q ${h * 0.11} ${u(0.85)} ${h * 0.17} ${u(0.86)} Q ${h * 0.1} ${u(0.89)} 0 ${u(0.9)} Q ${-h * 0.1} ${u(0.89)} ${-h * 0.17} ${u(0.86)} Z`} fill="#e8b044" />
      {/* 塔顶 */}
      <path d={`M ${-h * 0.1} ${u(0.92)} L 0 ${u(1.0)} L ${h * 0.1} ${u(0.92)} Z`} fill="#c98a2e" />
      <path d={`M ${-h * 0.075} ${u(0.945)} L 0 ${u(1.0)} L ${h * 0.075} ${u(0.945)} Q 0 ${u(0.965)} ${-h * 0.075} ${u(0.945)} Z`} fill="#fff3d0" opacity="0.9" />
      <circle cx="0" cy={u(1.01)} r={h * 0.022} fill="#ffe08a" />
      <circle cx="0" cy={u(1.01)} r={h * 0.07} fill={`url(#${id}-farGlow)`} />
      {/* 小红灯笼 */}
      <circle cx={-h * 0.185} cy={u(0.6)} r={h * 0.028} fill="#ff4a32" />
      <circle cx={h * 0.185} cy={u(0.6)} r={h * 0.028} fill="#ff4a32" />
      <circle cx={-h * 0.185} cy={u(0.6)} r={h * 0.07} fill={`url(#${id}-farGlow)`} />
      <circle cx={h * 0.185} cy={u(0.6)} r={h * 0.07} fill={`url(#${id}-farGlow)`} />
    </g>
  );
}
