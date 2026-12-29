import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, rand, clamp01, lerp, prog, easeInOut, easeOut, easeIn, easeOutQuint, envelope, shake, addShake, walkProgress, W, H } from '../theme.js';
import { Lamb, LambDefs, walkPose } from '../components/Lamb.jsx';
import { Lantern, LanternDefs } from '../components/Lantern.jsx';
import { ParticleDefs, Stars, Snow, GoldDust } from '../components/Particles.jsx';
import { TownDefs, SnowBank, PineTree } from '../components/Town.jsx';
import { ClockTower, ClockTowerDefs } from '../components/ClockTower.jsx';
import { GoldText3D } from '../components/TextFx.jsx';

// ============================================================================
// 场景三：钟楼倒计时（300 ~ 450 帧 / 10 ~ 15 秒；本文件内 f = 全局帧 - 300）
//   0–24   镜头从下往上摇到钟楼全景
//   6–26   小羊抬头仰望
//   26/50/76   倒计时 3 · 2 · 1（金色立体数字 + 镜头冲击）
//   112–130 小羊超级一跳，130 帧（全局 430）敲响新年钟声
// ============================================================================

const STRIKE = 130;
const JUMP_H = 932;

// 小羊脚底的 y 坐标（跳跃用）
const lambFeetY = (fr) => 1812 - JUMP_H * (easeOut(prog(fr, 112, 130)) - easeIn(prog(fr, 136, 150)));

