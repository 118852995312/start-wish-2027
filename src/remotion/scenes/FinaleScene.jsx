import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  FONT,
  rand,
  clamp01,
  lerp,
  prog,
  easeInOut,
  easeOut,
  easeIn,
  easeOutBack,
  envelope,
  nameFontSize,
  blessingFontSize,
  W,
} from '../theme.js';
import { Lamb, LambDefs } from '../components/Lamb.jsx';
import { RedEnvelope, EnvelopeRays, EnvelopeDefs } from '../components/RedEnvelope.jsx';
import { Fireworks, FireworksDefs } from '../components/Fireworks.jsx';
import { NightTownBackdrop, cameraViewBox } from '../components/NightTownBackdrop.jsx';
import { GoldText3D, GoldDivider } from '../components/TextFx.jsx';

// ============================================================================
// 场景五：小羊送出专属祝福（630 ~ 870 帧 / 21 ~ 29 秒；本文件内 f = 全局帧 - 630）
//   背景与场景四共用同一片「烟花夜空 + 小镇屋顶」世界，630 帧处无缝衔接（不换色、不闪白）：
//   帧号连续：本场景的 f 对应场景四的 180 + f（星星、金粉、灯笼摇摆、屋顶都接着走）
//   0–32    小羊抱着红包，红包缓缓升起、飞向画面中央
//   6/24/46/66  夜空上方再放 4 发远处的小烟花（随后安静下来）
//   58–72   红包封口翻开
//   70 起   金光喷薄而出，红包化作金粉
//   94 起   收件人名字、祝福语、署名依次浮现；小羊在右下角开心挥手
//   0–179   原 27 秒时间轴完全不变；结尾停在祝福语上（不黑屏），金色粒子缓缓变淡
//   180–239 新增 2 秒（27–29s）：画面主体静止——祝福信与全部文字、背景、装饰保持 27s 末的状态，
//           小羊姿态定格在 179 帧，只叠加自然眨眼（睁眼 → 眨眼 → 睁眼），不新增其他动作
// ============================================================================

// 延续自场景四的夜空世界（帧号偏移：全局 630 帧 = 场景四第 180 帧）
const CONT = 180;

// 承接场景四最后一帧仍在消散的几发烟花（start = 场景四的起始帧 - 180），保证 630 帧处不跳变
const CARRY_BURSTS = [
  { start: 132 - CONT, x: 540, y: 330, r: 240, pal: 'redgold', type: 'chrys', count: 46, life: 60, w: 4.6, seed: 127 },
  { start: 136 - CONT, x: 840, y: 1130, r: 170, pal: 'gold', type: 'willow', count: 28, life: 72, w: 4.0, seed: 143 },
  { start: 146 - CONT, x: 780, y: 440, r: 200, pal: 'orange', type: 'chrys', count: 38, life: 54, w: 4.0, seed: 129 },
  { start: 154 - CONT, x: 540, y: 520, r: 260, pal: 'gold', type: 'willow', count: 40, life: 84, w: 4.4, seed: 130 },
  { start: 162 - CONT, x: 200, y: 600, r: 170, pal: 'red', type: 'peony', count: 30, life: 50, w: 3.8, seed: 131 },
  { start: 168 - CONT, x: 880, y: 600, r: 170, pal: 'gold', type: 'peony', count: 30, life: 50, w: 3.8, seed: 132 },
];

// 结尾夜空里的 4 发远处小烟花
const FIN_BURSTS = [
  { start: 6, x: 190, y: 300, r: 150, pal: 'gold', type: 'willow', count: 28, life: 74, w: 3.2, seed: 201 },
  { start: 24, x: 890, y: 260, r: 150, pal: 'red', type: 'peony', count: 28, life: 58, w: 3.4, seed: 202 },
  { start: 46, x: 150, y: 420, r: 125, pal: 'orange', type: 'chrys', count: 26, life: 54, w: 3.0, seed: 203 },
  { start: 66, x: 930, y: 400, r: 130, pal: 'gold', type: 'ring', count: 26, life: 54, w: 3.2, seed: 204 },
];

const ALL_BURSTS = [...CARRY_BURSTS, ...FIN_BURSTS];

