import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  C,
  rand,
  clamp01,
  lerp,
  prog,
  easeInOut,
  easeOut,
  easeIn,
  easeOutBack,
  easeOutQuint,
  envelope,
  walkProgress,
  shake,
  addShake,
  W,
  H,
} from '../theme.js';
import { Lamb, LambDefs, backWalkPose } from '../components/Lamb.jsx';
import { Lantern, LanternDefs } from '../components/Lantern.jsx';
import { ParticleDefs, Stars, Snow, GoldDust } from '../components/Particles.jsx';
import { TownDefs, House, PineTree, SnowBank, Hills, FarTown, LampPost } from '../components/Town.jsx';
import { ClockTower, ClockTowerDefs } from '../components/ClockTower.jsx';
import { Subtitle, GoldText3D } from '../components/TextFx.jsx';

// ============================================================================
// 场景一 + 二 + 三：一条连续长镜头（0 ~ 450 帧 / 0 ~ 15 秒）
//
//  全片只有一座钟楼：始终是同一个 <ClockTower> 组件，放在“钟楼局部坐标系”里
//  （局部坐标 = ClockTower 原本的 1080×1920 画布，底座中心 (540, 1932)）。
//  远景只是它被缩放 0.2 倍，镜头推近时连续放大到 1.0 倍 —— 不存在第二座建筑。
//
//   0–86     雪镇全景，街道尽头的红金钟楼（同一个 ClockTower）
//   86–140   小羊从雪堆后探出头，发现远处钟楼
//   140–156  蹦到街道中央亮相
//   156–172  仰头望向钟楼（发现 / 兴奋）
//   172–194  蓄力准备
//   194–216  原地转身小跳 → 背对镜头面朝钟楼（水平压扁再展开，同一个 Lamb 组件 front→back）
//   216–342  沿街道真实走向钟楼：小羊的坐标写在钟楼局部坐标系里，
//            镜头同步跟随推进（逐层视差 dolly），房屋/灯杆依次掠过并淡出，
//            钟楼从远景连续长大直至占满画面
//   342–374  抵达钟楼台阶前：收步、惯性下沉回弹、抬头看钟（头顶小星光）
//   374–394  在钟楼前原地转身面向镜头（位置、比例不变）
//   396–440  倒计时 3 · 2 · 1（钟面指针随倒数走向 12:00）
//   440–450  钟声敲响、小羊原地小跳庆祝（起跳→腾空→落地）、钟面金光 → 交给 450 帧的烟花场景
// ============================================================================

// ---------- 钟楼世界 ----------
const T_BASE = { x: 540, y: 1932 }; // ClockTower 局部坐标里的底座中心（台阶底边中点）
const T_FAR = 0.2; // 远景（d = 0）时钟楼在屏幕上的缩放；d = 1 时放大 5 倍 = 1.0
const T_SCREEN0 = { x: 540, y: 1070 }; // 远景时底座在屏幕上的位置（街道尽头）
const VP = { x: 540, y: 854.5 }; // 推镜焦点：所有图层绕它做透视放大
const DOLLY_MAX = 0.8; // d = 1 时相机前进量 / 相机到钟楼的距离 → 钟楼放大 1/(1-0.8) = 5 倍
const TOWER_LOCAL_T = `translate(${T_SCREEN0.x} ${T_SCREEN0.y}) scale(${T_FAR}) translate(${-T_BASE.x} ${-T_BASE.y})`;

// ---------- 时间轴（全局帧，30fps） ----------
const PEEK_END = 140;
const HOP0 = 140;
const HOP1 = 156;
const TURN1_0 = 194;
const TURN1_1 = 216;
const WALK0 = 216;
const WALK1 = 342;
const LOOKUP0 = 350;
const LOOKUP1 = 372;
const TURN2_0 = 374;
const TURN2_1 = 394;
const STRIKE = 440; // 钟声敲响（14.67s）
const DIGITS = [
  { n: '3', start: 396, end: 412 },
  { n: '2', start: 412, end: 426 },
  { n: '1', start: 426, end: 440 },
];

// ---------- 行走（位置写在钟楼局部坐标系里，与钟楼/台阶/红毯永远对齐） ----------
// 起点：屏幕 (540, 1565)、1.24 倍 → 反算到局部坐标 (540, 4407)、6.2 倍
const LAMB_LOCAL_FROM = { x: 540, y: T_BASE.y + (1565 - T_SCREEN0.y) / T_FAR };
// 终点：钟楼红毯台阶上（原钟楼场景的站位）
const LAMB_LOCAL_TO = { x: 540, y: 1812 };
const LAMB_SCALE_FROM = 1.24 / T_FAR;
const LAMB_SCALE_TO = 0.92;
// 开场探头位置：屏幕 (335, 1650)、1.12 倍 → 局部 (-485, 4832)、5.6 倍
const LAMB_PEEK_LOCAL = {
  x: T_BASE.x + (335 - T_SCREEN0.x) / T_FAR,
  y: T_BASE.y + (1650 - T_SCREEN0.y) / T_FAR,
  scale: 1.12 / T_FAR,
};
const WALK_CYCLES = 5.5; // 全程 5.5 个步态周期（11 步），落脚时双腿正好并拢

const walkU = (f) => walkProgress(f, WALK0, WALK1, 18, 34);
const dollyD = (f) => Math.pow(walkU(f), 1.25); // 镜头推进进度 0..1（前段缓、后段快）
const lambLocalY = (f) => lerp(LAMB_LOCAL_FROM.y, LAMB_LOCAL_TO.y, walkU(f));
const lambLocalScale = (f) => lerp(LAMB_SCALE_FROM, LAMB_SCALE_TO, walkU(f));

// 逐层视差：r 为该层“比钟楼近多少倍”（钟楼 r = 1）。g = 1 / (1 - 0.8·r·d)
function dollyLayer(d, r) {
  const den = Math.max(0.1, 1 - DOLLY_MAX * r * d);
  const g = 1 / den;
  return { g, transform: `translate(${VP.x} ${VP.y}) scale(${g}) translate(${-VP.x} ${-VP.y})` };
}

