import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, rand, clamp01, lerp, prog, easeInOut, easeIn, easeOutBack, envelope, walkProgress } from '../theme.js';
import { Lamb, LambDefs, backWalkPose } from '../components/Lamb.jsx';
import { Lantern, LanternDefs } from '../components/Lantern.jsx';
import { ParticleDefs, Stars, Snow, GoldDust } from '../components/Particles.jsx';
import { TownDefs, House, LanternString, ChineseKnot, PineTree, SnowBank, Hills, FarTown, FarTower, LampPost } from '../components/Town.jsx';
import { Subtitle } from '../components/TextFx.jsx';

// ============================================================================
// 场景一 + 场景二（0 ~ 300 帧 / 0 ~ 10 秒）
//   0–150：夜幕下的童话雪镇，灯火渐次亮起，小羊从雪堆后探出头
//   150–166：小羊蹦到街道中央，面向镜头亮相
//   166–180：原地转身小跳（水平压扁再展开），转成背对镜头、面朝钟楼
//   180–186：准备动作（身体前倾、蓄力）
//   186–266：沿街道中心线真正向前走：位置 (540,1565) → (640,1225)、按透视缩小 (1.24 → 0.49)，
//            步态周期由位移进度驱动（脚不打滑），身体/头/耳朵/围巾/尾巴随步伐摆动，脚下留蹄印
//   266–300：减速停下 → 抬头看钟楼（头顶冒小星光）→ 镜头推向钟楼表盘
//
// 灯笼布局（全部悬空，不在小羊脚下 / 地面附近）：
//   A. 屋檐悬挂灯笼：每栋房子的屋檐下沿外墙排布（House 的 eaveLanterns）
//   B. 街道上方灯笼串：只保留远景两条，挂在两排房子的屋檐之间（y≈956 / 1058），位于画面中上部
//   C. 街道两侧灯杆：灯杆立在道路两侧，杆顶弯臂挂灯笼（LampPost），高度明显高于小羊脚部
//   D. 地面：只有雪地、蹄印、暖光倒影和雪地闪光
// ============================================================================

// ---------- 行走路径（屏幕坐标）与透视 ----------
const HORIZON = 1000; // 街道消失点高度
const WALK_START = 186;
const WALK_END = 266;
const WALK_FROM = { x: 540, y: 1565 };
const WALK_TO = { x: 640, y: 1225 }; // 钟楼脚下的街尾
const WALK_LEN = Math.hypot(WALK_TO.x - WALK_FROM.x, WALK_TO.y - WALK_FROM.y); // ≈ 354
const STRIDE = 100; // 一个完整步态周期（两步）前进的屏幕距离
const BASE_SCALE = 1.24;

const walkU = (f) => walkProgress(f, WALK_START, WALK_END, 16, 16);
const walkX = (f) => lerp(WALK_FROM.x, WALK_TO.x, walkU(f));
const walkY = (f) => lerp(WALK_FROM.y, WALK_TO.y, walkU(f));
// 透视缩放：离地平线越近（越远）越小
const walkScale = (f) => (BASE_SCALE * (walkY(f) - HORIZON)) / (WALK_FROM.y - HORIZON);
// 步态周期与位移绑定：走过一个 STRIDE 正好一个完整周期
const walkPhase = (f) => ((walkU(f) * WALK_LEN) / STRIDE) * Math.PI * 2;

// 每一步落脚的帧（phase 每跨过 π 记一步），用于生成蹄印与脚下雪雾
const STEP_FRAMES = (() => {
  const out = [];
  for (let k = 1; k <= 6; k++) {
    const target = (k * STRIDE) / (2 * WALK_LEN);
    for (let fr = WALK_START; fr <= WALK_END; fr++) {
      if (walkU(fr) >= target) {
        out.push(fr);
        break;
      }
    }
  }
  return out;
})();