function towerSkyDefs() {
  return (
    <defs>
      <linearGradient id="tw-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#030818" />
        <stop offset="0.3" stopColor="#081540" />
        <stop offset="0.58" stopColor="#14235c" />
        <stop offset="0.82" stopColor="#2b2b6c" />
        <stop offset="1" stopColor="#4a3166" />
      </linearGradient>
      <radialGradient id="tw-horizon" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff9a5a" stopOpacity="0.55" />
        <stop offset="0.5" stopColor="#ff6a3a" stopOpacity="0.2" />
        <stop offset="1" stopColor="#ff6a3a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="tw-moon" cx="0.38" cy="0.34" r="0.78">
        <stop offset="0" stopColor="#fffdf2" />
        <stop offset="0.4" stopColor="#fff3c8" />
        <stop offset="0.76" stopColor="#ffe39a" />
        <stop offset="1" stopColor="#edc068" />
      </radialGradient>
      <radialGradient id="tw-moonHalo" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff0c0" stopOpacity="0.55" />
        <stop offset="0.4" stopColor="#ffe0a0" stopOpacity="0.2" />
        <stop offset="1" stopColor="#ffe0a0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="tw-aura" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffcf72" stopOpacity="0.5" />
        <stop offset="0.42" stopColor="#ff7a3a" stopOpacity="0.24" />
        <stop offset="1" stopColor="#ff5a2a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="tw-cloud" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#8a94d8" stopOpacity="0.28" />
        <stop offset="0.6" stopColor="#7a84c8" stopOpacity="0.1" />
        <stop offset="1" stopColor="#7a84c8" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="tw-snowGround" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
        <stop offset="0.5" stopColor="#dfe9ff" stopOpacity="0.85" />
        <stop offset="1" stopColor="#a8bce8" stopOpacity="0.6" />
      </radialGradient>
      <radialGradient id="tw-flash" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
        <stop offset="0.3" stopColor="#fff3c4" stopOpacity="0.85" />
        <stop offset="0.65" stopColor="#ffc35c" stopOpacity="0.35" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

// 入场行走：小羊沿红毯台阶从画面下方走到钟楼前（0–34 帧，正好两个完整步态周期，收步时双腿并拢）
const TOWER_WALK_END = 34;
const TOWER_WALK_FROM_Y = 1964;
const TOWER_WALK_TO_Y = 1812;
const TOWER_WALK_LEN = TOWER_WALK_FROM_Y - TOWER_WALK_TO_Y; // 152
const TOWER_STRIDE = 76; // 一个完整步态周期（两步）前进的距离 → 152 / 76 = 2 个周期

function towerLambPose(f) {
  // ---------- 入场：沿台阶走上来（正面行走循环，步态周期与位移绑定） ----------
  const wu = walkProgress(f, 0, TOWER_WALK_END, 8, 8);
  const wPhase = ((wu * TOWER_WALK_LEN) / TOWER_STRIDE) * Math.PI * 2;
  const wp = walkPose(wPhase, 1);
  const walking = 1 - easeInOut(prog(f, TOWER_WALK_END - 2, TOWER_WALK_END + 6)); // 到点后收步
  const settle = envelope(f, TOWER_WALK_END, TOWER_WALK_END + 2, TOWER_WALK_END + 5, TOWER_WALK_END + 15); // 收步时轻微下沉再回弹
  const y = lerp(TOWER_WALK_FROM_Y, TOWER_WALK_TO_Y, wu);

  const up = easeInOut(prog(f, 34, 50)); // 站定后抬头看钟
  const antic = envelope(f, 100, 112, 114, 118);
  const upT = easeOut(prog(f, 112, 130));
  const downT = easeIn(prog(f, 136, 150));
  const jumpH = JUMP_H * (upT - downT);
  const airborne = f >= 114 && f < 150;
  const airK = airborne ? Math.min(1, Math.max(0, (f - 112) / 8)) * Math.min(1, Math.max(0, (150 - f) / 6)) : 0;
  const land = envelope(f, 150, 152, 154, 166);
  const celebrate = prog(f, 150, 166);
  const wave = Math.sin(f * 0.34) * celebrate;

  // 每个倒计时数字出现时的小反应（歪头 + 耳朵一抖）
  let twitch = 0;
  for (const d of [44, 66, 90]) {
    if (f >= d) twitch = Math.max(twitch, Math.exp(-(f - d) / 7));
  }

  const idleDy = 2.5 * Math.sin(f * 0.085);

  // 基础姿态：行走 ↔ 站立（收步、蓄力、抬头都在此基础上叠加）
  let armL = lerp(14, wp.armL, walking) + 26 * antic;
  let armR = lerp(-14, wp.armR, walking) - 26 * antic;
  let legL = { lift: wp.legL.lift * walking + 0.35 * antic, dx: wp.legL.dx * walking, rot: wp.legL.rot * walking };
  let legR = { lift: wp.legR.lift * walking + 0.35 * antic, dx: wp.legR.dx * walking, rot: wp.legR.rot * walking };
  let bodyDy = lerp(idleDy, wp.bodyDy, walking) + 10 * settle - jumpH - 16 * land + 5 * Math.sin(f * 0.09) * celebrate;
  let squash = lerp(0.02 * Math.sin(f * 0.085), wp.squash, walking) + 0.12 * settle + 0.24 * antic + 0.24 * land - (airborne ? 0.16 * airK : 0);
  let bodyRot = lerp(0, wp.bodyRot, walking) + 2.5 * Math.sin(f * 0.06) * (1 - walking);
  let earSwing = lerp(wp.earSwing, -3 * Math.sin(f * 0.07), walking) + 12 * twitch + 12 * airK;
  let scarfSwing = lerp(wp.scarfSwing, 6 * Math.sin(f * 0.07), walking) + 30 * airK + 10 * celebrate * Math.sin(f * 0.2);
  let bellSwing = lerp(wp.bellSwing, 5 * Math.sin(f * 0.09), walking) + 24 * airK;
  let headTilt = lerp(wp.headTilt, 0, walking) - 17 * up - 2 * land + 3 * Math.sin(f * 0.07) * (1 - walking) + 7 * twitch * (f % 2 < 1 ? 1 : -1);
  let headDy = lerp(wp.headDy, 0, walking) - 5 * up + 6 * antic;
  let lookY = lerp(0, -1.7, up) - 0.5 * celebrate;
  let eye = walking > 0.5 ? 'sparkle' : f >= 152 ? (Math.sin(f * 0.12) > -0.4 ? 'sparkle' : 'happy') : up > 0.5 ? 'sparkle' : 'open';
  let mouth = walking > 0.4 ? 'smile' : antic > 0.3 ? 'o' : airborne || f >= 152 || (up > 0.6 && f < 100) ? 'open' : 'smile';
  let shadow = 1;

  if (airborne) {
    // 超级一跳（112–150）：蓄力起跳 → 130 帧用头撞钟 → 下落
    const k = easeOut(prog(f, 112, 122));
    armL = lerp(40, 152, k);
    armR = lerp(-40, -152, k);
    legL = { lift: 0.6 * airK, dx: -8 * airK, rot: -10 * airK };
    legR = { lift: 0.6 * airK, dx: 8 * airK, rot: 10 * airK };
    bodyDy = -jumpH;
    bodyRot = 3.5 * Math.sin((f - 112) * 0.32);
    headTilt = -6;
    headDy = 0;
    lookY = -1.3;
    eye = 'happy';
    mouth = 'open';
    shadow = Math.max(0.25, 1 - jumpH / 1400);
  } else if (f >= 150) {
    // 落地后举手欢呼
    armL = 142 + wave * 9;
    armR = -142 - wave * 9;
    legL = { lift: 0, dx: 0, rot: 0 };
    legR = { lift: 0, dx: 0, rot: 0 };
    eye = Math.sin(f * 0.12) > -0.4 ? 'sparkle' : 'happy';
    mouth = 'open';
    headDy = -5;
  }

  return {
    x: 540,
    y,
    scale: 0.92,
    bodyDy,
    squash,
    bodyRot,
    headTilt,
    headDy,
    lookX: 0.25 * Math.sin(f * 0.05),
    lookY,
    eye,
    eyeOpen: 1 - Math.max(envelope(f, 36, 38, 40, 44), envelope(f, 74, 76, 78, 82)),
    mouth,
    legL,
    legR,
    armL,
    armR,
    earSwing,
    scarfSwing,
    bellSwing,
    shadow,
  };
}

export function TowerScene() {
  const f = useCurrentFrame();
  const pose = towerLambPose(f);

  // ---------- 镜头：上摇 + 缓慢推进 + 冲击震动 ----------
  const tilt = easeOut(prog(f, 0, 24));
  const zoomBase = lerp(1.3, 1.0, tilt) - 0.03 * easeInOut(prog(f, 108, 122)) + 0.05 * easeInOut(prog(f, 140, 150));
  const centerY = lerp(1200, 960, tilt) - 14 * easeInOut(prog(f, 108, 122)) + 8 * easeInOut(prog(f, 140, 150));
  const punch = f >= STRIKE ? 0.075 * Math.exp(-(f - STRIKE) / 9) : 0;
  const zoom = zoomBase + punch;
  let sh = { x: 0, y: 0 };
  for (const d of [44, 66, 90]) {
    const amp = d === 90 ? 15 : 10;
    sh = addShake(sh, shake(f - d, amp, 3.2, 2.4));
  }
  sh = addShake(sh, shake(f - STRIKE, 30, 8, 2.0));
  // 钟声余震
  if (f > STRIKE) {
    const a = 5 * Math.exp(-(f - STRIKE) / 30);
    sh = addShake(sh, { x: a * Math.sin(f * 1.9), y: a * Math.cos(f * 2.3) });
  }
  const vbW = W / zoom;
  const vbH = H / zoom;
  const vbX = 540 - vbW / 2 + sh.x;
  const vbY = centerY - vbH / 2 + sh.y;

  // ---------- 时钟与铜钟 ----------
  const handT = prog(f, 0, STRIKE);
  const hourAngle = 350 + 10 * easeInOut(handT);
  const minuteAngle = 300 + 60 * easeInOut(handT);
  const secondAngle = 180 + 900 * handT;
  const strikeAge = f - STRIKE;
  const bellFlash = strikeAge >= 0 ? Math.exp(-strikeAge / 7) : 0;
  const clockGlow = 0.2 + 0.35 * prog(f, 24, STRIKE) + 0.9 * Math.exp(-Math.max(0, strikeAge) / 16) * (strikeAge >= 0 ? 1 : 0);
  const glowBoost = strikeAge >= 0 ? Math.exp(-strikeAge / 24) : 0;
  const bellSwing = strikeAge >= 0 ? 26 * Math.exp(-strikeAge / 15) * Math.sin(strikeAge * 0.95) : 0;

  // ---------- 倒计时数字（等小羊走上台阶、抬头之后开始） ----------
  const digits = [
    { n: '3', start: 44, end: 66 },
    { n: '2', start: 66, end: 90 },
    { n: '1', start: 90, end: 112 },
  ];

  // ---------- 钟声冲击波 ----------
  const rings = [];
  if (strikeAge >= 0) {
    for (let k = 0; k < 3; k++) {
      const a = strikeAge - k * 9;
      if (a < 0 || a > 54) continue;
      const r = 90 + a * 24;
      rings.push(
        <g key={k} opacity={Math.max(0, 1 - a / 54) * 0.85}>
          <circle cx="540" cy="440" r={r} fill="none" stroke="#ffe08a" strokeWidth={10 - k * 2} />
          <circle cx="540" cy="440" r={r + 6} fill="none" stroke="#fff8dc" strokeWidth="3" opacity="0.7" />
        </g>
      );
    }
  }
  // 钟声金粉
  const chimeSparks = [];
  if (strikeAge >= 0 && strikeAge < 60) {
    for (let i = 0; i < 34; i++) {
      const a = rand(i + 500) * Math.PI * 2;
      const sp = 6 + rand(i + 540) * 15;
      const x = 540 + Math.cos(a) * sp * strikeAge;
      const y = 440 + Math.sin(a) * sp * strikeAge + 0.14 * strikeAge * strikeAge;
      const r = (4 + rand(i + 580) * 5) * (1 - strikeAge / 66);
      chimeSparks.push(<circle key={i} cx={x} cy={y} r={Math.max(0.6, r)} fill="url(#tw-golddot)" opacity={Math.max(0, 1 - strikeAge / 60)} />);
    }
  }

  // 小羊起跳时脚下的金色气浪
  const jumpRing = envelope(f, 112, 116, 122, 140);
  const landRing = envelope(f, 150, 152, 154, 166);
  // 起跳 / 下落的金色彗尾
  const trail = [];
  if (f >= 113 && f < 152) {
    for (let k = 1; k <= 11; k++) {
      const fr = f - k * 1.0;
      if (fr < 112 || fr > 150) continue;
      const ty = lambFeetY(fr) - 215;
      trail.push(
        <circle key={k} cx={540 + Math.sin(k * 1.9 + f * 0.2) * 16} cy={ty} r={30 - k * 2.2} fill="url(#tw-golddot)" opacity={(1 - k / 12) * 0.6} />
      );
    }
  }
  // 起跳瞬间的上升速度线
  const speedLines = [];
  if (f >= 112 && f < 132) {
    const a = prog(f, 112, 132);
    for (let i = 0; i < 10; i++) {
      const lx = 430 + rand(i + 660) * 220;
      const ly = 1780 - rand(i + 690) * 120;
      const len = 90 + rand(i + 720) * 130;
      speedLines.push(
        <line key={i} x1={lx} y1={ly} x2={lx} y2={ly - len} stroke="#ffe9a8" strokeWidth={3 + rand(i + 750) * 3} strokeLinecap="round" opacity={(1 - a) * 0.65} />
      );
    }
  }

  return (
    <AbsoluteFill style={{ background: C.night.top }}>
      <svg viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <clipPath id="tw-top-clip">
            <rect x="-400" y="-400" width="1880" height="2320" />
          </clipPath>
        </defs>
        {towerSkyDefs()}
        <g clipPath="url(#tw-top-clip)">
          <rect x="-400" y="-400" width="1880" height="2320" fill="url(#tw-sky)" />
          <ellipse cx="540" cy="1300" rx="760" ry="560" fill="url(#tw-horizon)" opacity="0.85" />
          <Stars frame={f + 300} count={120} seed={13} yMax={1150} twinkle={0.065} />
          {/* 月亮 */}
          <g transform="translate(148 236)">
            <circle r="230" fill="url(#tw-moonHalo)" opacity="0.7" />
            <circle r="62" fill="url(#tw-moon)" />
            <circle cx="-18" cy="-12" r="11" fill="#d9b26a" opacity="0.2" />
            <circle cx="16" cy="16" r="14" fill="#d9b26a" opacity="0.16" />
          </g>
          <ellipse cx={880 + Math.sin(f * 0.006) * 24} cy="330" rx="250" ry="44" fill="url(#tw-cloud)" />
          <ellipse cx={200 - Math.sin(f * 0.005) * 22} cy="560" rx="270" ry="48" fill="url(#tw-cloud)" opacity="0.8" />
          <ellipse cx={760 + Math.sin(f * 0.004) * 18} cy="1210" rx="360" ry="60" fill="url(#tw-cloud)" opacity="0.55" />

          {/* 钟楼身后的光晕 */}
          <ellipse cx="540" cy="1040" rx="560" ry="820" fill="url(#tw-aura)" opacity={0.5 + clockGlow * 0.45} />
          {/* 远景山丘剪影 */}
          <path d="M -300 1900 Q 60 1740 300 1800 Q 520 1700 760 1790 Q 940 1730 1380 1850 L 1380 2400 L -300 2400 Z" fill="#131d4e" />
          <path d="M -300 1960 Q 160 1840 420 1890 Q 700 1800 1000 1890 Q 1200 1850 1380 1920 L 1380 2400 L -300 2400 Z" fill="#0c1438" />

          <TownDefs id="tw" />
          <ClockTowerDefs id="tw" />
          <LanternDefs id="tw" />
          <LambDefs id="tw" />
          <ParticleDefs id="tw" />

          {/* 钟楼 */}
          <ClockTower
            id="tw"
            frame={f}
            hourAngle={hourAngle}
            minuteAngle={minuteAngle}
            secondAngle={secondAngle}
            clockGlow={clockGlow}
            bellSwing={bellSwing}
            bellFlash={bellFlash}
            lit={1}
            glowBoost={glowBoost}
          />

          {/* 钟声冲击波 + 金粉 */}
          {rings}
          {chimeSparks}
          {strikeAge >= 0 && strikeAge < 20 && (
            <circle cx="540" cy="440" r={160 + strikeAge * 46} fill="url(#tw-flash)" opacity={Math.max(0, 1 - strikeAge / 20)} />
          )}

          {/* 小羊 */}
          <g>
            {/* 小羊脚下的暖色光池 */}
            <ellipse cx="540" cy="1830" rx="250" ry="46" fill="url(#tw-aura)" opacity="0.8" />
            {landRing > 0 && (
              <ellipse cx="540" cy="1826" rx={90 + (1 - landRing) * 190} ry={18 + (1 - landRing) * 30} fill="none" stroke="#ffe08a" strokeWidth={7 * landRing + 1} opacity={landRing * 0.9} />
            )}
            {jumpRing > 0 && (
              <ellipse cx="540" cy="1822" rx={70 + (1 - jumpRing) * 200} ry={14 + (1 - jumpRing) * 30} fill="none" stroke="#ffd76a" strokeWidth={6 * jumpRing + 1} opacity={jumpRing * 0.8} />
            )}
            {speedLines}
            {trail}
            <Lamb id="tw" {...pose} />
          </g>

          {/* 前景：雪地 + 两侧近景灯笼 + 雪松 */}
          <SnowBank id="tw" x={70} y={1900} w={420} h={180} seed={13} />
          <SnowBank id="tw" x={1020} y={1900} w={440} h={190} seed={14} />
          <SnowBank id="tw" x={300} y={1930} w={300} h={110} seed={15} />
          <SnowBank id="tw" x={790} y={1930} w={320} h={120} seed={16} />
          <g transform="translate(1010 1920) scale(-1 1)">
            <PineTree id="tw" x={0} y={0} h={300} s={1.25} />
          </g>
          <Lantern id="tw" x={52} y={-60} s={1.5} swing={Math.sin(f * 0.06) * 4.5} lit={1} string={40} fu />
          <Lantern id="tw" x={1030} y={-70} s={1.42} swing={Math.sin(f * 0.055 + 1.5) * 4.5} lit={1} string={40} fu />

          {/* 金色浮尘 + 雪花 */}
          <GoldDust id="tw" frame={f} count={30} seed={41} rise={1.0} size={0.9} opacity={0.9} />
          <Snow id="tw" frame={f} count={80} seed={27} speed={2.0} size={3.0} opacity={0.8} />
          <Snow id="tw" frame={f} count={16} seed={37} speed={3.4} size={1} opacity={0.75} near wind={0.4} />

          {/* 开场衔接：从金色光晕中显现 */}
          <rect x="-400" y="-400" width="1880" height="2320" fill="#fff1cf" opacity={1 - easeOut(prog(f, 0, 14))} />
        </g>
      </svg>

      {/* ================= 倒计时数字 ================= */}
      {digits.map((d) => {
        if (f < d.start || f >= d.end) return null;
        const age = f - d.start;
        const dur = d.end - d.start;
        const tIn = clamp01(age / 6);
        const tOut = clamp01((age - (dur - 7)) / 7);
        const sc = lerp(2.7, 1, easeOutQuint(tIn)) * (1 - 0.25 * easeIn(tOut));
        const op = clamp01(age / 2.5) * (1 - tOut);
        const glow = 1 + 0.5 * Math.exp(-age / 8);
        return (
          <AbsoluteFill key={d.n} style={{ alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            {/* 数字背后的放射光环 */}
            <div
              style={{
                position: 'absolute',
                width: 900,
                height: 900,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,236,170,0.55) 0%, rgba(255,170,70,0.28) 32%, rgba(255,120,50,0) 68%)',
                transform: `scale(${0.6 + easeOut(tIn) * 0.75})`,
                opacity: op * (0.75 + 0.25 * Math.sin(age * 0.5)),
              }}
            />
            <div
              style={{
                position: 'absolute',
                width: 640 + age * 16,
                height: 640 + age * 16,
                borderRadius: '50%',
                border: `${Math.max(1, 8 - age * 0.25)}px solid rgba(255,225,140,${0.65 * (1 - age / dur)})`,
              }}
            />
            <div style={{ transform: `scale(${sc}) translateY(-40px)`, opacity: op }}>
              <GoldText3D text={d.n} size={420} depth={26} layers={10} glow={glow} shine={age > 6 ? (age - 6) / 18 : -1} />
            </div>
          </AbsoluteFill>
        );
      })}

      {/* 钟声敲响时的全屏金光 */}
      {strikeAge >= 0 && strikeAge < 26 && (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 50% 24%, rgba(255,252,235,1) 0%, rgba(255,225,150,0.85) 26%, rgba(255,170,80,0.35) 55%, rgba(255,150,70,0) 80%)',
            opacity: Math.max(0, 1 - strikeAge / 16) * 0.85,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
}