// 每一步落脚的帧（phase 每跨过 π 记一步）
const STEP_FRAMES = (() => {
  const out = [];
  for (let k = 1; k <= Math.round(WALK_CYCLES * 2); k++) {
    const target = k / (WALK_CYCLES * 2);
    for (let fr = WALK0; fr <= WALK1; fr++) {
      if (walkU(fr) >= target) {
        out.push(fr);
        break;
      }
    }
  }
  return out;
})();

function JourneySkyDefs() {
  return (
    <defs>
      <linearGradient id="jr-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#030818" />
        <stop offset="0.28" stopColor="#07133c" />
        <stop offset="0.52" stopColor="#111f54" />
        <stop offset="0.72" stopColor="#252a68" />
        <stop offset="0.88" stopColor="#4a3164" />
        <stop offset="1" stopColor="#6b3d58" />
      </linearGradient>
      <radialGradient id="jr-horizon" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff9a5a" stopOpacity="0.5" />
        <stop offset="0.45" stopColor="#ff6a3a" stopOpacity="0.2" />
        <stop offset="1" stopColor="#ff6a3a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="jr-moon" cx="0.38" cy="0.34" r="0.78">
        <stop offset="0" stopColor="#fffdf2" />
        <stop offset="0.4" stopColor="#fff3c8" />
        <stop offset="0.76" stopColor="#ffe39a" />
        <stop offset="1" stopColor="#edc068" />
      </radialGradient>
      <radialGradient id="jr-moonHalo" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff0c0" stopOpacity="0.6" />
        <stop offset="0.35" stopColor="#ffe0a0" stopOpacity="0.22" />
        <stop offset="1" stopColor="#ffe0a0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="jr-cloud" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#8a94d8" stopOpacity="0.3" />
        <stop offset="0.6" stopColor="#7a84c8" stopOpacity="0.1" />
        <stop offset="1" stopColor="#7a84c8" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="jr-aura" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffcf72" stopOpacity="0.5" />
        <stop offset="0.42" stopColor="#ff7a3a" stopOpacity="0.24" />
        <stop offset="1" stopColor="#ff5a2a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="jr-flash" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
        <stop offset="0.3" stopColor="#fff3c4" stopOpacity="0.85" />
        <stop offset="0.65" stopColor="#ffc35c" stopOpacity="0.35" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

// 小羊在整条长镜头里的全部动作（位置 / 缩放全部是钟楼局部坐标）
function journeyLambPose(f) {
  if (f < 86) return null;

  // ---------- 探头张望（86–140，正面，躲在雪堆后） ----------
  if (f < PEEK_END) {
    const up = prog(f, 90, 112);
    const headDy = lerp(140, 0, easeOutBack(up, 1.5));
    const blink1 = envelope(f, 113, 115, 118, 123);
    const blink2 = envelope(f, 126, 128, 131, 136);
    const eyeOpen = 1 - Math.max(blink1, blink2);
    const saw = easeInOut(prog(f, 110, 126)); // 发现远处的钟楼：视线抬向右上
    const tilt = lerp(9, -7, easeInOut(prog(f, 100, 128))) + Math.sin(f * 0.11) * 2.5 - 5 * saw;
    const excited = f >= 118;
    const crouch = prog(f, 130, 140);
    return {
      view: 'front',
      x: LAMB_PEEK_LOCAL.x,
      y: LAMB_PEEK_LOCAL.y,
      scale: LAMB_PEEK_LOCAL.scale,
      headDy,
      headTilt: tilt,
      eye: excited && eyeOpen > 0.5 ? 'sparkle' : 'open',
      eyeOpen,
      mouth: excited ? 'open' : 'smile',
      lookX: lerp(Math.sin(f * 0.085) * 0.9, 0.6, saw),
      lookY: lerp(-0.3, -1.05, saw),
      earSwing: 12 * envelope(f, 108, 116, 132, 146) + Math.sin(f * 0.2) * 3 + 7 * saw,
      armL: 16,
      armR: -16,
      scarfSwing: 6 + Math.sin(f * 0.09) * 4,
      bellSwing: Math.sin(f * 0.1) * 5,
      bodyDy: crouch * 14,
      squash: crouch * 0.14,
      shadow: 0.6,
    };
  }

  // ---------- 蹦到街道中央亮相（140–156，正面） ----------
  if (f < HOP1) {
    const t = prog(f, HOP0, HOP1);
    const e = easeInOut(t);
    const air = Math.sin(t * Math.PI);
    const hopLand = prog(t, 0.84, 1);
    return {
      view: 'front',
      x: lerp(LAMB_PEEK_LOCAL.x, LAMB_LOCAL_FROM.x, e),
      y: lerp(LAMB_PEEK_LOCAL.y, LAMB_LOCAL_FROM.y, e) - (air * 140) / T_FAR,
      scale: lerp(LAMB_PEEK_LOCAL.scale, LAMB_SCALE_FROM, e),
      squash: -0.2 * air + hopLand * 0.22,
      bodyRot: Math.sin(t * Math.PI * 2) * 5,
      headTilt: -7 * air,
      eye: t > 0.2 ? 'happy' : 'sparkle',
      mouth: 'open',
      legL: { lift: 0.75 * air, dx: -7 * air, rot: -12 * air },
      legR: { lift: 0.75 * air, dx: 7 * air, rot: 12 * air },
      armL: lerp(16, 128, air),
      armR: lerp(-16, -128, air),
      earSwing: -12 * air,
      scarfSwing: 30 * air + 8,
      bellSwing: 22 * air,
      shadow: 1 - air * 0.45,
    };
  }

  // ---------- 发现钟楼（156–172）→ 蓄力准备（172–194），正面站在街道中央 ----------
  if (f < TURN1_0) {
    const look = easeInOut(prog(f, 156, 164)); // 仰头看塔
    const excited = Math.sin(clamp01((f - 158) / 10) * Math.PI); // 158–168 兴奋小跳
    const settleHop = envelope(f, 164, 167, 168, 172); // 落地缓冲
    const landIn = 1 - easeOut(prog(f, 156, 164)); // 承接亮相跳的落地挤压（156 帧从 0.22 平滑放开）
    const ready = easeInOut(prog(f, 172, 189)) * (1 - easeInOut(prog(f, 188, 194))); // 蓄力下蹲
    const hopH = 34 * excited;
    return {
      view: 'front',
      x: LAMB_LOCAL_FROM.x,
      y: LAMB_LOCAL_FROM.y,
      scale: LAMB_SCALE_FROM,
      bodyDy: -hopH + 9 * ready + 10 * settleHop,
      squash: 0.22 * landIn - 0.08 * excited + 0.14 * settleHop + 0.12 * ready,
      bodyRot: -2 * look + 5 * ready,
      headTilt: -9 * look + 7 * ready + 3 * excited,
      headDy: -3 * look + 4 * ready,
      lookX: 0.05 * look,
      lookY: lerp(-0.2, -1.35, look),
      eye: 'sparkle',
      mouth: 'open',
      armL: lerp(16, 52, look) - 18 * ready,
      armR: lerp(-16, -52, look) + 18 * ready,
      earSwing: 8 * excited + 12 * look * (1 - prog(f, 160, 170)) - 4 * ready,
      scarfSwing: 10 + 26 * excited - 6 * look,
      bellSwing: 16 * excited,
      shadow: 1,
    };
  }

  // ---------- 原地转身小跳（194–216）：跳到最高点时由正面切换为背面，落地即面朝钟楼 ----------
  if (f < TURN1_1) {
    const t = prog(f, TURN1_0, TURN1_1);
    const b0 = backWalkPose(0, 1); // 落地姿态 = 行走循环第 0 相位，衔接无跳变
    const crouch = Math.sin(clamp01(t / 0.2) * Math.PI);
    const hopT = clamp01((t - 0.12) / 0.88);
    const air = Math.sin(hopT * Math.PI);
    const land = Math.sin(clamp01((t - 0.82) / 0.18) * Math.PI);
    const turnS = clamp01((t - 0.24) / 0.56);
    const sx = 1 - Math.sin(turnS * Math.PI) * 0.86; // 水平压扁再展开 = 转身
    const back = turnS >= 0.5;
    const k = easeInOut(turnS);
    return {
      view: back ? 'back' : 'front',
      squeeze: sx,
      x: LAMB_LOCAL_FROM.x,
      y: LAMB_LOCAL_FROM.y,
      scale: LAMB_SCALE_FROM,
      bodyDy: (-air * 86 + 8 * crouch + 12 * land) / T_FAR + (back ? b0.bodyDy * k : 0),
      squash: 0.2 * crouch - 0.16 * air + 0.2 * land + (back ? b0.squash * k : 0),
      bodyRot: back ? b0.bodyRot * k : 3 * air,
      headTilt: back ? lerp(-3, b0.headTilt, k) : 5 * air,
      headDx: back ? b0.headDx * k : 0,
      headDy: back ? b0.headDy * k : 0,
      lookY: -0.4,
      eye: 'happy',
      mouth: 'open',
      legL: { lift: 0.55 * air, dx: -5 * air, rot: -8 * air },
      legR: { lift: 0.55 * air, dx: 5 * air, rot: 8 * air },
      armL: back ? lerp(72, b0.armL, k) : 16 + 104 * air,
      armR: back ? lerp(-72, b0.armR, k) : -16 - 104 * air,
      earSwing: back ? lerp(18, b0.earSwing, k) : -10 * air,
      scarfSwing: back ? lerp(36, b0.scarfSwing, k) : 8 + 30 * air,
      bellSwing: 20 * air,
      tailSwing: back ? b0.tailSwing * k : 0,
      shadow: 1 - air * 0.4,
    };
  }

  // ---------- 沿街走向钟楼（216–342）→ 抵达收步、惯性下沉、抬头看钟（342–374），背面 ----------
  if (f < TURN2_0) {
    const u = walkU(f);
    const localY = lambLocalY(f);
    const localScale = lambLocalScale(f);
    const phase = u * WALK_CYCLES * Math.PI * 2;
    const wp = backWalkPose(phase, 1);
    const walking = 1 - easeInOut(prog(f, WALK1 - 4, WALK1 + 10)); // 抵达后收步
    const settle = envelope(f, WALK1, WALK1 + 3, WALK1 + 7, WALK1 + 20); // 停下惯性：下沉再回弹
    const look = easeInOut(prog(f, LOOKUP0, LOOKUP1)); // 抬头看钟
    const stopK = 1 - walking;
    return {
      view: 'back',
      x: 540,
      y: localY,
      scale: localScale,
      bodyDy: wp.bodyDy * walking + 12 * settle - 2 * look,
      squash: wp.squash * walking + 0.12 * settle,
      bodyRot: wp.bodyRot * walking - 3 * look,
      legL: { lift: wp.legL.lift * walking, dx: wp.legL.dx * walking, rot: wp.legL.rot * walking },
      legR: { lift: wp.legR.lift * walking, dx: wp.legR.dx * walking, rot: wp.legR.rot * walking },
      armL: lerp(14, wp.armL, walking) + 6 * look,
      armR: lerp(-14, wp.armR, walking) - 6 * look,
      headTilt: wp.headTilt * walking - 17 * look,
      headDx: wp.headDx * walking,
      headDy: wp.headDy * walking - 5 * look,
      earSwing: lerp(wp.earSwing, 4, stopK) + 16 * look,
      scarfSwing: lerp(wp.scarfSwing, 30 - 8 * look, stopK),
      tailSwing: wp.tailSwing * walking + 5 * Math.sin(f * 0.22) * look,
      shadow: 1,
    };
  }

  // ---------- 钟楼前原地转身：背面 → 正面（378–394，位置、比例不变） ----------
  if (f < TURN2_1) {
    const t = prog(f, TURN2_0, TURN2_1);
    const crouch = Math.sin(clamp01(t / 0.2) * Math.PI);
    const hopT = clamp01((t - 0.12) / 0.88);
    const air = Math.sin(hopT * Math.PI);
    const land = Math.sin(clamp01((t - 0.82) / 0.18) * Math.PI);
    const turnS = clamp01((t - 0.24) / 0.56);
    const sx = 1 - Math.sin(turnS * Math.PI) * 0.86;
    const front = turnS >= 0.5;
    const k = easeInOut(turnS);
    return {
      view: front ? 'front' : 'back',
      squeeze: sx,
      x: LAMB_LOCAL_TO.x,
      y: LAMB_LOCAL_TO.y,
      scale: LAMB_SCALE_TO,
      bodyDy: -air * 66 + 8 * crouch + 10 * land - 3 * (front ? k : 0) - 2 * (front ? 0 : 1 - k),
      squash: 0.2 * crouch - 0.16 * air + 0.2 * land,
      bodyRot: front ? 0 : -3 * (1 - k),
      headTilt: front ? lerp(6, -12, k) : lerp(-17, -6, k),
      headDy: front ? lerp(4, -5, k) : lerp(-5, 3, k),
      lookY: front ? lerp(-0.5, -1.5, k) : -1.0,
      eye: front ? 'sparkle' : 'open',
      mouth: 'open',
      legL: { lift: 0.55 * air, dx: -5 * air, rot: -8 * air },
      legR: { lift: 0.55 * air, dx: 5 * air, rot: 8 * air },
      armL: front ? lerp(72, 16, k) : lerp(20, 72, k),
      armR: front ? lerp(-72, -16, k) : lerp(-20, -72, k),
      earSwing: -14 * air + (front ? 8 * k : 0),
      scarfSwing: 28 + 20 * air,
      bellSwing: 18 * air,
      tailSwing: front ? 4 * Math.sin(f * 0.3) * k : 6 * (1 - k),
      shadow: 1 - air * 0.4,
    };
  }

  // ---------- 倒计时（394–440）→ 钟声庆祝小跳（440–450），正面站在钟楼台阶前，位置固定 ----------
  let twitch = 0;
  let bounce = 0;
  for (const dg of DIGITS) {
    if (f >= dg.start) {
      twitch = Math.max(twitch, Math.exp(-(f - dg.start) / 7));
      bounce += Math.max(0, Math.sin(clamp01((f - dg.start) / 10) * Math.PI));
    }
  }
  const antic = envelope(f, 430, 437, 439, 441); // 起跳前蓄力
  const jumpUp = easeOut(prog(f, 440, 444)); // 起跳
  const jumpDown = easeIn(prog(f, 444, 449)); // 回落
  const jumpH = 92 * (jumpUp - jumpDown);
  const airK = clamp01(Math.min((f - 440) / 4, (449 - f) / 4));
  const land = envelope(f, 448, 449.5, 450, 458); // 落地缓冲
  const celebrate = prog(f, 440, 446);
  const wave = Math.sin(f * 0.42) * celebrate;
  const idleDy = 2.5 * Math.sin(f * 0.085) * (1 - easeInOut(prog(f, TURN2_1, TURN2_1 + 12)));
  const landTurn = 1 - easeInOut(prog(f, TURN2_1, TURN2_1 + 14)); // 承接转身落地的姿态，平滑放开
  return {
    view: 'front',
    x: LAMB_LOCAL_TO.x,
    y: LAMB_LOCAL_TO.y,
    scale: LAMB_SCALE_TO,
    bodyDy: idleDy - 9 * bounce + 8 * antic - jumpH - 10 * land - 3 * landTurn,
    squash: 0.03 * Math.sin(f * 0.085) * (1 - landTurn) + 0.07 * bounce + 0.2 * antic - 0.14 * airK + 0.22 * land,
    bodyRot: 2.2 * Math.sin(f * 0.06) + 3.5 * Math.sin((f - 440) * 0.32) * airK,
    headTilt: -12 - 1 * prog(f, TURN2_1, STRIKE) - 3 * bounce + 5 * twitch * Math.sin(f * 1.1) + 2 * airK,
    headDy: -5 + 3 * bounce - 2 * airK,
    lookX: 0.2 * Math.sin(f * 0.05),
    lookY: -1.55 + 0.25 * bounce,
    eye: f >= 440 ? 'happy' : 'sparkle',
    mouth: 'open',
    legL: { lift: 0.4 * airK, dx: -6 * airK, rot: -8 * airK },
    legR: { lift: 0.4 * airK, dx: 6 * airK, rot: 8 * airK },
    armL: lerp(16, 138, celebrate) + 10 * antic + 5 * bounce,
    armR: lerp(-16, -138, celebrate) - 10 * antic - wave * 14,
    earSwing: 12 * twitch + 10 * airK - 2 * Math.sin(f * 0.09) + 8 * landTurn,
    scarfSwing: 8 + 6 * Math.sin(f * 0.07) + 26 * airK + 8 * Math.sin(f * 0.2) * bounce + 20 * landTurn,
    bellSwing: 6 * Math.sin(f * 0.1) + 22 * airK,
    shadow: 1 - 0.5 * airK,
  };
}

export function JourneyScene() {
  const f = useCurrentFrame();
  const d = dollyD(f);
  const pose = journeyLambPose(f);

  // ---------- 基础镜头（0–205：开场缓推再回位；推镜开始前保证回到 1.0，与 dolly 坐标对齐） ----------
  const push = easeInOut(prog(f, 0, 110)) * (1 - easeInOut(prog(f, 140, 205)));
  const camS = 1 + 0.07 * push;
  const camLift = -18 * push;
  const camT = `translate(540 960) scale(${camS}) translate(-540 ${-960 - camLift})`;

  // ---------- 逐层视差推镜 ----------
  const towerL = dollyLayer(d, 1); // 钟楼平面（r = 1）
  const hillsL = dollyLayer(d, 0.95);
  const farTownL = dollyLayer(d, 1.0);
  const groundL = dollyLayer(d, 1.0);
  const midFarL = dollyLayer(d, 1.45);
  const midNearL = dollyLayer(d, 1.9);
  const nearL = dollyLayer(d, 2.6);

  const groundOp = 1 - prog(d, 0.9, 1.0);
  const hillsOp = 1 - prog(d, 0.62, 0.86);
  const farTownOp = 1 - prog(d, 0.55, 0.8);
  const towerBgOp = prog(d, 0.66, 0.93);
  const midFarOp = 1 - prog(midFarL.g, 2.5, 3.2);
  const midNearOp = 1 - prog(midNearL.g, 2.4, 3.6);
  const nearOp = 1 - prog(nearL.g, 2.0, 2.9);

  // ---------- 前景（雪堆掩体 / 雪枝 / 顶部大灯笼）：小羊蹦出后向镜头外掠过 ----------
  const fgS = 1 + 1.6 * easeIn(prog(f, 140, 168));
  const fgT = `translate(540 1000) scale(${fgS}) translate(-540 -1000)`;
  const fgOp = 1 - prog(f, 152, 168);

  // ---------- 时钟与铜钟（局部坐标） ----------
  const handT = easeInOut(prog(f, DIGITS[0].start, STRIKE));
  const hourAngle = 350 + 10 * handT;
  const minuteAngle = 300 + 60 * handT;
  const secondAngle = 180 + 900 * handT;
  const strikeAge = f - STRIKE;
  const bellFlash = strikeAge >= 0 ? Math.exp(-strikeAge / 7) : 0;
  const clockGlow = 0.2 + 0.35 * prog(f, 380, STRIKE) + (strikeAge >= 0 ? 0.9 * Math.exp(-strikeAge / 16) : 0);
  const glowBoost = strikeAge >= 0 ? Math.exp(-strikeAge / 24) : 0;
  const bellSwing = strikeAge >= 0 ? 26 * Math.exp(-strikeAge / 15) * Math.sin(strikeAge * 0.95) : 0;

  // ---------- 钟声冲击波 + 金粉（围绕铜钟，局部坐标） ----------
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
  const chimeSparks = [];
  if (strikeAge >= 0 && strikeAge < 60) {
    for (let i = 0; i < 34; i++) {
      const a = rand(i + 500) * Math.PI * 2;
      const sp = 6 + rand(i + 540) * 15;
      const x = 540 + Math.cos(a) * sp * strikeAge;
      const y = 440 + Math.sin(a) * sp * strikeAge + 0.14 * strikeAge * strikeAge;
      const r = (4 + rand(i + 580) * 5) * (1 - strikeAge / 66);
      chimeSparks.push(<circle key={i} cx={x} cy={y} r={Math.max(0.6, r)} fill="url(#jp-golddot)" opacity={Math.max(0, 1 - strikeAge / 60)} />);
    }
  }

  // ---------- 每一步：蹄印（留在街道上）+ 脚下雪雾 / 金粒（局部坐标） ----------
  const hoofprints = [];
  const stepPuffs = [];
  STEP_FRAMES.forEach((sf, k) => {
    const age = f - sf;
    if (age < 0) return;
    const py = lerp(LAMB_LOCAL_FROM.y, LAMB_LOCAL_TO.y, walkU(sf));
    const sc = lerp(LAMB_SCALE_FROM, LAMB_SCALE_TO, walkU(sf));
    const px = 540;
    const side = k % 2 ? 1 : -1;
    // 蹄印只留在街道上（台阶 / 红毯上不留）
    if (py > 1945) {
      hoofprints.push(
        <g key={`hoof${k}`} opacity={0.42 * Math.min(1, age / 4)} fill="#465a98">
          <ellipse cx={px + side * 6 * sc} cy={py - 3 * sc} rx={7.5 * sc} ry={4.4 * sc} />
          <ellipse cx={px + side * 6 * sc - 11 * sc} cy={py + 1 * sc} rx={7.5 * sc} ry={4.4 * sc} />
          <ellipse cx={px + side * 6 * sc + 11 * sc} cy={py + 1 * sc} rx={7.5 * sc} ry={4.4 * sc} />
        </g>
      );
    }
    // 脚下雪雾 + 金色小粒
    if (age <= 16) {
      for (let j = 0; j < 4; j++) {
        const a = -Math.PI / 2 + (rand(k * 11 + j + 400) - 0.5) * 2.2;
        const sp = (1.5 + rand(k * 11 + j + 430) * 2.2) * (0.5 + sc * 0.5);
        const x = px + side * 8 * sc + (rand(k * 11 + j + 460) - 0.5) * 36 * sc + Math.cos(a) * sp * age;
        const y = py + Math.sin(a) * sp * age * 0.7 + 0.1 * age * age;
        stepPuffs.push(
          <circle
            key={`p${k}-${j}`}
            cx={x}
            cy={y}
            r={Math.max(0.5, (5 + rand(k * 11 + j + 490) * 4) * sc * (1 - age / 18))}
            fill={j % 2 ? '#eef4ff' : 'url(#jp-golddot)'}
            opacity={(1 - age / 16) * 0.75}
          />
        );
      }
    }
  });

  // ---------- 小星光：发现钟楼 / 抵达抬头看钟 ----------
  const seeStar = envelope(f, 158, 162, 168, 174);
  const lookStar = envelope(f, 358, 364, 374, 386);

  // ---------- 街上的雪地闪光（地面层，屏幕坐标） ----------
  const groundSparks = [];
  for (let i = 0; i < 46; i++) {
    const gx = 160 + rand(i + 900) * 760;
    const gy = 1120 + Math.pow(rand(i + 950), 1.4) * 760;
    const tw = Math.abs(Math.sin(f * 0.05 * (0.6 + rand(i + 980)) + i));
    groundSparks.push(<circle key={i} cx={gx} cy={gy} r={1.4 + rand(i + 990) * 2.2} fill="#ffffff" opacity={0.15 + tw * 0.5} />);
  }

  // ---------- 灯笼亮起节奏 ----------
  const l = (a) => clamp01((f - a) / 9);
  const fadeIn = prog(f, 0, 22);

  // ---------- 镜头（viewBox）：倒计时缓推 + 数字冲击震动 + 钟声冲击（推镜结束后才生效） ----------
  const zoomBase = 1 + 0.05 * easeInOut(prog(f, TURN2_1, STRIKE));
  const centerY = 960 - 16 * easeInOut(prog(f, TURN2_1, STRIKE));
  const punch = f >= STRIKE ? 0.075 * Math.exp(-(f - STRIKE) / 9) : 0;
  let sh = { x: 0, y: 0 };
  for (const dg of DIGITS) {
    sh = addShake(sh, shake(f - dg.start, dg.n === '1' ? 15 : 10, 3.2, 2.4));
  }
  sh = addShake(sh, shake(f - STRIKE, 30, 8, 2.0));
  if (f > STRIKE) {
    const a = 5 * Math.exp(-(f - STRIKE) / 30);
    sh = addShake(sh, { x: a * Math.sin(f * 1.9), y: a * Math.cos(f * 2.3) });
  }
  const zoom = zoomBase + punch;
  const vbW = W / zoom;
  const vbH = H / zoom;
  const vbX = 540 - vbW / 2 + sh.x;
  const vbY = centerY - vbH / 2 + sh.y;

  // 钟声金光（与 FireworksScene 开场闪光同一条渐变，450 帧处无缝交接）
  const strikeFlash = f >= STRIKE ? easeIn(prog(f, STRIKE, STRIKE + 8)) * 0.95 : 0;

  return (
    <AbsoluteFill style={{ background: C.night.top, opacity: fadeIn }}>
      <svg
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <clipPath id="jr-clip">
            <rect x="-400" y="-400" width="1880" height="2720" />
          </clipPath>
        </defs>
        <JourneySkyDefs />
        <TownDefs id="jr" />
        <LanternDefs id="jr" />
        <LanternDefs id="jc" />
        <LambDefs id="jl" />
        <ParticleDefs id="jp" />
        <ClockTowerDefs id="jc" />

        <g clipPath="url(#jr-clip)">
          {/* ================= 天空（远景：不随推镜缩放） ================= */}
          <rect x="-400" y="-400" width="1880" height="2720" fill="url(#jr-sky)" />
          <Stars frame={f} count={100} seed={3} yMax={1040} twinkle={0.06} />
          <g transform="translate(836 290)">
            <circle r="340" fill="url(#jr-moonHalo)" opacity="0.75" />
            <circle r="150" fill="url(#jr-moonHalo)" opacity="0.55" />
            <circle r="84" fill="url(#jr-moon)" />
            <circle cx="-26" cy="-18" r="15" fill="#d9b26a" opacity="0.22" />
            <circle cx="22" cy="20" r="20" fill="#d9b26a" opacity="0.18" />
            <circle cx="30" cy="-32" r="9" fill="#d9b26a" opacity="0.2" />
            <circle cx="-34" cy="30" r="8" fill="#d9b26a" opacity="0.16" />
          </g>
          <ellipse cx={200 + Math.sin(f * 0.006) * 30} cy="430" rx="260" ry="46" fill="url(#jr-cloud)" />
          <ellipse cx={880 - Math.sin(f * 0.005) * 26} cy="600" rx="300" ry="52" fill="url(#jr-cloud)" opacity="0.8" />
          <ellipse cx={420 + Math.sin(f * 0.004) * 20} cy="740" rx="340" ry="54" fill="url(#jr-cloud)" opacity="0.6" />

          <g transform={camT}>
            <ellipse cx="560" cy="1040" rx="760" ry="420" fill="url(#jr-horizon)" opacity={0.75 + 0.25 * prog(f, 0, 120)} />

            {/* ================= 远景：山丘 + 远处小镇（推镜后段淡出，由钟楼脚下的低矮山丘接替） ================= */}
            {hillsOp > 0.001 && (
              <g transform={hillsL.transform} opacity={hillsOp}>
                <Hills id="jr" baseY={1062} frame={f} />
              </g>
            )}
            {farTownOp > 0.001 && (
              <g transform={farTownL.transform} opacity={farTownOp}>
                <FarTown id="jr" baseY={1070} seed={50} frame={f} lit={1} />
              </g>
            )}

            {/* ================= 钟楼身后的光晕 + 低矮远山剪影（即原钟楼场景的背景，随镜头贴近淡入） ================= */}
            {towerBgOp > 0.001 && (
              <g transform={towerL.transform}>
                <g transform={TOWER_LOCAL_T}>
                  <g opacity={towerBgOp}>
                    <ellipse cx="540" cy="1040" rx="560" ry="820" fill="url(#jr-aura)" opacity={0.5 + clockGlow * 0.45} />
                    <path d="M -300 1900 Q 60 1740 300 1800 Q 520 1700 760 1790 Q 940 1730 1380 1850 L 1380 2400 L -300 2400 Z" fill="#131d4e" />
                    <path d="M -300 1960 Q 160 1840 420 1890 Q 700 1800 1000 1890 Q 1200 1850 1380 1920 L 1380 2400 L -300 2400 Z" fill="#0c1438" />
                  </g>
                </g>
              </g>
            )}

            {/* ================= 雪地街道（地面只放雪地、暖光、雪地闪光；镜头贴近台阶后淡出） ================= */}
            {groundOp > 0.001 && (
              <g transform={groundL.transform} opacity={groundOp}>
                <rect x="-200" y="1000" width="1480" height="1000" fill="url(#jr-ground)" />
                <path d="M 392 1012 L 688 1012 L 1010 1960 L 70 1960 Z" fill="#b6c6ef" opacity="0.5" />
                <path d="M 420 1012 L 660 1012 L 880 1960 L 200 1960 Z" fill="#c9d7f7" opacity="0.35" />
                <ellipse cx="300" cy="1420" rx="300" ry="120" fill="url(#jr-warmPool)" opacity="0.75" />
                <ellipse cx="790" cy="1440" rx="300" ry="120" fill="url(#jr-warmPool)" opacity="0.7" />
                <ellipse cx="540" cy="1300" rx="420" ry="150" fill="url(#jr-warmPool)" opacity="0.45" />
                {/* 通向钟楼的一串小蹄印（装饰） */}
                {Array.from({ length: 11 }, (_, k) => {
                  const y = 1000 + 900 * Math.pow(0.775, k);
                  const sc = 0.25 + ((y - 1000) / 900) * 0.95;
                  const ox = (k % 2 ? 1 : -1) * (7 + k * 2.2) * sc;
                  return (
                    <g key={k} opacity={0.3} fill="#465a98">
                      <ellipse cx={540 + ox - 9 * sc} cy={y} rx={9 * sc} ry={5.5 * sc} />
                      <ellipse cx={540 + ox + 9 * sc} cy={y - 4 * sc} rx={9 * sc} ry={5.5 * sc} />
                    </g>
                  );
                })}
                {groundSparks}
              </g>
            )}

            {/* ================= 钟楼（全片唯一钟楼资产：远景 / 近景都是同一个 ClockTower） ================= */}
            <g transform={towerL.transform}>
              <g transform={TOWER_LOCAL_T}>
                <ClockTower
                  id="jc"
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
                {/* 钟声冲击波 + 金粉 + 钟面爆发的金光 */}
                {rings}
                {chimeSparks}
                {strikeAge >= 0 && strikeAge < 20 && (
                  <circle cx="540" cy="440" r={160 + strikeAge * 46} fill="url(#jr-flash)" opacity={Math.max(0, 1 - strikeAge / 20)} />
                )}
                {/* 钟楼脚下的积雪、雪松（属于钟楼自身的前景，垫在石阶两侧） */}
                <SnowBank id="jr" x={20} y={1975} w={420} h={190} seed={13} />
                <SnowBank id="jr" x={1060} y={1975} w={420} h={190} seed={14} />
                <SnowBank id="jr" x={250} y={1988} w={260} h={88} seed={15} />
                <SnowBank id="jr" x={830} y={1988} w={260} h={88} seed={16} />
                <g transform="translate(1040 1948) scale(-1 1)">
                  <PineTree id="jr" x={0} y={0} h={270} s={1.0} />
                </g>
              </g>
            </g>

            {/* ================= 中远景：第一排房屋（屋檐灯笼）+ 靠钟楼一侧檐角灯笼 ================= */}
            {midFarOp > 0.001 && (
              <g transform={midFarL.transform} opacity={midFarOp}>
                <House id="jr" x={80} y={940} w={250} h={170} roofH={98} seed={11} variant={0} frame={f} litAt={8} chimney eaveLanterns />
                <House id="jr" x={750} y={940} w={300} h={170} roofH={104} seed={12} variant={1} frame={f} litAt={16} eaveLanterns />
                {/* 离钟楼最近的两栋屋子：靠钟楼一侧的檐角（左屋右檐角 / 右屋左檐角）补挂红灯笼，尺寸/挂绳/摇摆与该屋檐下灯笼一致 */}
                <Lantern id="jr" x={80 + 236} y={940 + 12} s={0.3} swing={Math.sin(f * 0.07 + 11 + 2 * 1.6) * 6} lit={clamp01((f - (8 + 8 + 10)) / 9)} string={14} />
                <Lantern id="jr" x={750 + 16} y={940 + 12} s={0.333} swing={Math.sin(f * 0.07 + 12 + 2 * 1.6) * 6} lit={clamp01((f - (16 + 8 + 10)) / 9)} string={14} />
              </g>
            )}

            {/* ================= 中景：第二排房屋 + 两侧灯杆（远） ================= */}
            {midNearOp > 0.001 && (
              <g transform={midNearL.transform} opacity={midNearOp}>
                <House id="jr" x={-30} y={1040} w={330} h={290} roofH={152} seed={21} variant={2} frame={f} litAt={22} doorLantern eaveLanterns />
                <House id="jr" x={780} y={1040} w={360} h={290} roofH={156} seed={22} variant={0} frame={f} litAt={30} doorLantern chimney eaveLanterns />
                <LampPost id="jr" x={336} y={1358} h={260} s={0.46} side={1} frame={f} lit={l(60)} seed={3} />
                <LampPost id="jr" x={750} y={1358} h={260} s={0.46} side={-1} frame={f} lit={l(66)} seed={4} />
              </g>
            )}

            {/* ================= 近景：第三排房屋 + 积雪 + 灯杆（近） ================= */}
            {nearOp > 0.001 && (
              <g transform={nearL.transform} opacity={nearOp}>
                <PineTree id="jr" x={60} y={1120} h={230} s={0.9} />
                <PineTree id="jr" x={1030} y={1110} h={240} s={0.95} />
                <House id="jr" x={-220} y={1220} w={470} h={430} roofH={215} seed={31} variant={1} frame={f} litAt={46} doorLantern chimney eaveLanterns />
                <House id="jr" x={830} y={1220} w={520} h={430} roofH={215} seed={32} variant={2} frame={f} litAt={54} doorLantern eaveLanterns />
                <SnowBank id="jr" x={180} y={1668} w={300} h={110} seed={3} />
                <SnowBank id="jr" x={905} y={1672} w={320} h={118} seed={4} />
                <LampPost id="jr" x={288} y={1600} h={380} s={0.62} side={1} frame={f} lit={l(70)} seed={5} />
                <LampPost id="jr" x={794} y={1600} h={380} s={0.62} side={-1} frame={f} lit={l(76)} seed={6} />
              </g>
            )}

            {/* ================= 小羊（始终在钟楼局部坐标系里：与钟楼 / 台阶 / 红毯锁在同一空间） ================= */}
            {pose && (
              <g transform={towerL.transform}>
                <g transform={TOWER_LOCAL_T}>
                  {/* 小羊身后的暖色轮廓光 */}
                  <ellipse cx={pose.x} cy={pose.y - 250 * pose.scale} rx={250 * pose.scale} ry={270 * pose.scale} fill="url(#jr-warmPool)" opacity={0.55} />
                  {/* 走过的蹄印（只留在街道上） */}
                  {hoofprints}
                  {/* 脚下的雪雾与金粒 */}
                  {stepPuffs}
                  {/* 转身时的水平压扁 */}
                  {pose.squeeze !== undefined && pose.squeeze < 0.999 ? (
                    <g transform={`translate(${pose.x} 0) scale(${Math.max(0.1, pose.squeeze)} 1) translate(${-pose.x} 0)`}>
                      <Lamb id="jl" {...pose} />
                    </g>
                  ) : (
                    <Lamb id="jl" {...pose} />
                  )}
                  {/* 发现钟楼 / 抬头看钟时头顶的小星光 */}
                  {seeStar > 0 && (
                    <g transform={`translate(${pose.x + 30 * (pose.scale / 6.2)} ${pose.y - 426 * pose.scale - 10 * (pose.scale / 6.2)}) scale(${pose.scale})`} opacity={seeStar}>
                      <g transform={`scale(${0.42 + 0.34 * seeStar})`}>
                        <path d="M 0 -24 L 6.5 -6.5 L 24 0 L 6.5 6.5 L 0 24 L -6.5 6.5 L -24 0 L -6.5 -6.5 Z" fill="#ffe08a" />
                        <circle r="5.5" fill="#fffbe8" />
                      </g>
                    </g>
                  )}
                  {lookStar > 0 && (
                    <g transform={`translate(${pose.x + 24 * pose.scale} ${pose.y - 426 * pose.scale - 10}) scale(${pose.scale})`} opacity={lookStar}>
                      <g transform={`scale(${0.42 + 0.34 * lookStar})`}>
                        <path d="M 0 -24 L 6.5 -6.5 L 24 0 L 6.5 6.5 L 0 24 L -6.5 6.5 L -24 0 L -6.5 -6.5 Z" fill="#ffe08a" />
                        <circle r="5.5" fill="#fffbe8" />
                      </g>
                    </g>
                  )}
                </g>
              </g>
            )}

            {/* ================= 前景：大雪堆（小羊的掩体）、雪枝、顶部大灯笼（小羊蹦出后掠过镜头） ================= */}
            {fgOp > 0.001 && (
              <g transform={fgT} opacity={fgOp}>
                <g opacity={0.95}>
                  <path d="M -60 40 Q 80 90 190 150 Q 240 176 290 176" fill="none" stroke="#1a1638" strokeWidth="16" strokeLinecap="round" />
                  <path d="M 110 108 Q 150 60 220 52" fill="none" stroke="#1a1638" strokeWidth="10" strokeLinecap="round" />
                  <path d="M 200 158 Q 240 200 300 214" fill="none" stroke="#1a1638" strokeWidth="9" strokeLinecap="round" />
                  <path d="M -40 34 Q 80 82 186 142 Q 236 168 284 168" fill="none" stroke="#e9f1ff" strokeWidth="13" strokeLinecap="round" />
                  <path d="M 116 98 Q 152 54 214 46" fill="none" stroke="#e9f1ff" strokeWidth="9" strokeLinecap="round" />
                  <path d="M 206 150 Q 244 192 294 204" fill="none" stroke="#e9f1ff" strokeWidth="8" strokeLinecap="round" />
                  <ellipse cx="300" cy="182" rx="26" ry="14" fill="#f6f9ff" />
                  <ellipse cx="226" cy="54" rx="22" ry="12" fill="#f6f9ff" />
                </g>
                <Lantern id="jr" x={66} y={-66} s={1.62} swing={Math.sin(f * 0.06) * 4.5} lit={l(18)} string={40} fu />
                <Lantern id="jr" x={1016} y={-84} s={1.46} swing={Math.sin(f * 0.055 + 1.4) * 4.5} lit={l(26)} string={40} fu />
                <SnowBank id="jr" x={380} y={1900} w={620} h={420} seed={5} />
                <g transform="translate(1010 1800)">
                  <path d="M -110 130 Q -90 20 0 0 Q 96 16 120 130 Z" fill="#1c2a5e" />
                  <path d="M -96 44 Q -70 -6 0 -18 Q 70 -4 100 40 Q 50 14 0 22 Q -48 12 -96 44 Z" fill="#e3ecff" opacity="0.92" />
                </g>
              </g>
            )}
          </g>

          {/* ================= 金色浮尘 + 雪花（屏幕空间） ================= */}
          <GoldDust id="jp" frame={f} count={22} seed={31} rise={0.9} size={0.85} opacity={0.85} />
          <Snow id="jp" frame={f} count={80} seed={7} speed={2.0} size={3.0} opacity={0.8} />
          <Snow id="jp" frame={f} count={18} seed={17} speed={3.4} size={1} opacity={0.75} near wind={0.5} />
        </g>
      </svg>

      {/* ================= 字幕 ================= */}
      <Subtitle text="新的一年，正在悄悄走来……" frame={f} inAt={26} outAt={128} top={104} size={48} />
      <Subtitle text="带着满满的心意，出发！" frame={f} inAt={198} outAt={262} top={104} size={48} />
      <Subtitle text="钟楼到啦，一起迎接新年！" frame={f} inAt={352} outAt={392} top={104} size={44} />

      {/* ================= 倒计时数字（叠在钟面上） ================= */}
      {DIGITS.map((dg) => {
        if (f < dg.start || f >= dg.end) return null;
        const age = f - dg.start;
        const dur = dg.end - dg.start;
        const tIn = clamp01(age / 6);
        const tOut = clamp01((age - (dur - 7)) / 7);
        const sc = lerp(2.7, 1, easeOutQuint(tIn)) * (1 - 0.25 * easeIn(tOut));
        const op = clamp01(age / 2.5) * (1 - tOut);
        const glow = 1 + 0.5 * Math.exp(-age / 8);
        return (
          <AbsoluteFill key={dg.n} style={{ alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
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
              <GoldText3D text={dg.n} size={420} depth={26} layers={10} glow={glow} shine={age > 6 ? (age - 6) / 18 : -1} />
            </div>
          </AbsoluteFill>
        );
      })}

      {/* ================= 钟声金光：从钟面迸发、铺满画面 → 450 帧交给烟花场景的开场闪光 ================= */}
      {strikeFlash > 0 && (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 50% 30%, rgba(255,252,235,1) 0%, rgba(255,225,150,0.9) 30%, rgba(255,170,80,0.4) 60%, rgba(255,150,70,0) 85%)',
            opacity: strikeFlash,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
}
