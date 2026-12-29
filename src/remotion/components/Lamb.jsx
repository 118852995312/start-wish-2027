import React from 'react';

// ============================================================================
// 小羊 —— 全片唯一主角。所有场景都复用这一个组件，保证形象 100% 一致：
//   奶白蓬松羊毛 / 圆脸蛋 / 大眼睛 / 粉色耳朵 / 中国红围巾 / 金色铃铛 / 短腿
// 局部坐标：400 × 460，脚底中心在 (200, 453)。
// ============================================================================

export function LambDefs({ id }) {
  return (
    <defs>
      {/* 羊毛：每团毛都有自己的左上高光与右下暗部，叠出蓬松的 3D 体积感 */}
      <radialGradient id={`${id}-wool`} cx="0.36" cy="0.27" r="0.84">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.34" stopColor="#fff9ee" />
        <stop offset="0.66" stopColor="#f7e5ca" />
        <stop offset="0.87" stopColor="#e6cda8" />
        <stop offset="1" stopColor="#cfb089" />
      </radialGradient>
      <radialGradient id={`${id}-wool2`} cx="0.4" cy="0.3" r="0.82">
        <stop offset="0" stopColor="#fffdf8" />
        <stop offset="0.42" stopColor="#fdf1de" />
        <stop offset="0.74" stopColor="#f0d9b9" />
        <stop offset="1" stopColor="#d5b890" />
      </radialGradient>
      <radialGradient id={`${id}-woolDeep`} cx="0.42" cy="0.3" r="0.82">
        <stop offset="0" stopColor="#fff5e6" />
        <stop offset="0.48" stopColor="#f8e7cf" />
        <stop offset="0.8" stopColor="#e8cea8" />
        <stop offset="1" stopColor="#c5a47b" />
      </radialGradient>
      <radialGradient id={`${id}-face`} cx="0.42" cy="0.32" r="0.82">
        <stop offset="0" stopColor="#fffaf1" />
        <stop offset="0.46" stopColor="#fff0df" />
        <stop offset="0.8" stopColor="#fadcbf" />
        <stop offset="1" stopColor="#e8c09c" />
      </radialGradient>
      <linearGradient id={`${id}-earIn`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffd2d4" />
        <stop offset="0.55" stopColor="#ffaab5" />
        <stop offset="1" stopColor="#f2879a" />
      </linearGradient>
      <radialGradient id={`${id}-eye`} cx="0.5" cy="0.6" r="0.64">
        <stop offset="0" stopColor="#8a5528" />
        <stop offset="0.4" stopColor="#4a2815" />
        <stop offset="0.8" stopColor="#24110a" />
        <stop offset="1" stopColor="#140805" />
      </radialGradient>
      <radialGradient id={`${id}-nose`} cx="0.4" cy="0.28" r="0.82">
        <stop offset="0" stopColor="#ffb5bc" />
        <stop offset="0.6" stopColor="#f58693" />
        <stop offset="1" stopColor="#d95a6c" />
      </radialGradient>
      <radialGradient id={`${id}-blush`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff7d8c" stopOpacity="0.8" />
        <stop offset="0.55" stopColor="#ff8f9b" stopOpacity="0.42" />
        <stop offset="1" stopColor="#ff9aa5" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-scarf`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff6e4c" />
        <stop offset="0.28" stopColor="#ef3c29" />
        <stop offset="0.7" stopColor="#c81e1b" />
        <stop offset="1" stopColor="#8a1013" />
      </linearGradient>
      <linearGradient id={`${id}-tail`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e8351f" />
        <stop offset="0.55" stopColor="#c01b1a" />
        <stop offset="1" stopColor="#8c1114" />
      </linearGradient>
      <radialGradient id={`${id}-bell`} cx="0.36" cy="0.26" r="0.82">
        <stop offset="0" stopColor="#fffbe2" />
        <stop offset="0.34" stopColor="#ffe08a" />
        <stop offset="0.66" stopColor="#f2b53e" />
        <stop offset="0.88" stopColor="#b3741a" />
        <stop offset="1" stopColor="#7a4a0e" />
      </radialGradient>
      <linearGradient id={`${id}-hoof`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6b4634" />
        <stop offset="0.6" stopColor="#4a2c20" />
        <stop offset="1" stopColor="#2e1a13" />
      </linearGradient>
      <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#0a1030" stopOpacity="0.55" />
        <stop offset="0.6" stopColor="#0a1030" stopOpacity="0.26" />
        <stop offset="1" stopColor="#0a1030" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function Eye({ id, cx, cy, open = 1, lookX = 0, lookY = 0, sparkle = false }) {
  const oy = Math.max(0.07, open);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <g transform={`scale(1 ${oy})`}>
        <ellipse rx="18.5" ry="21.5" fill={`url(#${id}-eye)`} />
        <ellipse cx="0" cy="11" rx="10" ry="5.2" fill="#e39a45" opacity="0.45" />
        <circle cx={-6.5 + lookX * 2.6} cy={-8.5 + lookY * 2.6} r="7.2" fill="#ffffff" />
        <circle cx={6 + lookX * 1.8} cy={7.5 + lookY * 1.8} r="3.3" fill="#ffffff" opacity="0.92" />
        {sparkle && (
          <path
            d="M 4 -3 l 2.3 4.8 4.8 2.3 -4.8 2.3 -2.3 4.8 -2.3 -4.8 -4.8 -2.3 4.8 -2.3 z"
            fill="#ffffff"
            opacity="0.95"
          />
        )}
      </g>
    </g>
  );
}

function HappyEye({ cx, cy }) {
  return (
    <path
      d={`M ${cx - 20} ${cy + 6} Q ${cx} ${cy - 20} ${cx + 20} ${cy + 6}`}
      fill="none"
      stroke="#3a2012"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
  );
}

function Mouth({ kind }) {
  if (kind === 'open') {
    return (
      <g>
        <path d="M 183 201 Q 200 198 217 201 Q 216 224 200 228 Q 184 224 183 201 Z" fill="#8e2a2f" />
        <ellipse cx="200" cy="220" rx="9.5" ry="5.6" fill="#ff8a96" />
        <path d="M 183 201 Q 200 198 217 201" fill="none" stroke="#8a4636" strokeWidth="4" strokeLinecap="round" />
      </g>
    );
  }
  if (kind === 'o') {
    return <ellipse cx="200" cy="208" rx="7.5" ry="9" fill="#8e2a2f" />;
  }
  return (
    <path
      d="M 184 202 Q 192 211 200 203 Q 208 211 216 202"
      fill="none"
      stroke="#8a4636"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

export function Lamb({
  id = 'lamb',
  x = 540,
  y = 1700,
  scale = 1,
  flip = false,
  view = 'front', // 'front' 正面 | 'back' 背面（朝钟楼跑时的跟随镜头）
  headTilt = 0,
  headDx = 0,
  headDy = 0,
  bodyDy = 0,
  bodyRot = 0,
  squash = 0,
  eye = 'open',
  eyeOpen = 1,
  mouth = 'smile',
  lookX = 0,
  lookY = 0,
  legL = null,
  legR = null,
  armL = 0,
  armR = 0,
  earSwing = 0,
  scarfSwing = 0,
  bellSwing = 0,
  tailSwing = 0,
  shadow = 1,
  blush = 0.62,
  opacity = 1,
}) {
  const isBack = view === 'back';
  const lL = legL || { lift: 0, dx: 0, rot: 0 };
  const lR = legR || { lift: 0, dx: 0, rot: 0 };
  const sx = 1 + squash * 0.42;
  const sy = 1 - squash * 0.42;

  const renderLeg = (cx, l) => (
    <g
      transform={`translate(${cx + l.dx} 404) rotate(${l.rot}) scale(1 ${1 - l.lift * 0.46}) translate(${-cx} -404)`}
    >
      <rect x={cx - 19} y="394" width="38" height="60" rx="19" fill={`url(#${id}-wool2)`} />
      <rect x={cx - 21} y="424" width="42" height="29" rx="14.5" fill={`url(#${id}-hoof)`} />
      <line x1={cx} y1="434" x2={cx} y2="451" stroke="#23120d" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx={cx - 8} cy="412" rx="5" ry="10" fill="#ffffff" opacity="0.32" />
    </g>
  );

  const renderArm = (px, angle) => (
    <g transform={`translate(${px} 318) rotate(${angle})`}>
      <rect x="-18" y="-10" width="36" height="84" rx="18" fill={`url(#${id}-wool)`} />
      <rect x="-19" y="47" width="38" height="28" rx="14" fill={`url(#${id}-hoof)`} />
      <ellipse cx="-7" cy="12" rx="5" ry="14" fill="#ffffff" opacity="0.3" />
    </g>
  );

  return (
    <g
      transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale}) translate(-200 -453)`}
      opacity={opacity}
    >
      {shadow > 0 && (
        <ellipse cx="200" cy="455" rx={124 * shadow} ry={19 * shadow} fill={`url(#${id}-shadow)`} opacity={Math.min(1, shadow)} />
      )}
      <g transform={`rotate(${bodyRot} 200 453)`}>
        <g transform={`translate(0 ${bodyDy}) translate(200 453) scale(${sx} ${sy}) translate(-200 -453)`}>
          {/* ---------- 身体羊毛 ---------- */}
          <circle cx="200" cy="392" r="42" fill={`url(#${id}-woolDeep)`} />
          <circle cx="148" cy="380" r="44" fill={`url(#${id}-woolDeep)`} />
          <circle cx="252" cy="380" r="44" fill={`url(#${id}-woolDeep)`} />
          <circle cx="118" cy="344" r="46" fill={`url(#${id}-wool2)`} />
          <circle cx="282" cy="344" r="46" fill={`url(#${id}-wool2)`} />
          <circle cx="200" cy="334" r="88" fill={`url(#${id}-wool)`} />
          <circle cx="144" cy="296" r="46" fill={`url(#${id}-wool)`} />
          <circle cx="256" cy="296" r="46" fill={`url(#${id}-wool)`} />
          <circle cx="200" cy="268" r="40" fill={`url(#${id}-wool)`} />
          <ellipse cx="200" cy="396" rx="98" ry="32" fill="#8a5f3e" opacity="0.14" />

          {/* ---------- 短腿 ---------- */}
          {renderLeg(160, lL)}
          {renderLeg(240, lR)}
          <circle cx="160" cy="402" r="26" fill={`url(#${id}-wool2)`} />
          <circle cx="240" cy="402" r="26" fill={`url(#${id}-wool2)`} />

          {/* ---------- 小短手 ---------- */}
          {renderArm(116, armL)}
          {renderArm(284, armR)}

          {/* ---------- 红围巾（围脖） ---------- */}
          <rect x="108" y="244" width="184" height="48" rx="24" fill={`url(#${id}-scarf)`} />
          <rect x="128" y="251" width="144" height="8" rx="4" fill="#ffffff" opacity="0.24" />
          <path d="M 126 282 Q 200 292 274 282" fill="none" stroke="#6d0c10" strokeWidth="3" opacity="0.45" />

          {/* ---------- 头部 ---------- */}
          {isBack ? (
            /* ===== 背面：后脑勺羊毛 + 耳朵背面（无脸） ===== */
            <g transform={`translate(${headDx} ${headDy}) rotate(${headTilt} 200 250)`}>
              <g transform={`translate(112 128) rotate(${-26 + earSwing})`}>
                <ellipse cx="-50" cy="10" rx="54" ry="27" fill={`url(#${id}-wool)`} />
                <ellipse cx="-50" cy="12" rx="36" ry="15" fill={`url(#${id}-woolDeep)`} opacity="0.75" />
              </g>
              <g transform={`translate(288 128) rotate(${26 - earSwing})`}>
                <ellipse cx="50" cy="10" rx="54" ry="27" fill={`url(#${id}-wool)`} />
                <ellipse cx="50" cy="12" rx="36" ry="15" fill={`url(#${id}-woolDeep)`} opacity="0.75" />
              </g>
              <circle cx="160" cy="232" r="36" fill={`url(#${id}-woolDeep)`} />
              <circle cx="240" cy="232" r="36" fill={`url(#${id}-woolDeep)`} />
              <circle cx="124" cy="206" r="42" fill={`url(#${id}-wool2)`} />
              <circle cx="276" cy="206" r="42" fill={`url(#${id}-wool2)`} />
              <circle cx="104" cy="158" r="44" fill={`url(#${id}-wool2)`} />
              <circle cx="296" cy="158" r="44" fill={`url(#${id}-wool2)`} />
              <circle cx="200" cy="150" r="104" fill={`url(#${id}-wool)`} />
              <circle cx="128" cy="102" r="46" fill={`url(#${id}-wool)`} />
              <circle cx="272" cy="102" r="46" fill={`url(#${id}-wool)`} />
              <circle cx="200" cy="76" r="48" fill={`url(#${id}-wool)`} />
              {/* 后脑勺的毛旋与顶部卷毛 */}
              <circle cx="200" cy="156" r="60" fill={`url(#${id}-wool2)`} opacity="0.7" />
              <circle cx="200" cy="122" r="30" fill={`url(#${id}-wool)`} />
              <circle cx="178" cy="136" r="19" fill={`url(#${id}-wool)`} />
              <circle cx="222" cy="136" r="19" fill={`url(#${id}-wool)`} />
              <path d="M 126 96 A 96 96 0 0 1 232 58" fill="none" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" opacity="0.45" />
              <ellipse cx="200" cy="228" rx="76" ry="24" fill="#b98f6a" opacity="0.24" />
            </g>
          ) : (
          <g transform={`translate(${headDx} ${headDy}) rotate(${headTilt} 200 250)`}>
            {/* 粉色耳朵（在头后） */}
            <g transform={`translate(112 128) rotate(${-26 + earSwing})`}>
              <ellipse cx="-50" cy="10" rx="54" ry="27" fill={`url(#${id}-wool)`} />
              <ellipse cx="-50" cy="11" rx="35" ry="15" fill={`url(#${id}-earIn)`} />
            </g>
            <g transform={`translate(288 128) rotate(${26 - earSwing})`}>
              <ellipse cx="50" cy="10" rx="54" ry="27" fill={`url(#${id}-wool)`} />
              <ellipse cx="50" cy="11" rx="35" ry="15" fill={`url(#${id}-earIn)`} />
            </g>

            {/* 头顶羊毛 */}
            <circle cx="160" cy="232" r="36" fill={`url(#${id}-woolDeep)`} />
            <circle cx="240" cy="232" r="36" fill={`url(#${id}-woolDeep)`} />
            <circle cx="124" cy="206" r="42" fill={`url(#${id}-wool2)`} />
            <circle cx="276" cy="206" r="42" fill={`url(#${id}-wool2)`} />
            <circle cx="104" cy="158" r="44" fill={`url(#${id}-wool2)`} />
            <circle cx="296" cy="158" r="44" fill={`url(#${id}-wool2)`} />
            <circle cx="200" cy="150" r="104" fill={`url(#${id}-wool)`} />
            <circle cx="128" cy="102" r="46" fill={`url(#${id}-wool)`} />
            <circle cx="272" cy="102" r="46" fill={`url(#${id}-wool)`} />
            <circle cx="200" cy="76" r="48" fill={`url(#${id}-wool)`} />

            {/* 圆脸蛋 */}
            <ellipse cx="200" cy="168" rx="74" ry="62" fill={`url(#${id}-face)`} />
            <ellipse cx="200" cy="118" rx="62" ry="18" fill="#c99a74" opacity="0.14" />

            {/* 腮红 */}
            <ellipse cx="139" cy="196" rx="17" ry="11" fill={`url(#${id}-blush)`} opacity={blush} />
            <ellipse cx="261" cy="196" rx="17" ry="11" fill={`url(#${id}-blush)`} opacity={blush} />

            {/* 眼睛 */}
            {eye === 'happy' ? (
              <>
                <HappyEye cx={164} cy={164} />
                <HappyEye cx={236} cy={164} />
              </>
            ) : eye === 'closed' ? (
              <>
                <path d="M 145 166 Q 164 176 183 166" fill="none" stroke="#3a2012" strokeWidth="6" strokeLinecap="round" />
                <path d="M 217 166 Q 236 176 255 166" fill="none" stroke="#3a2012" strokeWidth="6" strokeLinecap="round" />
              </>
            ) : (
              <>
                <Eye id={id} cx={164} cy={162} open={eyeOpen} lookX={lookX} lookY={lookY} sparkle={eye === 'sparkle'} />
                <Eye id={id} cx={236} cy={162} open={eyeOpen} lookX={lookX} lookY={lookY} sparkle={eye === 'sparkle'} />
              </>
            )}

            {/* 粉色小鼻子 */}
            <path d="M 189 182 Q 200 176 211 182 Q 209 194 200 198 Q 191 194 189 182 Z" fill={`url(#${id}-nose)`} />
            <ellipse cx="196" cy="183" rx="4" ry="2" fill="#ffffff" opacity="0.6" />

            {/* 小嘴巴 */}
            <Mouth kind={mouth} />

            {/* 额前卷毛 */}
            <circle cx="200" cy="86" r="27" fill={`url(#${id}-wool)`} />
            <circle cx="175" cy="99" r="21" fill={`url(#${id}-wool)`} />
            <circle cx="225" cy="99" r="21" fill={`url(#${id}-wool)`} />
            <circle cx="200" cy="106" r="17" fill={`url(#${id}-wool2)`} />
          </g>
          )}

          {/* ---------- 围巾结与飘带 ---------- */}
          {isBack ? (
            /* 背面：结在后颈正中，两条飘带随奔跑向两侧飘起 */
            <g transform="translate(200 274)">
              <g transform={`rotate(${-scarfSwing})`}>
                <path d="M -12 4 L 16 2 L 22 74 Q 4 84 -12 74 Z" fill={`url(#${id}-tail)`} />
                <rect x="-9" y="58" width="28" height="7" rx="3" fill="#ffd76a" opacity="0.9" transform="rotate(3 5 61)" />
              </g>
              <g transform={`rotate(${scarfSwing * 0.86 + 12})`}>
                <path d="M -14 2 L 10 4 L 8 62 Q -6 70 -20 60 Z" fill={`url(#${id}-tail)`} opacity="0.92" />
                <rect x="-15" y="47" width="24" height="6" rx="3" fill="#ffd76a" opacity="0.85" />
              </g>
              <ellipse rx="24" ry="20" fill={`url(#${id}-scarf)`} />
              <ellipse cx="-7" cy="-7" rx="9" ry="5" fill="#ffffff" opacity="0.28" />
            </g>
          ) : (
            <g transform="translate(272 272)">
              <g transform={`rotate(${scarfSwing})`}>
                <path d="M -12 4 L 16 2 L 22 74 Q 4 84 -12 74 Z" fill={`url(#${id}-tail)`} />
                <rect x="-9" y="58" width="28" height="7" rx="3" fill="#ffd76a" opacity="0.9" transform="rotate(3 5 61)" />
              </g>
              <g transform={`rotate(${scarfSwing * 1.25 + 10})`}>
                <path d="M -14 2 L 10 4 L 8 62 Q -6 70 -20 60 Z" fill={`url(#${id}-tail)`} opacity="0.92" />
                <rect x="-15" y="47" width="24" height="6" rx="3" fill="#ffd76a" opacity="0.85" />
              </g>
              <ellipse rx="22" ry="19" fill={`url(#${id}-scarf)`} />
              <ellipse cx="-6" cy="-6" rx="9" ry="5" fill="#ffffff" opacity="0.28" />
            </g>
          )}

          {/* ---------- 背面专属：圆滚滚的小尾巴 ---------- */}
          {isBack && (
            <g transform={`translate(${tailSwing} 0)`}>
              <circle cx="200" cy="390" r="31" fill={`url(#${id}-woolDeep)`} />
              <circle cx="186" cy="376" r="21" fill={`url(#${id}-wool2)`} />
              <circle cx="214" cy="376" r="21" fill={`url(#${id}-wool2)`} />
              <circle cx="200" cy="368" r="22" fill={`url(#${id}-wool)`} />
              <circle cx="200" cy="392" r="20" fill={`url(#${id}-wool)`} />
            </g>
          )}

          {/* ---------- 金色小铃铛（挂在胸前，背面不可见） ---------- */}
          {!isBack && (
          <g transform={`translate(200 288) rotate(${bellSwing}) scale(1.16)`}>
            <circle cx="0" cy="0" r="6" fill="none" stroke="#d99a2b" strokeWidth="4" />
            <path
              d="M 0 4 C -16 4 -24 14 -24 26 Q -24 36 -34 42 Q 0 50 34 42 Q 24 36 24 26 C 24 14 16 4 0 4 Z"
              fill={`url(#${id}-bell)`}
            />
            <ellipse cx="-9" cy="20" rx="5" ry="8" fill="#ffffff" opacity="0.55" transform="rotate(18 -9 20)" />
            <circle cx="0" cy="41" r="5.5" fill="#6b3d0c" />
            <circle cx="0" cy="46.5" r="5" fill="#ffe08a" stroke="#a06a1a" strokeWidth="1.5" />
          </g>
          )}
        </g>
      </g>
    </g>
  );
}

// 正面奔跑循环（phase 为弧度，约 12 帧一个周期）
export function runPose(phase, energy = 1) {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  return {
    bodyDy: -Math.abs(s) * 16 * energy,
    bodyRot: 4.5 * Math.sin(phase) + 1.5 * Math.sin(phase * 2 + 1),
    squash: Math.max(0, c) * 0.1 - 0.03,
    legL: { lift: Math.max(0, s), dx: -4 * Math.max(0, s), rot: -9 * s },
    legR: { lift: Math.max(0, -s), dx: 4 * Math.max(0, -s), rot: -9 * s },
    armL: 30 - 28 * s,
    armR: -30 - 28 * s,
    headTilt: 4 * Math.sin(phase - 0.6),
    earSwing: -4 + 12 * Math.sin(phase - 1.1),
    scarfSwing: 16 + 18 * Math.sin(phase - 1.5),
    bellSwing: 18 * Math.sin(phase - 0.8),
    eye: 'sparkle',
    mouth: 'open',
  };
}

// 背面行走循环：朝钟楼走、镜头在身后（步幅比奔跑小、起伏更轻，围巾飘带半垂飘动）
export function backWalkPose(phase, energy = 1) {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  return {
    view: 'back',
    // 每一步落地时最低、单腿支撑时最高（每周期两次）
    bodyDy: -Math.abs(s) * 6.5 * energy + 1.5,
    // 重心随迈步左右转移（左脚抬起时重心移到右脚）
    bodyRot: 3.6 * Math.sin(phase) * energy,
    squash: 0.03 + 0.05 * Math.max(0, c) * energy,
    legL: { lift: Math.max(0, s) * 0.7, dx: -2.5 * Math.max(0, s), rot: -6 * s },
    legR: { lift: Math.max(0, -s) * 0.7, dx: 2.5 * Math.max(0, -s), rot: -6 * s },
    // 手臂与对侧腿反相摆动
    armL: 14 - 17 * s,
    armR: -14 - 17 * s,
    headTilt: 2.5 * Math.sin(phase - 0.4) * energy,
    headDx: 3.5 * Math.sin(phase) * energy,
    headDy: 3 + 1.6 * Math.sin(phase * 2 - 0.6) * energy, // 略微低头前倾
    earSwing: 5 + 9 * Math.sin(phase - 0.9) * energy,
    scarfSwing: 52 + 13 * Math.sin(phase - 1.2) * energy,
    tailSwing: 8 * Math.sin(phase - 0.6) * energy,
    shadow: 1,
  };
}

// 正面行走循环（用于场景三：小羊沿台阶走上钟楼广场）
export function walkPose(phase, energy = 1) {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  return {
    view: 'front',
    bodyDy: -Math.abs(s) * 6 * energy + 1,
    bodyRot: 3 * Math.sin(phase) * energy,
    squash: 0.02 + 0.05 * Math.max(0, c) * energy,
    legL: { lift: Math.max(0, s) * 0.7, dx: -2.5 * Math.max(0, s), rot: -6 * s },
    legR: { lift: Math.max(0, -s) * 0.7, dx: 2.5 * Math.max(0, -s), rot: -6 * s },
    armL: 14 - 17 * s,
    armR: -14 - 17 * s,
    headTilt: 2.5 * Math.sin(phase - 0.4) * energy,
    headDy: 2 + 1.2 * Math.sin(phase * 2 - 0.6) * energy, // 头部随步伐轻微起伏
    earSwing: 5 + 8 * Math.sin(phase - 0.9) * energy,
    scarfSwing: 10 + 12 * Math.sin(phase - 1.2) * energy,
    bellSwing: 12 * Math.sin(phase - 0.7) * energy,
    eye: 'sparkle',
    mouth: 'smile',
  };
}

// 背面奔跑循环：朝钟楼跑、镜头在身后跟随（围巾飘带向两侧飘起、小尾巴左右摆）
export function backRunPose(phase, energy = 1) {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  return {
    view: 'back',
    bodyDy: -Math.abs(s) * 15 * energy,
    bodyRot: 5.5 * Math.sin(phase) * energy,
    squash: Math.max(0, c) * 0.1 - 0.03,
    legL: { lift: Math.max(0, s) * 0.95, dx: -3 * Math.max(0, s), rot: -6 * s },
    legR: { lift: Math.max(0, -s) * 0.95, dx: 3 * Math.max(0, -s), rot: -6 * s },
    armL: 24 - 22 * s,
    armR: -24 - 22 * s,
    headTilt: 4 * Math.sin(phase - 0.5) * energy,
    headDx: 5 * Math.sin(phase) * energy,
    earSwing: 8 + 13 * Math.sin(phase - 1.0) * energy,
    scarfSwing: 94 + 17 * Math.sin(phase - 1.3) * energy,
    tailSwing: 10 * Math.sin(phase - 0.7) * energy,
    shadow: 1,
  };
}
