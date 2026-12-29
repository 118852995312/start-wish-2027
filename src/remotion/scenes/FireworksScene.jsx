import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FONT, clamp01, lerp, prog, easeInOut, easeOut, easeIn, easeOutBack, shake, addShake } from '../theme.js';
import { Fireworks, FireworksDefs } from '../components/Fireworks.jsx';
import { NightTownBackdrop, cameraViewBox } from '../components/NightTownBackdrop.jsx';
import { GoldText3D, PopChars, GoldDivider } from '../components/TextFx.jsx';

// ============================================================================
// 场景四：烟花盛宴（450 ~ 630 帧 / 15 ~ 21 秒；本文件内 f = 全局帧 - 450）
//   0–26    镜头从钟楼屋顶向上摇到夜空
//   4 起    红金烟花连番绽放（多种类型：菊花/牡丹/垂柳/圆环/双层/碎金/爱心）
//   44      「2027」金色立体大字随大烟花登场
//   78      「新年快乐」逐字弹入
//   104     爱心烟花 + 「送给 XX 的新年祝福」
//   152–180 文字与烟花化作金色星光，交给结尾场景
// ============================================================================

const GOLD_FACE = 'linear-gradient(180deg, #fffbe6 0%, #ffefb0 20%, #ffd666 46%, #f5a623 62%, #ffd666 78%, #c07a1c 94%)';

const BURSTS = [
  { start: 4, x: 540, y: 560, r: 340, pal: 'redgold', type: 'chrys', count: 76, life: 74, w: 5.2, rise: 18, riseFrom: 900, expand: 16, seed: 101 },
  { start: 9, x: 215, y: 430, r: 250, pal: 'gold', type: 'willow', count: 42, life: 88, w: 4.6, rise: 14, riseFrom: 700, seed: 102 },
  { start: 14, x: 860, y: 470, r: 260, pal: 'red', type: 'peony', count: 44, life: 60, w: 5.2, rise: 14, riseFrom: 700, seed: 103 },
  { start: 20, x: 540, y: 360, r: 230, pal: 'orange', type: 'double', count: 54, life: 60, w: 4.6, rise: 12, riseFrom: 620, seed: 104 },
  { start: 25, x: 130, y: 660, r: 200, pal: 'red', type: 'chrys', count: 40, life: 56, w: 4.2, seed: 105 },
  { start: 30, x: 940, y: 690, r: 210, pal: 'gold', type: 'chrys', count: 40, life: 58, w: 4.2, seed: 106 },
  { start: 34, x: 420, y: 760, r: 190, pal: 'pink', type: 'peony', count: 36, life: 54, w: 4.4, seed: 107 },
  { start: 37, x: 720, y: 640, r: 210, pal: 'gold', type: 'ring', count: 40, life: 56, w: 4.6, seed: 108 },
  { start: 40, x: 300, y: 520, r: 230, pal: 'redgold', type: 'chrys', count: 44, life: 60, w: 4.4, rise: 12, riseFrom: 500, seed: 109 },
  { start: 44, x: 540, y: 640, r: 400, pal: 'redgold', type: 'double', count: 86, life: 78, w: 5.6, rise: 16, riseFrom: 900, expand: 18, seed: 110 },
  { start: 50, x: 150, y: 350, r: 200, pal: 'gold', type: 'willow', count: 34, life: 80, w: 4.2, seed: 111 },
  { start: 54, x: 930, y: 380, r: 200, pal: 'red', type: 'chrys', count: 38, life: 54, w: 4.2, seed: 112 },
  { start: 62, x: 540, y: 290, r: 190, pal: 'gold', type: 'crackle', count: 44, life: 40, w: 3.6, expand: 10, seed: 113 },
  { start: 68, x: 170, y: 820, r: 180, pal: 'orange', type: 'peony', count: 32, life: 52, w: 4.0, seed: 114 },
  { start: 72, x: 910, y: 840, r: 190, pal: 'gold', type: 'chrys', count: 34, life: 52, w: 4.0, seed: 115 },
  { start: 76, x: 540, y: 600, r: 280, pal: 'red', type: 'ring', count: 46, life: 54, w: 4.4, expand: 12, seed: 116 },
  { start: 79, x: 250, y: 420, r: 220, pal: 'redgold', type: 'chrys', count: 42, life: 58, w: 4.4, rise: 12, riseFrom: 520, seed: 117 },
  { start: 83, x: 840, y: 430, r: 220, pal: 'gold', type: 'peony', count: 40, life: 58, w: 4.6, rise: 12, riseFrom: 520, seed: 118 },
  { start: 90, x: 150, y: 620, r: 180, pal: 'red', type: 'willow', count: 30, life: 74, w: 4.0, seed: 119 },
  { start: 94, x: 930, y: 620, r: 190, pal: 'orange', type: 'double', count: 40, life: 54, w: 4.2, seed: 120 },
  { start: 100, x: 540, y: 560, r: 250, pal: 'gold', type: 'ring', count: 40, life: 50, w: 4.2, expand: 12, seed: 121 },
  { start: 104, x: 540, y: 1150, r: 195, pal: 'pink', type: 'heart', count: 56, life: 70, w: 4.8, rise: 14, riseFrom: 420, expand: 14, seed: 122 },
  { start: 86, x: 165, y: 1170, r: 165, pal: 'gold', type: 'chrys', count: 34, life: 54, w: 4.0, rise: 12, riseFrom: 380, seed: 141 },
  { start: 112, x: 925, y: 1180, r: 165, pal: 'red', type: 'peony', count: 34, life: 54, w: 4.2, rise: 12, riseFrom: 380, seed: 142 },
  { start: 136, x: 840, y: 1130, r: 170, pal: 'gold', type: 'willow', count: 28, life: 72, w: 4.0, seed: 143 },
  { start: 110, x: 200, y: 330, r: 210, pal: 'redgold', type: 'chrys', count: 40, life: 58, w: 4.2, seed: 123 },
  { start: 116, x: 880, y: 340, r: 210, pal: 'gold', type: 'willow', count: 32, life: 78, w: 4.2, seed: 124 },
  { start: 122, x: 140, y: 880, r: 180, pal: 'gold', type: 'peony', count: 32, life: 52, w: 4.0, seed: 125 },
  { start: 126, x: 940, y: 880, r: 180, pal: 'red', type: 'peony', count: 32, life: 52, w: 4.0, seed: 126 },
  { start: 132, x: 540, y: 330, r: 240, pal: 'redgold', type: 'chrys', count: 46, life: 60, w: 4.6, rise: 12, riseFrom: 560, seed: 127 },
  { start: 140, x: 300, y: 420, r: 190, pal: 'gold', type: 'crackle', count: 40, life: 40, w: 3.6, expand: 10, seed: 128 },
  { start: 146, x: 780, y: 440, r: 200, pal: 'orange', type: 'chrys', count: 38, life: 54, w: 4.0, seed: 129 },
  { start: 154, x: 540, y: 520, r: 260, pal: 'gold', type: 'willow', count: 40, life: 84, w: 4.4, seed: 130 },
  { start: 162, x: 200, y: 600, r: 170, pal: 'red', type: 'peony', count: 30, life: 50, w: 3.8, seed: 131 },
  { start: 168, x: 880, y: 600, r: 170, pal: 'gold', type: 'peony', count: 30, life: 50, w: 3.8, seed: 132 },
];

