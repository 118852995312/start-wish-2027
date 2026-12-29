import React from 'react';
import { FONT, clamp01, lerp, easeOutBack, easeOut } from '../theme.js';

// ============================================================================
// 文字特效：金色立体字（2027 / 倒计时数字）、逐字弹入的节日标题、装饰分隔线
// 全部使用 HTML/CSS 叠加层，字体来自项目内置的 @fontsource 字体包
// ============================================================================

const GOLD_FACE = 'linear-gradient(180deg, #fffbe6 0%, #ffefb0 18%, #ffd666 42%, #f5a623 58%, #ffd666 74%, #c07a1c 92%, #8a5210 100%)';
const EXT_COLORS = ['#d0922f', '#b8761f', '#9c6414', '#82520f', '#6a420c', '#523309', '#3a2306', '#2a1904'];

// 金色立体字：多层挤出 + 顶部高光渐变 + 外发光 + 可移动的高光扫过
export function GoldText3D({
  text,
  size = 250,
  font = FONT.num,
  weight = 900,
  letterSpacing = 8,
  depth = 16,
  layers = 8,
  glow = 1,
  shine = -1,
  style = {},
  lineHeight = 1,
}) {
  const base = {
    fontFamily: font,
    fontSize: size,
    fontWeight: weight,
    letterSpacing,
    paddingLeft: letterSpacing,
    lineHeight,
    whiteSpace: 'nowrap',
    textAlign: 'center',
  };
  const step = depth / layers;
  const shinePos = shine * 150 - 25;
  return (
    <div style={{ position: 'relative', display: 'inline-block', ...style }}>
      {glow > 0 && (
        <div
          aria-hidden
          style={{
            ...base,
            position: 'absolute',
            left: 0,
            top: 0,
            color: 'transparent',
            textShadow: `0 0 ${size * 0.14}px rgba(255,205,100,${0.9 * glow}), 0 0 ${size * 0.32}px rgba(255,130,40,${0.62 * glow}), 0 0 ${size * 0.6}px rgba(255,80,30,${0.38 * glow})`,
          }}
        >
          {text}
        </div>
      )}
      {Array.from({ length: layers }, (_, i) => (
        <div
          key={i}
          aria-hidden
          style={{
            ...base,
            position: 'absolute',
            left: 0,
            top: 0,
            color: EXT_COLORS[Math.min(i, EXT_COLORS.length - 1)],
            transform: `translateY(${(i + 1) * step}px)`,
            textShadow: i === layers - 1 ? '0 10px 26px rgba(0,0,0,0.55)' : undefined,
          }}
        >
          {text}
        </div>
      ))}
      <div
        style={{
          ...base,
          position: 'relative',
          backgroundImage: GOLD_FACE,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          WebkitTextFillColor: 'transparent',
        }}
      >
        {text}
      </div>
      {shine >= 0 && (
        <div
          aria-hidden
          style={{
            ...base,
            position: 'absolute',
            left: 0,
            top: 0,
            backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) ${shinePos - 14}%, rgba(255,255,255,0.95) ${shinePos - 3}%, rgba(255,255,255,0.95) ${shinePos + 1}%, rgba(255,255,255,0) ${shinePos + 12}%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {text}
        </div>
      )}
    </div>
  );
}

// 逐字弹入的节日标题（带深红描边与暖色光晕，保证在烟花上也清晰）
export function PopChars({
  text,
  frame,
  start = 0,
  step = 4,
  dur = 12,
  size = 100,
  font = FONT.display,
  weight = 400,
  color = '#ffe9a8',
  stroke = '#8a1014',
  strokeW = 4,
  glow = 'rgba(255,150,50,0.85)',
  letterSpacing = 14,
  style = {},
}) {
  const chars = [...text];
  const outline = stroke
    ? [
        `${strokeW}px 0 0 ${stroke}`,
        `-${strokeW}px 0 0 ${stroke}`,
        `0 ${strokeW}px 0 ${stroke}`,
        `0 -${strokeW}px 0 ${stroke}`,
        `${strokeW * 0.72}px ${strokeW * 0.72}px 0 ${stroke}`,
        `-${strokeW * 0.72}px ${strokeW * 0.72}px 0 ${stroke}`,
        `${strokeW * 0.72}px -${strokeW * 0.72}px 0 ${stroke}`,
        `-${strokeW * 0.72}px -${strokeW * 0.72}px 0 ${stroke}`,
        `0 6px 20px rgba(50,0,0,0.65)`,
        `0 0 ${size * 0.3}px ${glow}`,
        `0 0 ${size * 0.6}px ${glow}`,
      ].join(', ')
    : `0 6px 20px rgba(50,0,0,0.65), 0 0 ${size * 0.3}px ${glow}`;
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', ...style }}>
      {chars.map((ch, i) => {
        const t = clamp01((frame - (start + i * step)) / dur);
        const s = t <= 0 ? 0.001 : lerp(0.35, 1, easeOutBack(t, 2.2));
        const op = clamp01(t * 2.6);
        const pulse = t >= 1 ? 1 + 0.02 * Math.sin((frame - start) * 0.16 + i * 0.8) : 1;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: font,
              fontWeight: weight,
              fontSize: size,
              lineHeight: 1.08,
              margin: `0 ${letterSpacing / 2}px`,
              color,
              textShadow: outline,
              transform: `scale(${s * pulse}) translateY(${(1 - t) * 30}px)`,
              opacity: op,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
}

// 金色分隔线：线 —— 菱形 —— 线
export function GoldDivider({ width = 420, opacity = 1, style = {} }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width, opacity, ...style }}>
      <div style={{ flex: 1, height: 2, background: 'linear-gradient(90deg, rgba(255,215,120,0) 0%, rgba(255,215,120,0.9) 100%)' }} />
      <div style={{ width: 10, height: 10, background: '#ffd76a', transform: 'rotate(45deg)', margin: '0 10px', boxShadow: '0 0 12px rgba(255,190,80,0.9)' }} />
      <div style={{ width: 5, height: 5, background: '#fff3c4', transform: 'rotate(45deg)', margin: '0 4px' }} />
      <div style={{ flex: 1, height: 2, background: 'linear-gradient(90deg, rgba(255,215,120,0.9) 0%, rgba(255,215,120,0) 100%)' }} />
    </div>
  );
}

// 场景字幕（顶部）：淡入 + 轻微上浮 + 字距收拢
export function Subtitle({ text, frame, inAt, outAt, top = 190, size = 46, outDur = 14 }) {
  const tIn = clamp01((frame - inAt) / 16);
  const tOut = clamp01((frame - outAt) / outDur);
  if (tIn <= 0 || tOut >= 1) return null;
  const op = easeOut(tIn) * (1 - tOut);
  const ls = lerp(16, 8, easeOut(tIn));
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 0,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: op,
        transform: `translateY(${(1 - easeOut(tIn)) * 18 - tOut * 14}px)`,
      }}
    >
      <div
        style={{
          fontFamily: FONT.display,
          fontSize: size,
          letterSpacing: ls,
          paddingLeft: ls,
          color: '#fff3d2',
          textShadow: '0 2px 0 #8a1014, 0 0 22px rgba(255,170,70,0.85), 0 4px 14px rgba(0,0,0,0.6)',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', marginTop: 14, gap: 10 }}>
        <div style={{ width: 90, height: 2, background: 'linear-gradient(90deg, transparent, #ffd76a)' }} />
        <div style={{ width: 8, height: 8, background: '#ffd76a', transform: 'rotate(45deg)', boxShadow: '0 0 10px #ffb347' }} />
        <div style={{ width: 90, height: 2, background: 'linear-gradient(90deg, #ffd76a, transparent)' }} />
      </div>
    </div>
  );
}