function SkyDefs() {
  return (
    <defs>
      <linearGradient id="town-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#030818" />
        <stop offset="0.28" stopColor="#07133c" />
        <stop offset="0.52" stopColor="#111f54" />
        <stop offset="0.72" stopColor="#252a68" />
        <stop offset="0.88" stopColor="#4a3164" />
        <stop offset="1" stopColor="#6b3d58" />
      </linearGradient>
      <radialGradient id="town-horizon" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff9a5a" stopOpacity="0.5" />
        <stop offset="0.45" stopColor="#ff6a3a" stopOpacity="0.2" />
        <stop offset="1" stopColor="#ff6a3a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="town-moon" cx="0.38" cy="0.34" r="0.78">
        <stop offset="0" stopColor="#fffdf2" />
        <stop offset="0.4" stopColor="#fff3c8" />
        <stop offset="0.76" stopColor="#ffe39a" />
        <stop offset="1" stopColor="#edc068" />
      </radialGradient>
      <radialGradient id="town-moonHalo" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff0c0" stopOpacity="0.6" />
        <stop offset="0.35" stopColor="#ffe0a0" stopOpacity="0.22" />
        <stop offset="1" stopColor="#ffe0a0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="town-cloud" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#8a94d8" stopOpacity="0.3" />
        <stop offset="0.6" stopColor="#7a84c8" stopOpacity="0.1" />
        <stop offset="1" stopColor="#7a84c8" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="town-spark" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
        <stop offset="0.4" stopColor="#cfe0ff" stopOpacity="0.5" />
        <stop offset="1" stopColor="#cfe0ff" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

// 小羊在场景一、二中的全部动作
function townLambPose(f) {
  if (f < 86) return null;
  // ---------- 场景一：探头张望（正面） ----------
  if (f < 150) {
    const up = prog(f, 90, 114);
    const headDy = lerp(140, 0, easeOutBack(up, 1.5));
    const blink1 = envelope(f, 116, 118, 121, 126);
    const blink2 = envelope(f, 133, 135, 137, 142);
    const eyeOpen = 1 - Math.max(blink1, blink2);
    const tilt = lerp(9, -7, easeInOut(prog(f, 102, 132))) + Math.sin(f * 0.11) * 2.5;
    const excited = f >= 128;
    const crouch = prog(f, 140, 150);
    return {
      x: 335,
      y: 1650,
      scale: 1.12,
      headDy,
      headTilt: tilt,
      eye: excited && blink1 <= 0 && blink2 <= 0 ? 'sparkle' : 'open',
      eyeOpen,
      mouth: excited ? 'open' : 'smile',
      lookX: Math.sin(f * 0.085) * 0.9,
      lookY: -0.3,
      earSwing: 12 * envelope(f, 108, 116, 132, 146) + Math.sin(f * 0.2) * 3,
      armL: 16,
      armR: -16,
      scarfSwing: 6 + Math.sin(f * 0.09) * 4,
      bellSwing: Math.sin(f * 0.1) * 5,
      bodyDy: crouch * 14,
      squash: crouch * 0.14,
      shadow: 0.6,
    };
  }
  // ---------- 场景二：蹦到街道中央亮相（正面，150–166） ----------
  if (f < 166) {
    const t = prog(f, 150, 166);
    const e = easeInOut(t);
    const air = Math.sin(t * Math.PI);
    const land = prog(t, 0.84, 1);
    return {
      x: lerp(335, WALK_FROM.x, e),
      y: lerp(1650, WALK_FROM.y, e) - air * 140,
      scale: lerp(1.12, BASE_SCALE, e),
      squash: -0.2 * air + land * 0.22,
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
  // ---------- 原地转身小跳（166–180）：跳到最高点时从正面切换为背面，落地即面朝钟楼 ----------
  if (f < 180) {
    const t = prog(f, 166, 180);
    const crouch = t < 0.2 ? Math.sin((t / 0.2) * Math.PI) : 0;
    const hopT = clamp01((t - 0.16) / 0.84);
    const air = Math.sin(hopT * Math.PI);
    const land = Math.sin(clamp01((t - 0.78) / 0.22) * Math.PI);
    const turnS = clamp01((t - 0.24) / 0.56);
    const sx = 1 - Math.sin(turnS * Math.PI) * 0.86; // 水平压扁再展开 = 转身
    const back = f >= 174;
    const k = easeInOut(turnS);
    return {
      view: back ? 'back' : 'front',
      squeeze: sx,
      x: WALK_FROM.x,
      y: WALK_FROM.y - air * 86 + crouch * 8,
      scale: BASE_SCALE,
      squash: 0.22 * (1 - clamp01(t / 0.2)) - 0.16 * air + 0.2 * land,
      bodyRot: back ? 0 : 3 * air,
      headTilt: back ? lerp(-3, -1, k) : 5 * air,
      eye: 'happy',
      mouth: 'open',
      legL: { lift: 0.55 * air, dx: -5 * air, rot: -8 * air },
      legR: { lift: 0.55 * air, dx: 5 * air, rot: 8 * air },
      armL: back ? lerp(72, 14, k) : 16 + 104 * air,
      armR: back ? lerp(-72, -14, k) : -16 - 104 * air,
      earSwing: back ? lerp(18, 0, k) : -10 * air,
      scarfSwing: back ? lerp(36, 94, k) : 8 + 30 * air,
      bellSwing: 20 * air,
      tailSwing: 0,
      shadow: 1 - air * 0.4,
    };
  }
  // ---------- 准备出发（180–186）→ 沿街走向钟楼（186–266）→ 停下仰望（266–300） ----------
  const phase = walkPhase(f);
  const wp = backWalkPose(phase, 1);
  const walking = 1 - easeInOut(prog(f, WALK_END - 2, WALK_END + 8)); // 266 之后收步
  const settle = envelope(f, WALK_END, WALK_END + 3, WALK_END + 6, WALK_END + 18); // 停下时身体轻微下沉再回弹
  const ready = envelope(f, 180, 183, 185, 190); // 出发前的准备：身体前倾、蓄力
  const look = easeInOut(prog(f, 268, 286)); // 停下后抬头看钟楼
  const scarfIn = easeInOut(prog(f, 180, 200)); // 转身时飘起的围巾慢慢落回
  const x = walkX(f);
  const y = walkY(f);
  const scale = walkScale(f);
  return {
    view: 'back',
    x,
    y,
    scale,
    bodyDy: wp.bodyDy * walking + 7 * ready + 12 * settle,
    squash: wp.squash * walking + 0.09 * ready + 0.12 * settle,
    bodyRot: wp.bodyRot * walking - 4 * look,
    legL: { lift: wp.legL.lift * walking, dx: wp.legL.dx * walking, rot: wp.legL.rot * walking },
    legR: { lift: wp.legR.lift * walking, dx: wp.legR.dx * walking, rot: wp.legR.rot * walking },
    armL: lerp(14, wp.armL, walking) + 18 * ready + 4 * look,
    armR: lerp(-14, wp.armR, walking) - 18 * ready - 4 * look,
    headTilt: wp.headTilt * walking - 15 * look,
    headDx: wp.headDx * walking,
    headDy: wp.headDy * walking + 5 * ready - 6 * look,
    earSwing: lerp(wp.earSwing, 6, 1 - walking) + 6 * ready + 14 * look,
    scarfSwing: lerp(94, lerp(24, wp.scarfSwing, walking), scarfIn) - 8 * look,
    tailSwing: wp.tailSwing * walking + 4 * Math.sin(f * 0.25) * look,
    shadow: 1,
  };
}

export function TownScene() {
  const f = useCurrentFrame();

  // ---------- 镜头：缓慢推进 + 行走时极轻微的步伐律动 ----------
  const camS = 1 + 0.13 * easeInOut(prog(f, 0, 300));
  const camLift = -26 * easeInOut(prog(f, 0, 300));
  const walkAmt = prog(f, 188, 202) * (1 - prog(f, 258, 270));
  const shx = 1.8 * Math.sin(f * 0.44) * walkAmt;
  const shy = 1.4 * Math.sin(f * 0.88) * walkAmt;
  const camT = `translate(${540 + shx} ${960 + shy}) scale(${camS}) translate(-540 ${-960 - camLift})`;

  // ---------- 各层视差：小羊自己向前走，各层只做温和的推进（近快远慢） ----------
  const walkE = easeInOut(prog(f, 180, 276));
  const farS = 1 + 0.22 * walkE;
  const farT = `translate(540 1000) scale(${farS}) translate(-540 -1000)`;
  const zt = easeIn(prog(f, 272, 300));
  const zoomS = 1 + 3.3 * zt;
  const zoomT = `translate(${lerp(0, -100, zt)} ${lerp(0, 34, zt)}) translate(648 812) scale(${zoomS}) translate(-648 -812)`;
  const midFarS = 1 + 0.08 * walkE;
  const midFarT = `translate(540 1000) scale(${midFarS}) translate(-540 -1000)`;
  const midNearS = 1 + 0.12 * walkE;
  const midNearT = `translate(540 1000) scale(${midNearS}) translate(-540 -1000)`;
  const nearS = 1 + 0.16 * walkE;
  const nearT = `translate(540 1000) scale(${nearS}) translate(-540 -1000)`;
  // 前景（雪堆掩体、顶部大灯笼、雪枝）在小羊蹦出来后向镜头外掠过
  const fgS = 1 + 1.6 * easeIn(prog(f, 150, 178));
  const fgT = `translate(540 1000) scale(${fgS}) translate(-540 -1000)`;
  const fgOp = 1 - prog(f, 164, 178);

  // 小羊在钟楼脚下，272 帧后随钟楼一起被镜头推进（和塔基保持贴合）
  const cx0 = 540 + (648 - 540) * farS;
  const cy0 = 1000 + (812 - 1000) * farS;
  const cxz = 540 + (648 - 100 * zt - 540) * farS;
  const cyz = 1000 + (812 + 34 * zt - 1000) * farS;
  const lambZoomT = zt > 0.0001 ? `translate(${cxz} ${cyz}) scale(${zoomS}) translate(${-cx0} ${-cy0})` : '';

  // ---------- 小羊 ----------
  const pose = townLambPose(f);

  // ---------- 每一步：蹄印（留在雪地上）+ 脚下雪雾/金粒 ----------
  const hoofprints = [];
  const stepPuffs = [];
  STEP_FRAMES.forEach((sf, k) => {
    const age = f - sf;
    if (age < 0) return;
    const px = walkX(sf);
    const py = walkY(sf);
    const sc = walkScale(sf);
    const side = k % 2 ? 1 : -1;
    // 蹄印（一直留在雪地上，随距离缩小）
    hoofprints.push(
      <g key={`hoof${k}`} opacity={0.42 * Math.min(1, age / 4)} fill="#465a98">
        <ellipse cx={px + side * 6 * sc} cy={py - 3 * sc} rx={7.5 * sc} ry={4.4 * sc} />
        <ellipse cx={px + side * 6 * sc - 11 * sc} cy={py + 1 * sc} rx={7.5 * sc} ry={4.4 * sc} />
        <ellipse cx={px + side * 6 * sc + 11 * sc} cy={py + 1 * sc} rx={7.5 * sc} ry={4.4 * sc} />
      </g>
    );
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
            fill={j % 2 ? '#eef4ff' : 'url(#town-golddot)'}
            opacity={(1 - age / 16) * 0.75}
          />
        );
      }
    }
  });

  // ---------- 转身落地的小雪雾光环 ----------
  const turnPuff = envelope(f, 176, 180, 184, 196);
  // ---------- 停下仰望时头顶的小星光 ----------
  const lookStar = envelope(f, 276, 282, 290, 300);

  // ---------- 街上的雪地闪光 ----------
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

  return (
    <AbsoluteFill style={{ background: C.night.top, opacity: fadeIn }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        <SkyDefs />
        <TownDefs id="town" />
        <LanternDefs id="town" />
        <LambDefs id="town" />
        <ParticleDefs id="town" />

        <g transform={camT}>
          {/* ================= 天空 ================= */}
          <rect x="-300" y="-300" width="1680" height="2500" fill="url(#town-sky)" />
          <ellipse cx="560" cy="1030" rx="760" ry="420" fill="url(#town-horizon)" opacity={0.75 + 0.25 * prog(f, 0, 120)} />
          <Stars frame={f} count={100} seed={3} yMax={980} twinkle={0.06} />
          {/* 月亮 */}
          <g transform="translate(836 300)">
            <circle r="340" fill="url(#town-moonHalo)" opacity="0.75" />
            <circle r="150" fill="url(#town-moonHalo)" opacity="0.55" />
            <circle r="84" fill="url(#town-moon)" />
            <circle cx="-26" cy="-18" r="15" fill="#d9b26a" opacity="0.22" />
            <circle cx="22" cy="20" r="20" fill="#d9b26a" opacity="0.18" />
            <circle cx="30" cy="-32" r="9" fill="#d9b26a" opacity="0.2" />
            <circle cx="-34" cy="30" r="8" fill="#d9b26a" opacity="0.16" />
          </g>
          {/* 薄云 */}
          <ellipse cx={200 + Math.sin(f * 0.006) * 30} cy="430" rx="260" ry="46" fill="url(#town-cloud)" />
          <ellipse cx={880 - Math.sin(f * 0.005) * 26} cy="600" rx="300" ry="52" fill="url(#town-cloud)" opacity="0.8" />
          <ellipse cx={420 + Math.sin(f * 0.004) * 20} cy="740" rx="340" ry="54" fill="url(#town-cloud)" opacity="0.6" />

          {/* ================= 远景：山丘 + 远处小镇 + 钟楼 ================= */}
          <g transform={farT}>
            <g transform={zoomT}>
              <Hills id="town" baseY={1062} frame={f} />
            </g>
            <FarTown id="town" baseY={1070} seed={50} frame={f} lit={1} />
            <g transform={zoomT}>
              <FarTower id="town" x={648} baseY={1068} h={336} />
            </g>
          </g>

          {/* ================= 雪地街道（地面只放雪地、蹄印、暖光） ================= */}
          <g>
            <rect x="-200" y="1000" width="1480" height="1000" fill="url(#town-ground)" />
            {/* 街道中央（更亮的雪面） */}
            <path d="M 392 1012 L 688 1012 L 1010 1960 L 70 1960 Z" fill="#b6c6ef" opacity="0.5" />
            <path d="M 420 1012 L 660 1012 L 880 1960 L 200 1960 Z" fill="#c9d7f7" opacity="0.35" />
            {/* 暖光倒影 */}
            <ellipse cx="300" cy="1420" rx="300" ry="120" fill="url(#town-warmPool)" opacity="0.75" />
            <ellipse cx="790" cy="1440" rx="300" ry="120" fill="url(#town-warmPool)" opacity="0.7" />
            <ellipse cx="540" cy="1300" rx="420" ry="150" fill="url(#town-warmPool)" opacity="0.45" />
            {/* 原有的一串小蹄印（通向钟楼） */}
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
            {/* 小羊走过留下的蹄印 */}
            {hoofprints}
            {groundSparks}
          </g>

          {/* ================= 中远景：第一排房屋（屋檐灯笼）+ 高处灯笼串 ================= */}
          <g transform={midFarT}>
            <House id="town" x={80} y={940} w={250} h={170} roofH={98} seed={11} variant={0} frame={f} litAt={8} chimney eaveLanterns />
            <House id="town" x={750} y={940} w={300} h={170} roofH={104} seed={12} variant={1} frame={f} litAt={16} eaveLanterns />
            {/* 街道上空：远景灯笼串，挂在两栋房子的屋檐之间 */}
            <LanternString id="town" x1={346} y1={956} x2={730} y2={956} sag={42} count={6} s={0.3} frame={f} litAt={34} litStep={5} seed={1} />
          </g>

          {/* ================= 中景：第二排房屋（屋檐灯笼）+ 灯笼串 + 两侧灯杆 ================= */}
          <g transform={midNearT}>
            <House id="town" x={-30} y={1040} w={330} h={290} roofH={152} seed={21} variant={2} frame={f} litAt={22} doorLantern eaveLanterns />
            <House id="town" x={780} y={1040} w={360} h={290} roofH={156} seed={22} variant={0} frame={f} litAt={30} doorLantern chimney eaveLanterns />
            {/* 街道上空：中景灯笼串（位于画面中上部，远离地面和小羊行走路线） */}
            <LanternString id="town" x1={318} y1={1058} x2={762} y2={1058} sag={54} count={7} s={0.4} frame={f} litAt={42} litStep={5} seed={2} />
            <ChineseKnot id="town" x={407} y={1092} s={0.6} frame={f} seed={5} />
            <ChineseKnot id="town" x={673} y={1092} s={0.6} frame={f} seed={7} />
            {/* 街道两侧灯杆（远） */}
            <LampPost id="town" x={336} y={1358} h={260} s={0.46} side={1} frame={f} lit={l(60)} seed={3} />
            <LampPost id="town" x={750} y={1358} h={260} s={0.46} side={-1} frame={f} lit={l(66)} seed={4} />
          </g>

          {/* ================= 小羊（街道中央 → 沿街走向钟楼脚下） ================= */}
          {pose && (
            <g>
              {/* 小羊身后的暖色轮廓光 */}
              <ellipse cx={pose.x} cy={pose.y - 250 * pose.scale} rx={250 * pose.scale} ry={270 * pose.scale} fill="url(#town-warmPool)" opacity={0.55} />
              {/* 转身落地的小雪雾光环 */}
              {turnPuff > 0 && (
                <g opacity={turnPuff}>
                  <ellipse cx={WALK_FROM.x} cy={1586} rx={70 + (1 - turnPuff) * 100} ry={14 + (1 - turnPuff) * 20} fill="none" stroke="#fff3d2" strokeWidth={5 * turnPuff + 1} opacity="0.8" />
                  {Array.from({ length: 8 }, (_, i) => {
                    const a = -Math.PI / 2 + (i - 3.5) * 0.36;
                    const d = (1 - turnPuff) * 130 + 26;
                    return <circle key={i} cx={WALK_FROM.x + Math.cos(a) * d} cy={1586 + Math.sin(a) * d * 0.45} r={8 * turnPuff + 1.5} fill="#fff6e6" opacity="0.9" />;
                  })}
                </g>
              )}
              {/* 脚下的雪雾与金粒（跟随每一步） */}
              {stepPuffs}
              {/* 272 帧后：小羊随钟楼一起被镜头推进 */}
              <g transform={lambZoomT || undefined}>
                {/* 转身时水平压扁再展开 */}
                {pose.squeeze !== undefined && pose.squeeze < 0.999 ? (
                  <g transform={`translate(${pose.x} 0) scale(${Math.max(0.1, pose.squeeze)} 1) translate(${-pose.x} 0)`}>
                    <Lamb id="town" {...pose} />
                  </g>
                ) : (
                  <Lamb id="town" {...pose} />
                )}
                {/* 仰望钟楼时头顶冒出的小星光 */}
                {lookStar > 0 && (
                  <g transform={`translate(${pose.x + 24} ${pose.y - 426 * pose.scale - 10}) scale(${0.42 + 0.34 * lookStar})`} opacity={lookStar}>
                    <path d="M 0 -24 L 6.5 -6.5 L 24 0 L 6.5 6.5 L 0 24 L -6.5 6.5 L -24 0 L -6.5 -6.5 Z" fill="#ffe08a" />
                    <circle r="5.5" fill="#fffbe8" />
                  </g>
                )}
              </g>
            </g>
          )}

          {/* ================= 近景：第三排房屋（小羊从左侧屋角后探出）+ 两侧灯杆（近） ================= */}
          <g transform={nearT}>
            <PineTree id="town" x={60} y={1120} h={230} s={0.9} />
            <PineTree id="town" x={1030} y={1110} h={240} s={0.95} />
            <House id="town" x={-220} y={1220} w={470} h={430} roofH={215} seed={31} variant={1} frame={f} litAt={46} doorLantern chimney eaveLanterns />
            <House id="town" x={830} y={1220} w={520} h={430} roofH={215} seed={32} variant={2} frame={f} litAt={54} doorLantern eaveLanterns />
            <SnowBank id="town" x={180} y={1668} w={300} h={110} seed={3} />
            <SnowBank id="town" x={905} y={1672} w={320} h={118} seed={4} />
            {/* 街道两侧灯杆（近）：立在道路边缘，灯笼远高于地面，不挡小羊 */}
            <LampPost id="town" x={288} y={1600} h={380} s={0.62} side={1} frame={f} lit={l(70)} seed={5} />
            <LampPost id="town" x={794} y={1600} h={380} s={0.62} side={-1} frame={f} lit={l(76)} seed={6} />
          </g>

          {/* ================= 前景：大雪堆（小羊的掩体）、顶部大灯笼、雪枝（小羊蹦出后掠过镜头） ================= */}
          <g transform={fgT} opacity={fgOp}>
            {/* 雪枝 */}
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
            {/* 顶部两盏近景大灯笼（从画面上方垂下） */}
            <Lantern id="town" x={66} y={-66} s={1.62} swing={Math.sin(f * 0.06) * 4.5} lit={l(18)} string={40} fu />
            <Lantern id="town" x={1016} y={-84} s={1.46} swing={Math.sin(f * 0.055 + 1.4) * 4.5} lit={l(26)} string={40} fu />
            {/* 小羊藏身的雪堆 */}
            <SnowBank id="town" x={380} y={1900} w={620} h={420} seed={5} />
            {/* 右下角雪石 */}
            <g transform="translate(1010 1800)">
              <path d="M -110 130 Q -90 20 0 0 Q 96 16 120 130 Z" fill="#1c2a5e" />
              <path d="M -96 44 Q -70 -6 0 -18 Q 70 -4 100 40 Q 50 14 0 22 Q -48 12 -96 44 Z" fill="#e3ecff" opacity="0.92" />
            </g>
          </g>

          {/* ================= 金色浮尘 + 雪花 ================= */}
          <GoldDust id="town" frame={f} count={22} seed={31} rise={0.9} size={0.85} opacity={0.85} />
          <Snow id="town" frame={f} count={80} seed={7} speed={2.0} size={3.0} opacity={0.8} />
          <Snow id="town" frame={f} count={18} seed={17} speed={3.4} size={1} opacity={0.75} near wind={0.5} />
        </g>
      </svg>

      {/* ================= 字幕 ================= */}
      <Subtitle text="新的一年，正在悄悄走来……" frame={f} inAt={26} outAt={128} top={104} size={48} />
      <Subtitle text="带着满满的心意，出发！" frame={f} inAt={188} outAt={258} top={104} size={48} />

      {/* 推向钟楼时的金色光晕（与根组件的转场闪光衔接） */}
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 42%, rgba(255,240,200,0.95) 0%, rgba(255,210,120,0.75) 35%, rgba(255,160,70,0.3) 65%, rgba(255,160,70,0) 100%)', opacity: easeIn(prog(f, 280, 300)), pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
}