const BIG_SHAKES = [
  { at: 4, amp: 13, decay: 6 },
  { at: 44, amp: 17, decay: 7 },
  { at: 78, amp: 9, decay: 5 },
  { at: 104, amp: 11, decay: 5 },
  { at: 132, amp: 8, decay: 5 },
];

export function FireworksScene({ receiver = '倩倩' }) {
  const f = useCurrentFrame();

  // ---------- 镜头：上摇 + 推进 + 震动 ----------
  const panIn = easeOut(prog(f, 0, 26));
  const centerY = lerp(1260, 960, panIn) - 50 * easeInOut(prog(f, 26, 180));
  let sh = { x: 0, y: 0 };
  for (const s of BIG_SHAKES) sh = addShake(sh, shake(f - s.at, s.amp, s.decay, 2.2));
  const amb = 1.6 * prog(f, 4, 12) * (1 - prog(f, 152, 176));
  sh = addShake(sh, { x: amb * Math.sin(f * 0.9), y: amb * Math.cos(f * 1.2) });
  const zoom = 1.0 + 0.085 * easeInOut(prog(f, 26, 180)) + 0.03 * Math.exp(-Math.max(0, f - 44) / 10) * (f >= 44 ? 1 : 0);
  const viewBox = cameraViewBox({ centerY, zoom, shake: sh });

  // 天空亮度随烟花能量起伏
  let energy = 0;
  for (const b of BURSTS) {
    const age = f - b.start;
    if (age >= 0 && age < 40) energy = Math.max(energy, Math.exp(-age / 14));
  }

  // 散落金粉：出现后不再消失，直接延续到场景五的夜空
  const gOp = prog(f, 14, 50);

  // ---------- 文字时间线 ----------
  const exit = easeIn(prog(f, 152, 172));
  const exitOp = 1 - prog(f, 152, 168);
  const exitT = `translateY(${-exit * 26}px) scale(${1 + exit * 0.05})`;

  const tHappy = easeOut(prog(f, 34, 48));
  const tRib = easeOut(prog(f, 102, 116));
  const tLine = easeOut(prog(f, 96, 108));

  // 「2027」逐字弹入
  const digits = ['2', '0', '2', '7'];
  const scale27 = lerp(2.3, 1, easeOutBack(clamp01((f - 44) / 16), 1.4)) * (1 + exit * 0.05);
  const op27 = clamp01((f - 44) / 4) * exitOp;
  const shine27 = prog(f, 70, 100);

  // 名字越长字号越小，保证整条横幅不超出画面
  const nameSize = Math.max(30, Math.min(54, Math.floor(560 / Math.max(1, [...receiver].length))));

  return (
    <AbsoluteFill style={{ background: '#020617' }}>
      <svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0 }}>
        <FireworksDefs id="fw" />
        {/* 夜空小镇背景（与场景五共用，帧号连续） */}
        <NightTownBackdrop id="fw" frame={f} starFrame={f + 540} dustFrame={f + 200} energy={energy} glitterOp={gOp} dustOp={0.75}>
          <Fireworks id="fw" bursts={BURSTS} frame={f} />
        </NightTownBackdrop>
      </svg>

      {/* 遮罩：让文字区域更易读（柔和的暗角，不是色块） */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 760px 520px at 50% 40%, rgba(4,8,26,0.5) 0%, rgba(4,8,26,0.28) 45%, rgba(4,8,26,0) 100%)',
          opacity: prog(f, 36, 52) * exitOp,
          pointerEvents: 'none',
        }}
      />

      {/* ================= 文字层 ================= */}
      <div style={{ position: 'absolute', inset: 0, transform: exitT, opacity: exitOp }}>
        {/* HAPPY NEW YEAR */}
        <div
          style={{
            position: 'absolute',
            top: 396,
            left: 0,
            width: '100%',
            textAlign: 'center',
            fontFamily: FONT.num,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: lerp(22, 14, tHappy),
            paddingLeft: lerp(22, 14, tHappy),
            color: '#ffe9b8',
            textShadow: '0 0 20px rgba(255,170,70,0.95), 0 2px 8px rgba(0,0,0,0.7)',
            opacity: tHappy,
          }}
        >
          HAPPY NEW YEAR
        </div>

        {/* 2027：逐字弹入 + 高光扫过 */}
        <div style={{ position: 'absolute', top: 428, left: 0, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
          {digits.map((d, i) => {
            const t = clamp01((f - (44 + i * 3)) / 16);
            const s = t <= 0 ? 0.001 : lerp(2.2, 1, easeOutBack(t, 1.6));
            const pulse = t >= 1 ? 1 + 0.018 * Math.sin((f - 56) * 0.18 + i * 0.9) : 1;
            return (
              <div key={i} style={{ transform: `scale(${s * pulse})`, transformOrigin: '50% 70%', opacity: clamp01(t * 4), margin: '0 -6px' }}>
                <GoldText3D text={d} size={282} depth={20} layers={9} glow={1.1} shine={shine27} letterSpacing={0} />
              </div>
            );
          })}
        </div>

        {/* 新年快乐 */}
        <div style={{ position: 'absolute', top: 694, left: 0, width: '100%' }}>
          <PopChars text="新年快乐" frame={f} start={78} step={5} dur={15} size={112} letterSpacing={22} color="#fff0c4" stroke="#8a1014" strokeW={5} />
        </div>

        {/* 金色分隔线 */}
        <div style={{ position: 'absolute', top: 846, left: 0, width: '100%', display: 'flex', justifyContent: 'center', opacity: tLine }}>
          <GoldDivider width={lerp(120, 440, tLine)} />
        </div>

        {/* 送给 XX 的新年祝福 */}
        <div style={{ position: 'absolute', top: 880, left: 0, width: '100%', display: 'flex', justifyContent: 'center', opacity: tRib, transform: `translateY(${(1 - tRib) * 24}px)` }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px 44px 14px',
              borderRadius: 60,
              background: 'linear-gradient(180deg, rgba(160,22,24,0.92) 0%, rgba(110,12,16,0.92) 100%)',
              border: '2.5px solid #ffd76a',
              boxShadow: '0 0 34px rgba(255,150,60,0.55), 0 10px 26px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,240,200,0.35)',
              maxWidth: 960,
            }}
          >
            <span style={{ fontFamily: FONT.serif, fontWeight: 700, fontSize: 36, color: '#ffe9b8', letterSpacing: 2, whiteSpace: 'nowrap' }}>送给</span>
            <span
              style={{
                fontFamily: FONT.serif,
                fontWeight: 900,
                fontSize: nameSize,
                margin: '0 12px',
                letterSpacing: 2,
                backgroundImage: GOLD_FACE,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 0 10px rgba(255,190,80,0.85)) drop-shadow(0 2px 2px rgba(60,20,0,0.8))',
                whiteSpace: 'nowrap',
              }}
            >
              {receiver}
            </span>
            <span style={{ fontFamily: FONT.serif, fontWeight: 700, fontSize: 36, color: '#ffe9b8', letterSpacing: 2, whiteSpace: 'nowrap' }}>的新年祝福</span>
          </div>
        </div>
      </div>

      {/* 开场：承接钟声的金色闪光 */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 30%, rgba(255,252,235,1) 0%, rgba(255,225,150,0.9) 30%, rgba(255,170,80,0.4) 60%, rgba(255,150,70,0) 85%)',
          opacity: Math.max(0, 1 - f / 12) * 0.95,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
}