function finaleDefs() {
  return (
    <defs>
      <radialGradient id="fin-pool" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.7" />
        <stop offset="0.5" stopColor="#ffc06a" stopOpacity="0.3" />
        <stop offset="1" stopColor="#ffc06a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="fin-groundShadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#0a1030" stopOpacity="0.5" />
        <stop offset="0.6" stopColor="#0a1030" stopOpacity="0.22" />
        <stop offset="1" stopColor="#0a1030" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="fin-star" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fffbe8" stopOpacity="1" />
        <stop offset="0.35" stopColor="#ffe08a" stopOpacity="0.85" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

// 27s 之后（f ≥ 180）进入「静止展示」段：小羊姿态定格在 27.0s 最后一帧（t = 179），
// 只叠加自然眨眼；前面 0–179 帧的动画与之前完全一致
const HOLD_FROM = 180;

function finaleLambPose(f) {
  const t = Math.min(f, HOLD_FROM - 1); // 姿态时间：179 帧之后定格（位置 / 表情 / 造型不变）
  const hold = 1 - easeInOut(prog(t, 24, 42));
  const waveT = easeInOut(prog(t, 38, 56));
  const wave = Math.sin(t * 0.42) * waveT;
  const hop = envelope(t, 32, 38, 42, 50);
  // 新增 2 秒里的自然眨眼（只在 f ≥ 180 生效；前 27 秒为 0）
  const blinkA = envelope(f, 188, 190, 191, 195);
  const blinkB = envelope(f, 228, 230, 231, 235);
  const holdBlink = f >= HOLD_FROM ? Math.max(blinkA, blinkB) : 0;
  return {
    x: 790,
    y: 1800,
    scale: 0.94,
    bodyDy: 5 * Math.sin(t * 0.11) * waveT - 16 * hop,
    squash: 0.02 * Math.sin(t * 0.11) + 0.14 * envelope(t, 50, 52, 54, 62) - 0.1 * hop,
    bodyRot: 2.2 * Math.sin(t * 0.07),
    headTilt: lerp(-4, 5, waveT) + 4 * Math.sin(t * 0.13) * waveT,
    lookX: lerp(-0.9, 0.15, waveT),
    lookY: lerp(-1.0, -0.25, waveT),
    eye: f >= HOLD_FROM ? 'sparkle' : waveT > 0.6 && Math.sin(t * 0.11) > 0.1 ? 'happy' : 'sparkle',
    eyeOpen: 1 - 0.93 * holdBlink, // 停顿段：睁眼 1 → 眨眼约 0.07（闭合成一条线）→ 睁开
    mouth: 'open',
    armL: lerp(58, 22, 1 - hold),
    armR: lerp(-58, -146 + wave * 18, waveT),
    earSwing: 5 * Math.sin(t * 0.16) + 7 * waveT,
    scarfSwing: 8 + 10 * Math.sin(t * 0.12),
    bellSwing: 9 * Math.sin(t * 0.14),
    shadow: 1,
  };
}

export function FinaleScene({ receiver = '倩倩', blessing = '', sender = '小明' }) {
  const f = useCurrentFrame();
  const pose = finaleLambPose(f);

  // ---------- 镜头：接住场景四最后一帧（centerY 910 / zoom 1.085），再缓慢推近并略微下移 ----------
  const camE = easeInOut(prog(f, 0, 180));
  const finZoom = 1.085 + 0.045 * camE;
  const finCenterY = 910 + 65 * camE;
  const viewBox = cameraViewBox({ centerY: finCenterY, zoom: finZoom });

  // ---------- 夜空亮度：承接场景四最后一发的余晖，再叠加结尾 4 发远处小烟花 ----------
  let energy = 0.42 * Math.exp(-f / 12);
  for (const b of FIN_BURSTS) {
    const age = f - b.start;
    if (age >= 0 && age < 40) energy = Math.max(energy, Math.exp(-age / 14));
  }

  // 金色粒子缓缓变淡（背景与文字保持不动）
  const particleFade = prog(f, 128, 176);
  const glitterOp = 1 - 0.62 * particleFade;
  const dustOp = 0.75 - 0.45 * particleFade;

  // ---------- 红包 ----------
  const fly = easeInOut(prog(f, 0, 32));
  const envOp = 1 - prog(f, 84, 104);
  const diss = easeIn(prog(f, 84, 104));
  const envX = lerp(640, 540, fly) - Math.sin(fly * Math.PI) * 34;
  const envY = lerp(1318, 628, fly) - Math.sin(fly * Math.PI) * 46 + 9 * Math.sin((f - 32) * 0.11) * prog(f, 32, 44) - 70 * diss;
  const envS = lerp(0.58, 1.05, fly) + 0.18 * diss;
  const envRot = lerp(-8, 0, fly) + 1.6 * Math.sin((f - 32) * 0.08) * prog(f, 32, 44);
  const flap = 1 - 2 * easeInOut(prog(f, 58, 72));
  const open = easeOut(prog(f, 70, 88));
  const raysOp = easeOut(prog(f, 70, 90)) * (1 - prog(f, 98, 124));
  const envGlow = 0.25 * prog(f, 32, 56) + 0.95 * envelope(f, 70, 84, 102, 118);

  // 红包化作的金粉
  const envSparks = [];
  if (f >= 86 && f < 134) {
    const age = f - 86;
    for (let i = 0; i < 36; i++) {
      const a = rand(i + 200) * Math.PI * 2;
      const sp = 3 + rand(i + 240) * 11;
      const x = 540 + Math.cos(a) * sp * age * 1.1;
      const y = 760 + Math.sin(a) * sp * age * 0.9 - 1.4 * age + 0.05 * age * age;
      const r = (4 + rand(i + 280) * 5) * Math.max(0.2, 1 - age / 48);
      envSparks.push(<circle key={i} cx={x} cy={y} r={r} fill="url(#fin-star)" opacity={Math.max(0, 1 - age / 46)} />);
    }
  }

  // 飘落的金色星光（缓缓变淡）
  const stars = [];
  const starFade = 1 - prog(f, 150, 178);
  for (let i = 0; i < 40; i++) {
    const bx = rand(i + 600) * W;
    const sp = 1.4 + rand(i + 640) * 2.2;
    const y = ((rand(i + 680) * 1500 + f * sp) % 1700) - 60;
    const x = bx + Math.sin(f * 0.03 + i) * 30;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(f * 0.08 + i * 1.9));
    const s = 5 + rand(i + 720) * 7;
    stars.push(
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={tw * starFade * 0.85}>
        <circle r="1.6" fill="url(#fin-star)" opacity="0.6" />
        <path d="M 0 -1.1 L 0.26 -0.26 L 1.1 0 L 0.26 0.26 L 0 1.1 L -0.26 0.26 L -1.1 0 L -0.26 -0.26 Z" fill="#fff3c4" />
      </g>
    );
  }

  // ---------- 文字时间线（与之前保持一致） ----------
  const tSend = easeOut(prog(f, 94, 106));
  const tName = clamp01((f - 98) / 14);
  const tSuffix = easeOut(prog(f, 108, 120));
  const tDiv = easeOut(prog(f, 114, 124));
  const tBless = easeOut(prog(f, 118, 134));
  const tFrom = easeOut(prog(f, 130, 142));
  const tSeal = prog(f, 136, 144);
  const tTag = easeOut(prog(f, 138, 150));

  const nSize = nameFontSize(receiver, 104, 46, 850);
  const bSize = blessingFontSize(blessing);
  const nameScale = lerp(0.6, 1, easeOutBack(tName, 1.8));
  const sealS = lerp(1.7, 1, easeOutBack(clamp01(tSeal), 2.2));

  return (
    <AbsoluteFill style={{ background: '#020617' }}>
      <svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0 }}>
        {finaleDefs()}
        <LambDefs id="fin" />
        <EnvelopeDefs id="fin" />
        <FireworksDefs id="fin" />

        {/* 夜空小镇背景：与场景四共用，时间帧连续（场景四第 180 帧 = 本场景第 0 帧） */}
        <NightTownBackdrop
          id="fin"
          frame={CONT + f}
          starFrame={540 + CONT + f}
          dustFrame={200 + CONT + f}
          energy={energy}
          glitterOp={glitterOp}
          dustOp={dustOp}
        >
          <Fireworks id="fin" bursts={ALL_BURSTS} frame={f} />
        </NightTownBackdrop>

        {/* 小羊脚下的暖光与影子（落在屋前雪坡上） */}
        <ellipse cx="790" cy="1806" rx="270" ry="46" fill="url(#fin-pool)" opacity={0.6} />
        <ellipse cx="790" cy="1808" rx="230" ry="40" fill="url(#fin-groundShadow)" />

        {/* 红包：金光 → 红包 → 金粉 */}
        {raysOp > 0.01 && <EnvelopeRays id="fin" x={540} y={envY + 96 * envS} open={raysOp} frame={f} s={1.05} />}
        {envOp > 0.01 && (
          <RedEnvelope id="fin" x={envX} y={envY} s={envS} rot={envRot} flap={flap} open={open} glow={envGlow} opacity={envOp} />
        )}
        {envSparks}

        {/* 小羊 */}
        <Lamb id="fin" {...pose} />

        {/* 飘落的金色星光 */}
        {stars}
      </svg>

      {/* 文字区柔和的深蓝衬底，保证祝福语清晰 */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 620px 480px at 50% 36%, rgba(5,9,30,0.6) 0%, rgba(5,9,30,0.4) 48%, rgba(5,9,30,0) 100%)',
          opacity: tSend * 0.95,
          pointerEvents: 'none',
        }}
      />

      {/* ================= 文字层（结尾停在这里，不淡出） ================= */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {/* 送给 */}
        <div
          style={{
            position: 'absolute',
            top: 402,
            left: 0,
            width: '100%',
            textAlign: 'center',
            fontFamily: FONT.serif,
            fontWeight: 700,
            fontSize: 36,
            letterSpacing: lerp(20, 12, tSend),
            paddingLeft: lerp(20, 12, tSend),
            color: '#ffd98a',
            textShadow: '0 0 16px rgba(255,150,60,0.8), 0 2px 8px rgba(4,8,30,0.85)',
            opacity: tSend,
            transform: `translateY(${(1 - tSend) * 16}px)`,
          }}
        >
          — 送 给 —
        </div>

        {/* 收件人名字（金色立体字） */}
        <div style={{ position: 'absolute', top: 448, left: 0, width: '100%', display: 'flex', justifyContent: 'center', opacity: clamp01(tName * 3) }}>
          <div style={{ transform: `scale(${nameScale})`, transformOrigin: '50% 60%' }}>
            <GoldText3D text={receiver} size={nSize} font={FONT.display} weight={400} letterSpacing={6} depth={12} layers={7} glow={1.0} shine={prog(f, 116, 146)} />
          </div>
        </div>

        {/* 的新年祝福（保留红色描边，阴影改深蓝） */}
        <div
          style={{
            position: 'absolute',
            top: 448 + Math.round(nSize * 1.14) + 8,
            left: 0,
            width: '100%',
            textAlign: 'center',
            fontFamily: FONT.display,
            fontSize: 44,
            letterSpacing: 12,
            paddingLeft: 12,
            color: '#ffe9b8',
            textShadow: '0 2px 0 #7a1014, 0 0 20px rgba(255,160,70,0.8), 0 4px 14px rgba(4,8,30,0.8)',
            opacity: tSuffix,
            transform: `translateY(${(1 - tSuffix) * 16}px)`,
          }}
        >
          的新年祝福
        </div>

        {/* 分隔线 */}
        <div style={{ position: 'absolute', top: 448 + Math.round(nSize * 1.14) + 72, left: 0, width: '100%', display: 'flex', justifyContent: 'center', opacity: tDiv }}>
          <GoldDivider width={lerp(100, 400, tDiv)} />
        </div>

        {/* 祝福语 + 署名 */}
        <div
          style={{
            position: 'absolute',
            top: 448 + Math.round(nSize * 1.14) + 104,
            left: 0,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '0 90px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              maxWidth: 860,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontWeight: 600,
              fontSize: bSize,
              lineHeight: 1.78,
              letterSpacing: 1.5,
              color: '#fff8ea',
              textShadow: '0 2px 5px rgba(4,8,30,0.92), 0 0 24px rgba(255,150,70,0.5)',
              wordBreak: 'break-word',
              opacity: tBless,
              transform: `translateY(${(1 - tBless) * 22}px)`,
            }}
          >
            {blessing}
          </div>
          <div
            style={{
              marginTop: 30,
              alignSelf: 'flex-end',
              marginRight: 40,
              fontFamily: FONT.serif,
              fontWeight: 700,
              fontSize: 40,
              letterSpacing: 3,
              color: '#ffd98a',
              textShadow: '0 2px 5px rgba(4,8,30,0.92), 0 0 18px rgba(255,160,70,0.75)',
              opacity: tFrom,
              transform: `translateY(${(1 - tFrom) * 16}px)`,
            }}
          >
            —— {sender}
          </div>
        </div>

        {/* 福字印章 */}
        <div
          style={{
            position: 'absolute',
            right: 40,
            top: 1466,
            width: 98,
            height: 98,
            borderRadius: 14,
            background: 'linear-gradient(160deg, #e2331f 0%, #c01e1b 55%, #8a1014 100%)',
            border: '3px solid #ffd76a',
            boxShadow: '0 0 26px rgba(255,150,60,0.55), inset 0 0 0 4px rgba(255,215,106,0.35), 0 8px 18px rgba(0,0,0,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `rotate(-7deg) scale(${sealS})`,
            opacity: clamp01(tSeal * 2),
          }}
        >
          <span style={{ fontFamily: FONT.brush, fontSize: 66, lineHeight: 1, color: '#ffe08a', textShadow: '0 0 10px rgba(255,190,80,0.8)' }}>福</span>
        </div>

        {/* 底部小字（放在屋前雪坡上） */}
        <div
          style={{
            position: 'absolute',
            bottom: 16,
            left: 0,
            width: '100%',
            textAlign: 'center',
            fontFamily: FONT.serif,
            fontWeight: 600,
            fontSize: 24,
            letterSpacing: 7,
            color: '#ffd08a',
            textShadow: '0 2px 6px rgba(4,8,30,0.85)',
            opacity: tTag * 0.92,
          }}
        >
          ✦ 2027 · 小羊的新年奇幻夜 ✦
        </div>
      </div>
    </AbsoluteFill>
  );
}
