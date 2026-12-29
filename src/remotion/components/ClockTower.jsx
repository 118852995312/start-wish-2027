import React from 'react';
import { FONT } from '../theme.js';
import { Lantern } from './Lantern.jsx';

// ============================================================================
// 童话钟楼（按参考图“红金雪顶多层钟楼”重绘）
//   坐标：1080 × 1920 画布，中轴 x = 540，底座底边中心 (540, 1932)，宝顶 y ≈ 41
//   自下而上：石阶台基 + 石灯 → 底层大厅（金格大门 / 福字斗方 / 花格窗 / 红柱 / 匾额）
//            → 最宽飞檐（中垂檐口）→ 中层花窗 + 金栏杆 → 飞檐 → 钟面层（罗马数字大钟）
//            → 飞檐 → 上层钟室（花格窗 + 铜钟 + 金栏杆）→ 顶层飞檐 → 金葫芦宝顶
//   每层屋檐：金瓦 + 脊雪 + 檐口雪团 + 冰凌 + 翘角金饰 + 翘角积雪，檐角挂大红灯笼
//   全片唯一钟楼资产：JourneyScene 从远景 0.2 倍连续放大到 1.0 倍，始终是这一个组件
// ============================================================================

export function ClockTowerDefs({ id }) {
  return (
    <defs>
      <linearGradient id={`${id}-goldTile`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff8cc" />
        <stop offset="0.35" stopColor="#ffd75e" />
        <stop offset="0.72" stopColor="#f2a52a" />
        <stop offset="1" stopColor="#bd771b" />
      </linearGradient>
      <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fffbe0" />
        <stop offset="0.45" stopColor="#ffd75e" />
        <stop offset="0.8" stopColor="#e8a024" />
        <stop offset="1" stopColor="#a8681a" />
      </linearGradient>
      <linearGradient id={`${id}-goldRim`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff8d8" />
        <stop offset="0.3" stopColor="#ffd264" />
        <stop offset="0.62" stopColor="#d18a1c" />
        <stop offset="0.82" stopColor="#ffd264" />
        <stop offset="1" stopColor="#9c6414" />
      </linearGradient>
      <radialGradient id={`${id}-bell`} cx="0.36" cy="0.24" r="0.82">
        <stop offset="0" stopColor="#fffbe0" />
        <stop offset="0.3" stopColor="#ffe08a" />
        <stop offset="0.62" stopColor="#f0ad36" />
        <stop offset="0.88" stopColor="#a86a16" />
        <stop offset="1" stopColor="#6e420c" />
      </radialGradient>
      <linearGradient id={`${id}-pillar`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7a0e0e" />
        <stop offset="0.24" stopColor="#c22418" />
        <stop offset="0.44" stopColor="#ff5a34" />
        <stop offset="0.64" stopColor="#c8241c" />
        <stop offset="1" stopColor="#680b0d" />
      </linearGradient>
      <linearGradient id={`${id}-wallRed`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c42a1c" />
        <stop offset="0.45" stopColor="#a01815" />
        <stop offset="1" stopColor="#6a0c0e" />
      </linearGradient>
      <linearGradient id={`${id}-wallRedH`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#6a0c0e" />
        <stop offset="0.3" stopColor="#b3201a" />
        <stop offset="0.5" stopColor="#e23a22" />
        <stop offset="0.7" stopColor="#b3201a" />
        <stop offset="1" stopColor="#6a0c0e" />
      </linearGradient>
      <radialGradient id={`${id}-face`} cx="0.45" cy="0.38" r="0.72">
        <stop offset="0" stopColor="#fffef4" />
        <stop offset="0.5" stopColor="#fff4d6" />
        <stop offset="0.85" stopColor="#f7dca0" />
        <stop offset="1" stopColor="#e2b45e" />
      </radialGradient>
      <radialGradient id={`${id}-clockGlow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffe08a" stopOpacity="0.85" />
        <stop offset="0.42" stopColor="#ffb347" stopOpacity="0.4" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-doorLight`} cx="0.5" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#fffbe6" />
        <stop offset="0.45" stopColor="#ffe08a" />
        <stop offset="0.82" stopColor="#ffb347" />
        <stop offset="1" stopColor="#e8872e" />
      </radialGradient>
      <linearGradient id={`${id}-window`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff6cf" />
        <stop offset="0.5" stopColor="#ffc75e" />
        <stop offset="1" stopColor="#ff9a3a" />
      </linearGradient>
      <linearGradient id={`${id}-stoneTop`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f3f6ff" />
        <stop offset="1" stopColor="#c3cdf0" />
      </linearGradient>
      <linearGradient id={`${id}-stoneFace`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a3addc" />
        <stop offset="1" stopColor="#6f7ab8" />
      </linearGradient>
      <linearGradient id={`${id}-snowCap`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#c9d8f8" />
      </linearGradient>
      <radialGradient id={`${id}-bellHalo`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
        <stop offset="0.5" stopColor="#ffd76a" stopOpacity="0.35" />
        <stop offset="1" stopColor="#ffd76a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-banner`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e2331f" />
        <stop offset="0.7" stopColor="#b01a1b" />
        <stop offset="1" stopColor="#7c1014" />
      </linearGradient>
      <radialGradient id={`${id}-lampGlow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd27a" stopOpacity="0.8" />
        <stop offset="0.5" stopColor="#ff9a3c" stopOpacity="0.3" />
        <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

// 飞檐屋面轮廓：翘角 → 凹曲线 → 正脊（apex）→ 凹曲线 → 翘角 → 檐底（可带中垂 dip）
function roofPath(cx, apexY, halfW, eaveY, tipLift, under = 30, dip = 0) {
  return `M ${cx - halfW} ${eaveY - tipLift}
    C ${cx - halfW * 0.58} ${eaveY + 8} ${cx - halfW * 0.34} ${eaveY - 18} ${cx} ${apexY}
    C ${cx + halfW * 0.34} ${eaveY - 18} ${cx + halfW * 0.58} ${eaveY + 8} ${cx + halfW} ${eaveY - tipLift}
    Q ${cx + halfW - 16} ${eaveY + 22} ${cx + halfW - 50} ${eaveY + under}
    Q ${cx + halfW * 0.34} ${eaveY + under + dip} ${cx} ${eaveY + under + dip}
    Q ${cx - halfW * 0.34} ${eaveY + under + dip} ${cx - halfW + 50} ${eaveY + under}
    Q ${cx - halfW + 16} ${eaveY + 22} ${cx - halfW} ${eaveY - tipLift} Z`;
}

// 屋面上沿（用于脊雪）
function roofTopEdge(cx, apexY, halfW, eaveY, tipLift) {
  return `M ${cx - halfW + 10} ${eaveY - tipLift + 2}
    C ${cx - halfW * 0.56} ${eaveY + 6} ${cx - halfW * 0.33} ${eaveY - 20} ${cx} ${apexY - 2}
    C ${cx + halfW * 0.33} ${eaveY - 20} ${cx + halfW * 0.56} ${eaveY + 6} ${cx + halfW - 10} ${eaveY - tipLift + 2}`;
}

function Roof({ id, cx, apexY, halfW, eaveY, tipLift, under = 30, ribs = 9, dip = 0, glowRim = 0, ridge = true }) {
  // 瓦垄
  const tiles = [];
  for (let i = 1; i < ribs; i++) {
    const t = i / ribs;
    const bx = cx - halfW * 0.7 + t * halfW * 1.4;
    tiles.push(
      <path
        key={i}
        d={`M ${cx + (bx - cx) * 0.1} ${apexY + 12} Q ${cx + (bx - cx) * 0.58} ${apexY + (eaveY - apexY) * 0.62} ${bx} ${eaveY + under - 8}`}
        fill="none"
        stroke="#a85e14"
        strokeWidth="3"
        opacity="0.3"
      />
    );
  }
  // 檐口雪团（沿檐口下沿，中垂处随檐口下移）
  const lumps = [];
  const n = Math.max(5, Math.round((halfW * 2 - 120) / 62));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = cx - halfW + 60 + t * (halfW * 2 - 120);
    const u = Math.min(1, Math.abs((x - cx) / halfW) * 2.4);
    const y = eaveY + under + dip * (1 - u);
    lumps.push(
      <g key={i}>
        <ellipse cx={x} cy={y - 4} rx={36} ry={13} fill="#f2f7ff" />
        <ellipse cx={x} cy={y - 8} rx={28} ry={8} fill="#ffffff" opacity="0.9" />
      </g>
    );
  }
  // 冰凌
  const icicles = [];
  for (let i = 0; i < 6; i++) {
    const x = cx - halfW * 0.62 + i * halfW * 0.248;
    const u = Math.min(1, Math.abs((x - cx) / halfW) * 2.4);
    const y = eaveY + under + dip * (1 - u) + 7;
    const len = 12 + ((i * 29 + Math.round(halfW)) % 16);
    icicles.push(<path key={i} d={`M ${x - 6} ${y - 2} L ${x + 6} ${y - 2} L ${x} ${y + len} Z`} fill="#dbe7ff" opacity="0.82" />);
  }
  return (
    <g>
      {/* 檐下暗红 */}
      <path
        d={`M ${cx - halfW + 44} ${eaveY + under - 12} L ${cx + halfW - 44} ${eaveY + under - 12} L ${cx + halfW - 60} ${eaveY + under + 36} L ${cx - halfW + 60} ${eaveY + under + 36} Z`}
        fill="#5a0a0f"
        opacity="0.92"
      />
      {/* 金瓦屋面 */}
      <path d={roofPath(cx, apexY, halfW, eaveY, tipLift, under, dip)} fill={`url(#${id}-goldTile)`} />
      {tiles}
      {/* 檐口金边 */}
      <path
        d={`M ${cx - halfW + 50} ${eaveY + under} Q ${cx - halfW * 0.34} ${eaveY + under + dip} ${cx} ${eaveY + under + dip} Q ${cx + halfW * 0.34} ${eaveY + under + dip} ${cx + halfW - 50} ${eaveY + under}`}
        fill="none"
        stroke="#b06a16"
        strokeWidth="7"
        opacity="0.8"
      />
      {/* 脊雪 */}
      <path d={roofTopEdge(cx, apexY, halfW, eaveY, tipLift)} fill="none" stroke="#c3d3f6" strokeWidth="30" strokeLinecap="round" opacity="0.95" />
      <path d={roofTopEdge(cx, apexY - 6, halfW, eaveY, tipLift)} fill="none" stroke="#f8fbff" strokeWidth="22" strokeLinecap="round" />
      <path d={roofTopEdge(cx, apexY - 10, halfW, eaveY, tipLift)} fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" opacity="0.95" />
      {/* 檐口雪团 + 冰凌 */}
      {lumps}
      {icicles}
      {/* 翘角金饰 + 积雪 */}
      <circle cx={cx - halfW} cy={eaveY - tipLift} r="15" fill={`url(#${id}-gold)`} />
      <circle cx={cx + halfW} cy={eaveY - tipLift} r="15" fill={`url(#${id}-gold)`} />
      <ellipse cx={cx - halfW + 4} cy={eaveY - tipLift - 13} rx="18" ry="8" fill="#f6f9ff" />
      <ellipse cx={cx + halfW - 4} cy={eaveY - tipLift - 13} rx="18" ry="8" fill="#f6f9ff" />
      {ridge && (
        <g>
          <circle cx={cx} cy={apexY - 6} r="12" fill={`url(#${id}-gold)`} />
          <circle cx={cx - 5} cy={apexY - 10} r="4" fill="#fffbe0" opacity="0.8" />
        </g>
      )}
      {glowRim > 0 && <path d={roofTopEdge(cx, apexY, halfW, eaveY, tipLift)} fill="none" stroke="#ffe08a" strokeWidth="7" opacity={glowRim * 0.75} />}
    </g>
  );
}

// 祥云纹（金色线条）
function CloudSwirl({ x, y, s = 1, color = '#ffd76a', opacity = 0.85, flip = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={opacity} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round">
      <path d="M -46 8 Q -46 -14 -24 -14 Q -22 -36 4 -34 Q 26 -32 26 -12 Q 46 -10 44 8 Q 42 20 26 18 L -28 18 Q -44 18 -46 8 Z" />
      <path d="M -20 6 Q -14 -6 0 -4 Q 12 -2 10 8" />
      <path d="M -4 18 Q -18 26 -34 24" />
    </g>
  );
}

// 红漆立柱
function Pillar({ id, x, y, w, h, cap = 22 }) {
  w = Number(w);
  h = Number(h);
  y = Number(y);
  cap = Number(cap);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-pillar)`} />
      <rect x={x - 7} y={y} width={w + 14} height={cap} rx="5" fill={`url(#${id}-gold)`} />
      <rect x={x - 7} y={y + h - cap} width={w + 14} height={cap} rx="5" fill={`url(#${id}-gold)`} />
      <rect x={x + w * 0.3} y={y + cap + 8} width={w * 0.12} height={h - cap * 2 - 16} fill="#ffffff" opacity="0.16" rx="3" />
    </g>
  );
}

// 石灯（台基两侧的发光石灯笼；y 为底座底边，落在平台顶面上）
function StoneLantern({ id, x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-58" r="105" fill={`url(#${id}-lampGlow)`} opacity="0.85" />
      {/* 石柱 */}
      <rect x="-30" y="-44" width="60" height="48" fill={`url(#${id}-stoneFace)`} />
      <rect x="-38" y="-52" width="76" height="12" rx="4" fill={`url(#${id}-stoneTop)`} />
      {/* 灯箱 */}
      <rect x="-42" y="-104" width="84" height="54" rx="6" fill={`url(#${id}-stoneFace)`} />
      <rect x="-31" y="-97" width="62" height="40" rx="4" fill={`url(#${id}-doorLight)`} />
      <line x1="0" y1="-97" x2="0" y2="-57" stroke="#7a5320" strokeWidth="5" />
      <line x1="-31" y1="-77" x2="31" y2="-77" stroke="#7a5320" strokeWidth="5" />
      {/* 石灯顶 + 积雪 */}
      <path d="M -56 -102 Q -14 -122 0 -132 Q 14 -122 56 -102 Z" fill={`url(#${id}-stoneFace)`} />
      <path d="M -58 -102 Q -14 -126 0 -136 Q 14 -126 58 -102 Q 24 -112 0 -110 Q -24 -112 -58 -102 Z" fill={`url(#${id}-snowCap)`} />
      <circle cx="0" cy="-136" r="8" fill={`url(#${id}-stoneTop)`} />
    </g>
  );
}

const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

export function ClockTower({
  id = 'ct',
  frame = 0,
  hourAngle = 350,
  minuteAngle = 300,
  secondAngle = 180,
  clockGlow = 0.3,
  bellSwing = 0,
  bellFlash = 0,
  lit = 1,
  glowBoost = 0,
}) {
  const cx = 540;
  const clockY = 836;

  // 分钟刻度
  const ticks = [];
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 * Math.PI) / 180;
    const major = i % 5 === 0;
    const r1 = major ? 164 : 174;
    const r2 = 181;
    ticks.push(
      <line
        key={i}
        x1={cx + Math.sin(a) * r1}
        y1={clockY - Math.cos(a) * r1}
        x2={cx + Math.sin(a) * r2}
        y2={clockY - Math.cos(a) * r2}
        stroke={major ? '#6a3a12' : '#a8763a'}
        strokeWidth={major ? 5 : 2.2}
        strokeLinecap="round"
        opacity={major ? 0.85 : 0.55}
      />
    );
  }
  // 罗马数字时标
  const numerals = [];
  for (let h = 0; h < 12; h++) {
    const a = (h * 30 * Math.PI) / 180;
    const rn = 122;
    const nx = cx + Math.sin(a) * rn;
    const ny = clockY - Math.cos(a) * rn;
    const txt = ROMAN[h];
    const size = txt.length >= 4 ? 32 : txt.length === 3 ? 35 : 42;
    numerals.push(
      <text
        key={h}
        x={nx}
        y={ny}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily={FONT.num}
        fontWeight="700"
        fontSize={size}
        fill="#4a1c0c"
        transform={`rotate(${h * 30} ${nx} ${ny})`}
      >
        {txt}
      </text>
    );
  }

  return (
    <g>
      {/* ================= 底层大厅 ================= */}
      <g>
        <rect x="130" y="1316" width="820" height="456" fill={`url(#${id}-wallRed)`} />
        <rect x="130" y="1322" width="820" height="16" fill={`url(#${id}-gold)`} opacity="0.9" />
        <rect x="130" y="1744" width="820" height="26" fill={`url(#${id}-gold)`} />
        <rect x="156" y="1362" width="768" height="372" fill="none" stroke="#ffd76a" strokeWidth="2.5" opacity="0.3" rx="6" />
        {/* 门内暖光 */}
        <ellipse cx={cx} cy="1560" rx="330" ry="300" fill={`url(#${id}-clockGlow)`} opacity={0.4 + glowBoost * 0.3} />

        {/* 两侧花格窗 */}
        {[216, 700].map((wx, i) => (
          <g key={i}>
            <circle cx={wx + 82} cy="1590" r="120" fill={`url(#${id}-clockGlow)`} opacity="0.55" />
            <rect x={wx - 10} y="1476" width="184" height="230" rx="10" fill="#4a0a0f" />
            <rect x={wx} y="1486" width="164" height="210" rx="6" fill={`url(#${id}-window)`} />
            {[1, 2, 3, 4].map((k) => (
              <line key={`v${k}`} x1={wx + k * 32.8} y1="1486" x2={wx + k * 32.8} y2="1696" stroke="#7a1014" strokeWidth="7" />
            ))}
            {[1, 2, 3].map((k) => (
              <line key={`h${k}`} x1={wx} y1={1486 + k * 52.5} x2={wx + 164} y2={1486 + k * 52.5} stroke="#7a1014" strokeWidth="7" />
            ))}
            <rect x={wx} y="1486" width="164" height="210" rx="6" fill="none" stroke="#ffd76a" strokeWidth="7" />
            <rect x={wx - 14} y="1688" width="192" height="16" rx="8" fill={`url(#${id}-snowCap)`} />
          </g>
        ))}

        {/* 红柱 */}
        <Pillar id={id} x={146} y={1390} w={54} h={360} cap={20} />
        <Pillar id={id} x={396} y={1390} w={48} h={360} cap={20} />
        <Pillar id={id} x={636} y={1390} w={48} h={360} cap={20} />
        <Pillar id={id} x={880} y={1390} w={54} h={360} cap={20} />

        {/* 匾额 */}
        <g>
          <rect x="468" y="1392" width="144" height="52" rx="10" fill="#6e0c10" stroke="#f6c453" strokeWidth="5" />
          <rect x="476" y="1399" width="128" height="38" rx="6" fill="none" stroke="#ffd76a" strokeWidth="2" opacity="0.6" />
          <text x={cx} y="1432" textAnchor="middle" fontFamily={FONT.display} fontSize="36" fill="#ffe08a" letterSpacing="8">
            钟楼
          </text>
        </g>

        {/* 金格大门 */}
        <g>
          <path d="M 456 1724 L 456 1506 Q 456 1466 496 1466 L 584 1466 Q 624 1466 624 1506 L 624 1724 Z" fill="#4a0a0f" stroke="#ffd76a" strokeWidth="11" />
          <path d="M 470 1724 L 470 1508 Q 470 1480 498 1480 L 582 1480 Q 610 1480 610 1508 L 610 1724 Z" fill={`url(#${id}-doorLight)`} />
          {[1, 2, 3, 4, 5].map((k) => (
            <line key={`dv${k}`} x1={470 + k * 23.3} y1="1480" x2={470 + k * 23.3} y2="1724" stroke="#b8761c" strokeWidth="4.5" opacity="0.72" />
          ))}
          {[1, 2, 3, 4, 5, 6].map((k) => (
            <line key={`dh${k}`} x1="470" y1={1480 + k * 34.8} x2="610" y2={1480 + k * 34.8} stroke="#b8761c" strokeWidth="4.5" opacity="0.68" />
          ))}
          <line x1="540" y1="1480" x2="540" y2="1724" stroke="#7a1014" strokeWidth="7" opacity="0.9" />
          <rect x="438" y="1716" width="204" height="18" rx="6" fill={`url(#${id}-gold)`} />
        </g>

        {/* 福字斗方（挂在两侧花格窗前） */}
        {[
          { x: 298, r: 0 },
          { x: 782, r: 0 },
        ].map((f, i) => (
          <g key={i} transform={`translate(${f.x} 1566)`}>
            <rect x="-42" y="-42" width="84" height="84" rx="6" transform="rotate(45)" fill={`url(#${id}-banner)`} stroke="#ffd76a" strokeWidth="5" />
            <rect x="-31" y="-31" width="62" height="62" rx="4" transform="rotate(45)" fill="none" stroke="#ffe08a" strokeWidth="2" opacity="0.7" />
            <text x="0" y="17" textAnchor="middle" fontFamily={FONT.brush} fontSize="50" fill="#ffe08a">
              福
            </text>
          </g>
        ))}
      </g>

      {/* ================= 石阶台基 + 石灯 ================= */}
      <g>
        {/* 平台 */}
        <rect x="36" y="1742" width="968" height="24" fill={`url(#${id}-stoneTop)`} />
        <rect x="36" y="1766" width="968" height="30" fill={`url(#${id}-stoneFace)`} />
        <rect x="36" y="1742" width="968" height="6" fill="#ffffff" opacity="0.8" />
        <ellipse cx="70" cy="1744" rx="34" ry="10" fill={`url(#${id}-snowCap)`} />
        <ellipse cx="1010" cy="1744" rx="34" ry="10" fill={`url(#${id}-snowCap)`} />
        {/* 台阶（6 级，向下逐级加宽） */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x0 = 248 - i * 10;
          const x1 = 832 + i * 10;
          const y = 1766 + i * 27.7;
          return (
            <g key={i}>
              <rect x={x0} y={y} width={x1 - x0} height="14" fill={`url(#${id}-stoneTop)`} />
              <rect x={x0} y={y + 14} width={x1 - x0} height="13.7" fill={`url(#${id}-stoneFace)`} />
              <rect x={x0} y={y} width={x1 - x0} height="3.5" fill="#ffffff" opacity="0.75" />
              <ellipse cx={x0 + 16} cy={y + 8} rx="28" ry="9" fill={`url(#${id}-snowCap)`} />
              <ellipse cx={x1 - 16} cy={y + 8} rx="28" ry="9" fill={`url(#${id}-snowCap)`} />
            </g>
          );
        })}
        {/* 台阶上口两侧石墩 */}
        {[224, 856].map((px, i) => (
          <g key={i}>
            <rect x={px - 18} y="1706" width="36" height="62" rx="6" fill={`url(#${id}-stoneFace)`} />
            <ellipse cx={px} cy="1704" rx="24" ry="10" fill={`url(#${id}-snowCap)`} />
          </g>
        ))}
        {/* 两侧石灯 */}
        <StoneLantern id={id} x={180} y={1752} s={0.92} />
        <StoneLantern id={id} x={900} y={1752} s={0.92} />
      </g>

      {/* ================= 最宽飞檐（底层大厅屋顶，中垂檐口） ================= */}
      <Roof id={id} cx={cx} apexY={1202} halfW={512} eaveY={1300} tipLift={96} under={34} ribs={13} dip={46} />
      {/* 正中宝饰 */}
      <g>
        <circle cx={cx} cy={1202} r="16" fill={`url(#${id}-gold)`} />
        <path d="M 540 1214 L 562 1244 Q 540 1268 518 1244 Z" fill={`url(#${id}-gold)`} />
        <circle cx={cx} cy="1236" r="8" fill="#ffe9a8" stroke="#a06a1a" strokeWidth="2" />
      </g>
      <Lantern id={id} x={70} y={1330} s={1.0} swing={Math.sin(frame * 0.07 + 0.2) * 8} lit={lit} string={18} />
      <Lantern id={id} x={1010} y={1330} s={1.0} swing={Math.sin(frame * 0.07 + 1.7) * 8} lit={lit} string={18} />

      {/* ================= 中层花窗 + 金栏杆 ================= */}
      <g>
        <rect x="240" y="1120" width="600" height="130" fill={`url(#${id}-wallRedH)`} />
        <rect x="264" y="1134" width="552" height="60" rx="6" fill={`url(#${id}-window)`} />
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => (
          <line key={k} x1={264 + k * 46} y1="1134" x2={264 + k * 46} y2="1194" stroke="#7a1014" strokeWidth="7" />
        ))}
        <line x1="264" y1="1164" x2="816" y2="1164" stroke="#7a1014" strokeWidth="6" />
        <rect x="264" y="1134" width="552" height="60" rx="6" fill="none" stroke="#ffd76a" strokeWidth="6" />
        <rect x="246" y="1198" width="588" height="12" rx="4" fill={`url(#${id}-gold)`} />
        {Array.from({ length: 15 }, (_, k) => (
          <rect key={k} x={258 + k * 38} y="1210" width="7" height="32" fill={`url(#${id}-gold)`} opacity="0.9" />
        ))}
      </g>

      {/* ================= 飞檐（钟面层下檐） ================= */}
      <Roof id={id} cx={cx} apexY={968} halfW={412} eaveY={1092} tipLift={92} under={32} ribs={11} />
      <Lantern id={id} x={170} y={1090} s={0.85} swing={Math.sin(frame * 0.075 + 0.9) * 8} lit={lit} string={14} />
      <Lantern id={id} x={910} y={1090} s={0.85} swing={Math.sin(frame * 0.075 + 2.3) * 8} lit={lit} string={14} />

      {/* ================= 钟面层 ================= */}
      <g>
        <rect x="272" y="596" width="536" height="440" fill={`url(#${id}-wallRed)`} />
        <rect x="272" y="604" width="536" height="14" fill={`url(#${id}-gold)`} opacity="0.9" />
        <rect x="272" y="1004" width="536" height="20" fill={`url(#${id}-gold)`} opacity="0.95" />
        <Pillar id={id} x={262} y={612} w={46} h={408} cap={16} />
        <Pillar id={id} x={772} y={612} w={46} h={408} cap={16} />
        {/* 四角祥云 */}
        <CloudSwirl x={cx - 240} y={clockY - 190} s={0.42} opacity={0.8} />
        <CloudSwirl x={cx + 240} y={clockY - 190} s={0.42} opacity={0.8} flip />
        <CloudSwirl x={cx - 240} y={clockY + 190} s={0.42} opacity={0.8} />
        <CloudSwirl x={cx + 240} y={clockY + 190} s={0.42} opacity={0.8} flip />
        {/* 钟面光晕 */}
        <circle cx={cx} cy={clockY} r={300 + clockGlow * 80} fill={`url(#${id}-clockGlow)`} opacity={0.26 + clockGlow * 0.55} />
        {/* 表圈 */}
        <circle cx={cx} cy={clockY} r="215" fill={`url(#${id}-goldRim)`} />
        <circle cx={cx} cy={clockY} r="215" fill="none" stroke="#7a4a0e" strokeWidth="5" opacity="0.55" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return <circle key={i} cx={cx + Math.sin(a) * 200} cy={clockY - Math.cos(a) * 200} r="7" fill="#fff6d0" stroke="#8a5214" strokeWidth="2" />;
        })}
        {/* 表盘 */}
        <circle cx={cx} cy={clockY} r="191" fill={`url(#${id}-face)`} />
        <circle cx={cx} cy={clockY} r="191" fill="none" stroke="#a06a1a" strokeWidth="6" opacity="0.8" />
        <circle cx={cx} cy={clockY} r="184" fill="none" stroke="#c98a2e" strokeWidth="2" opacity="0.55" />
        {ticks}
        {numerals}
        {/* 时针 */}
        <g transform={`rotate(${hourAngle} ${cx} ${clockY})`}>
          <path d={`M ${cx - 10} ${clockY + 14} L ${cx - 6} ${clockY - 2} L ${cx - 5} ${clockY - 82} L ${cx} ${clockY - 102} L ${cx + 5} ${clockY - 82} L ${cx + 6} ${clockY - 2} L ${cx + 10} ${clockY + 14} Z`} fill="#3a1c0c" stroke="#f6c453" strokeWidth="2.5" />
        </g>
        {/* 分针 */}
        <g transform={`rotate(${minuteAngle} ${cx} ${clockY})`}>
          <path d={`M ${cx - 7.5} ${clockY + 16} L ${cx - 4} ${clockY} L ${cx - 3.5} ${clockY - 128} L ${cx} ${clockY - 152} L ${cx + 3.5} ${clockY - 128} L ${cx + 4} ${clockY} L ${cx + 7.5} ${clockY + 16} Z`} fill="#2c1408" stroke="#f6c453" strokeWidth="2.5" />
        </g>
        {/* 秒针 */}
        <g transform={`rotate(${secondAngle} ${cx} ${clockY})`}>
          <line x1={cx} y1={clockY + 26} x2={cx} y2={clockY - 164} stroke="#c8241c" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx={cx} cy={clockY + 22} r="8" fill="#f6c453" stroke="#a06a1a" strokeWidth="2" />
        </g>
        <circle cx={cx} cy={clockY} r="18" fill={`url(#${id}-goldRim)`} stroke="#7a4a0e" strokeWidth="2.5" />
        <circle cx={cx} cy={clockY} r="6" fill="#3a1c0c" />
        {/* 玻璃反光 */}
        <path d={`M ${cx - 140} ${clockY - 70} A 158 158 0 0 1 ${cx - 20} ${clockY - 150}`} fill="none" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" opacity="0.18" />
        <path d={`M ${cx - 150} ${clockY + 44} A 158 158 0 0 0 ${cx - 88} ${clockY + 124}`} fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" opacity="0.12" />
      </g>

      {/* ================= 飞檐（钟面层上檐） ================= */}
      <Roof id={id} cx={cx} apexY={470} halfW={377} eaveY={588} tipLift={88} under={30} ribs={9} />
      <Lantern id={id} x={198} y={590} s={0.85} swing={Math.sin(frame * 0.075 + 0.6) * 8} lit={lit} string={14} />
      <Lantern id={id} x={882} y={590} s={0.85} swing={Math.sin(frame * 0.075 + 2.1) * 8} lit={lit} string={14} />
      <Lantern id={id} x={240} y={622} s={0.6} swing={Math.sin(frame * 0.085 + 3) * 7} lit={lit} string={132} />
      <Lantern id={id} x={840} y={622} s={0.6} swing={Math.sin(frame * 0.085 + 4.2) * 7} lit={lit} string={132} />

      {/* ================= 上层钟室（花格窗 + 铜钟 + 金栏杆） ================= */}
      <g>
        <rect x="304" y="380" width="472" height="144" fill={`url(#${id}-wallRedH)`} />
        {/* 两侧花格窗 */}
        {[322, 622].map((wx, i) => (
          <g key={i}>
            <rect x={wx - 8} y="396" width="152" height="84" rx="6" fill="#4a0a0f" />
            <rect x={wx} y="404" width="136" height="68" rx="4" fill={`url(#${id}-window)`} />
            {[1, 2, 3, 4].map((k) => (
              <line key={`v${k}`} x1={wx + k * 27.2} y1="404" x2={wx + k * 27.2} y2="472" stroke="#7a1014" strokeWidth="5.5" />
            ))}
            <line x1={wx} y1="438" x2={wx + 136} y2="438" stroke="#7a1014" strokeWidth="5" />
            <rect x={wx} y="404" width="136" height="68" rx="4" fill="none" stroke="#ffd76a" strokeWidth="5" />
          </g>
        ))}
        {/* 中间钟龛 + 铜钟 */}
        <rect x="466" y="392" width="148" height="94" rx="6" fill="#2c0d17" />
        <rect x="466" y="392" width="148" height="94" rx="6" fill={`url(#${id}-clockGlow)`} opacity={0.35 + bellFlash * 0.65} />
        <circle cx={cx} cy="442" r={96 + bellFlash * 44} fill={`url(#${id}-bellHalo)`} opacity={0.35 + bellFlash * 0.6} />
        <g transform={`translate(${cx} 400) rotate(${bellSwing})`}>
          <line x1="0" y1="0" x2="0" y2="22" stroke={`url(#${id}-gold)`} strokeWidth="8" strokeLinecap="round" />
          <path d="M 0 18 C -22 18 -36 32 -36 54 Q -36 68 -52 76 Q 0 92 52 76 Q 36 68 36 54 C 36 32 22 18 0 18 Z" fill={`url(#${id}-bell)`} />
          <path d="M -30 54 Q 0 64 30 54" fill="none" stroke="#8a5214" strokeWidth="4" opacity="0.5" />
          <path d="M -36 72 Q 0 84 36 72" fill="none" stroke="#fff3c4" strokeWidth="5" opacity="0.7" />
          <ellipse cx="-14" cy="40" rx="7" ry="14" fill="#ffffff" opacity="0.5" transform="rotate(16 -14 40)" />
          <circle cx="0" cy="86" r="10" fill="#6e420c" />
          <circle cx="0" cy="92" r="9" fill={`url(#${id}-bell)`} />
        </g>
        <rect x="466" y="392" width="148" height="94" rx="6" fill="none" stroke="#f6c453" strokeWidth="4" />
        {/* 金栏杆 */}
        <rect x="298" y="480" width="484" height="13" rx="5" fill={`url(#${id}-gold)`} />
        <rect x="298" y="512" width="484" height="10" rx="4" fill={`url(#${id}-gold)`} opacity="0.95" />
        {Array.from({ length: 17 }, (_, k) => (
          <rect key={k} x={308 + k * 28.4} y="492" width="6.5" height="22" fill={`url(#${id}-gold)`} opacity="0.9" />
        ))}
      </g>

      {/* ================= 顶层飞檐 ================= */}
      <Roof id={id} cx={cx} apexY={224} halfW={278} eaveY={360} tipLift={72} under={26} ribs={7} ridge={false} />
      <Lantern id={id} x={318} y={388} s={0.62} swing={Math.sin(frame * 0.08 + 1) * 7} lit={lit} string={14} />
      <Lantern id={id} x={762} y={388} s={0.62} swing={Math.sin(frame * 0.08 + 2.4) * 7} lit={lit} string={14} />

      {/* ================= 金葫芦宝顶 ================= */}
      <g>
        <circle cx={cx} cy="130" r="130" fill={`url(#${id}-clockGlow)`} opacity={0.4 + bellFlash * 0.3} />
        <line x1={cx} y1="44" x2={cx} y2="98" stroke={`url(#${id}-gold)`} strokeWidth="9" strokeLinecap="round" />
        <circle cx={cx} cy="56" r="7" fill={`url(#${id}-gold)`} />
        <circle cx={cx} cy="112" r="14" fill={`url(#${id}-gold)`} />
        <circle cx={cx} cy="158" r="33" fill={`url(#${id}-gold)`} />
        <ellipse cx={cx - 11} cy="146" rx="8" ry="11" fill="#fffbe0" opacity="0.65" />
        <ellipse cx={cx} cy="194" rx="44" ry="10" fill={`url(#${id}-goldRim)`} />
        <path d="M 506 198 L 574 198 L 592 224 L 488 224 Z" fill={`url(#${id}-gold)`} />
      </g>
    </g>
  );
}
