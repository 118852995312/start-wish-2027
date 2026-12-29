import React from 'react';
import { W, H, rand } from '../theme.js';
import { ParticleDefs, Stars, GoldDust } from './Particles.jsx';
import { Lantern, LanternDefs } from './Lantern.jsx';

// ============================================================================
// 夜空小镇共享背景 —— 场景四（烟花盛宴）与场景五（专属祝福）共用同一片夜空：
//   夜空渐变 + 红金薄雾 + 星星 + 烟花映亮的光晕 + 底部小镇屋顶剪影（塔顶/小屋/全亮灯笼串/雪坡）
//   + 缓缓落下的金色光点 + 金色浮尘
// 两个场景传入连续的时间帧，即可在 630 帧处无缝衔接，不换背景、不闪白。
// ============================================================================

export function cameraViewBox({ centerY, zoom, shake = { x: 0, y: 0 } }) {
  const vbW = W / zoom;
  const vbH = H / zoom;
  return `${540 - vbW / 2 + shake.x} ${centerY - vbH / 2 + shake.y} ${vbW} ${vbH}`;
}

function NightSkyDefs({ id }) {
  return (
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#020617" />
        <stop offset="0.3" stopColor="#07123a" />
        <stop offset="0.62" stopColor="#101f56" />
        <stop offset="0.86" stopColor="#23245f" />
        <stop offset="1" stopColor="#3a2757" />
      </linearGradient>
      <radialGradient id={`${id}-nebula-red`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff5a3a" stopOpacity="0.22" />
        <stop offset="0.55" stopColor="#c2332f" stopOpacity="0.1" />
        <stop offset="1" stopColor="#c2332f" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-nebula-gold`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffb347" stopOpacity="0.2" />
        <stop offset="0.55" stopColor="#ff8a3c" stopOpacity="0.08" />
        <stop offset="1" stopColor="#ff8a3c" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-energy`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffb85a" stopOpacity="0.4" />
        <stop offset="0.5" stopColor="#ff6a3a" stopOpacity="0.16" />
        <stop offset="1" stopColor="#ff6a3a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-horizon`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff9a5a" stopOpacity="0.5" />
        <stop offset="0.5" stopColor="#ff6a3a" stopOpacity="0.2" />
        <stop offset="1" stopColor="#ff6a3a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-roofGold`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffd264" />
        <stop offset="0.5" stopColor="#d9962e" />
        <stop offset="1" stopColor="#7c4a12" />
      </linearGradient>
      <linearGradient id={`${id}-townWall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#222c66" />
        <stop offset="1" stopColor="#131b46" />
      </linearGradient>
      <radialGradient id={`${id}-winGlow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffcf72" stopOpacity="0.85" />
        <stop offset="0.5" stopColor="#ff9a3c" stopOpacity="0.35" />
        <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-snowTop`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#eaf1ff" />
        <stop offset="1" stopColor="#9fb2e2" />
      </linearGradient>
      <linearGradient id={`${id}-snowDrift`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f2f6ff" />
        <stop offset="0.35" stopColor="#cdd9f6" />
        <stop offset="1" stopColor="#93a6d8" />
      </linearGradient>
    </defs>
  );
}

// 世界底部的小镇屋顶剪影（塔顶 + 小屋 + 灯笼串 + 屋前雪坡）
function Rooftops({ id, frame }) {
  const houses = [];
  for (let i = 0; i < 12; i++) {
    const x = -30 + i * 96 + (rand(i + 700) - 0.5) * 30;
    const w = 86 + rand(i + 720) * 44;
    const h = 70 + rand(i + 740) * 80;
    const base = 1800;
    houses.push(
      <g key={i} transform={`translate(${x} ${base - h})`}>
        <rect x="0" y="0" width={w} height={h + 20} fill={`url(#${id}-townWall)`} />
        <path d={`M -14 4 L ${w / 2} ${-44 - rand(i + 760) * 20} L ${w + 14} 4 Z`} fill="#27336e" />
        <path
          d={`M -16 2 L ${w / 2} ${-48 - rand(i + 760) * 20} L ${w + 16} 2 L ${w + 4} 8 L ${w / 2} ${-28 - rand(i + 760) * 20} L -4 8 Z`}
          fill={`url(#${id}-snowTop)`}
        />
        <rect x={w * 0.2} y={h * 0.24} width="16" height="20" rx="3" fill="#ffd27a" />
        <rect x={w * 0.62} y={h * 0.24} width="16" height="20" rx="3" fill="#ffc25c" />
        <circle cx={w * 0.28} cy={h * 0.32} r="34" fill={`url(#${id}-winGlow)`} opacity="0.75" />
        <circle cx={w * 0.7} cy={h * 0.32} r="30" fill={`url(#${id}-winGlow)`} opacity="0.65" />
      </g>
    );
  }
  // 屋顶间的灯笼串：挂在屋顶上方（明显高于地面与雪坡，避开中间的塔顶）
  const lant = [];
  const lantT = [0.06, 0.135, 0.21, 0.285, 0.36, 0.66, 0.735, 0.81, 0.885, 0.96];
  for (let i = 0; i < lantT.length; i++) {
    const t = lantT[i];
    const x = t * 1080;
    const y = 1636 + Math.sin(t * Math.PI) * 64;
    lant.push(<Lantern id={id} key={i} x={x} y={y} s={0.4} swing={Math.sin(frame * 0.07 + i * 1.2) * 7} lit={1} string={16} />);
  }
  return (
    <g>
      {/* 塔顶（场景四开场摇镜时位于画面下方，之后成为天际线的一部分） */}
      <g>
        <circle cx="540" cy="1500" r="120" fill={`url(#${id}-winGlow)`} opacity="0.7" />
        <line x1="540" y1="1452" x2="540" y2="1512" stroke="#ffd264" strokeWidth="8" strokeLinecap="round" />
        <circle cx="540" cy="1452" r="9" fill="#ffe08a" />
        <circle cx="540" cy="1516" r="22" fill="#ffd264" />
        <path d="M 540 1532 L 690 1632 Q 706 1650 726 1646 Q 696 1666 670 1664 L 410 1664 Q 384 1666 354 1646 Q 374 1650 390 1632 Z" fill={`url(#${id}-roofGold)`} />
        <path d="M 540 1530 L 690 1630 Q 706 1648 726 1644" fill="none" stroke="#f4f8ff" strokeWidth="14" strokeLinecap="round" />
        <path d="M 540 1530 L 390 1630 Q 374 1648 354 1644" fill="none" stroke="#f4f8ff" strokeWidth="14" strokeLinecap="round" />
        <rect x="420" y="1664" width="240" height="150" fill="#3a1220" />
        <rect x="406" y="1656" width="30" height="160" fill="#a81c1a" />
        <rect x="644" y="1656" width="30" height="160" fill="#a81c1a" />
        <rect x="410" y="1650" width="260" height="16" rx="5" fill={`url(#${id}-roofGold)`} />
        <circle cx="540" cy="1740" r="46" fill="#ffcf72" opacity="0.85" />
        <circle cx="540" cy="1740" r="34" fill="#ffe9a8" stroke="#c98a2e" strokeWidth="6" />
      </g>
      {houses}
      {/* 雪地 */}
      <rect x="-200" y="1796" width="1480" height="240" fill="#1a2558" />
      <path d="M -200 1800 Q 140 1776 420 1796 Q 700 1772 1280 1800 L 1280 1840 L -200 1840 Z" fill={`url(#${id}-snowTop)`} opacity="0.55" />
      <ellipse cx="540" cy="1830" rx="520" ry="90" fill={`url(#${id}-horizon)`} opacity="0.85" />
      <path d="M 0 1636 Q 540 1700 1080 1636" fill="none" stroke="#1a1638" strokeWidth="4" />
      {lant}
      {/* 屋前雪坡（小羊站在上面） */}
      <path
        d="M -300 1812 Q -40 1786 220 1800 Q 460 1816 700 1796 Q 950 1778 1380 1804 L 1380 2120 L -300 2120 Z"
        fill={`url(#${id}-snowDrift)`}
      />
      <path d="M -300 1812 Q -40 1786 220 1800 Q 460 1816 700 1796 Q 950 1778 1380 1804" fill="none" stroke="#ffffff" strokeWidth="6" opacity="0.65" />
    </g>
  );
}

export function NightTownBackdrop({
  id = 'fw',
  frame,
  starFrame,
  dustFrame,
  energy = 0,
  glitterOp = 1,
  dustOp = 0.75,
  children = null,
}) {
  const glitter = [];
  if (glitterOp > 0.01) {
    for (let i = 0; i < 70; i++) {
      const x = rand(i + 300) * 1080 + Math.sin(frame * 0.03 + i) * 22;
      const y = ((rand(i + 360) * 1500 + frame * (1.0 + rand(i + 420) * 1.6)) % 1500) + 180;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.07 + i * 1.7));
      const r = 2 + rand(i + 480) * 3.4;
      glitter.push(<circle key={i} cx={x} cy={y} r={r} fill={`url(#${id}-golddot)`} opacity={glitterOp * tw * 0.9} />);
    }
  }
  return (
    <g>
      <NightSkyDefs id={id} />
      <ParticleDefs id={id} />
      <LanternDefs id={id} />
      <rect x="-400" y="-400" width="1880" height="2800" fill={`url(#${id}-sky)`} />
      {/* 夜空中的红金薄雾 */}
      <ellipse cx="300" cy="620" rx="520" ry="380" fill={`url(#${id}-nebula-red)`} />
      <ellipse cx="820" cy="420" rx="480" ry="340" fill={`url(#${id}-nebula-gold)`} />
      <ellipse cx="560" cy="900" rx="640" ry="420" fill={`url(#${id}-nebula-red)`} opacity="0.7" />
      <Stars frame={starFrame} count={120} seed={23} yMax={1500} twinkle={0.07} />
      {/* 烟花映亮夜空的整体光晕 */}
      <circle cx="540" cy="620" r="620" fill={`url(#${id}-energy)`} opacity={energy} />
      <ellipse cx="540" cy="1640" rx="760" ry="260" fill={`url(#${id}-horizon)`} opacity={0.55 + energy * 0.4} />

      {/* 烟花（由场景传入，画在屋顶剪影后面） */}
      {children}

      <Rooftops id={id} frame={frame} />

      {/* 散落金粉 */}
      {glitter}
      <GoldDust id={id} frame={dustFrame} count={26} seed={61} rise={0.7} size={0.85} opacity={dustOp} />
    </g>
  );
}
