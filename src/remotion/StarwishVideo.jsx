import React from 'react';
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';

// 项目内置的可合法分发字体（均为 SIL Open Font License，随 npm 包打包，离线可用）
import '@fontsource/zcool-kuaile/chinese-simplified-400.css';
import '@fontsource/noto-serif-sc/chinese-simplified-600.css';
import '@fontsource/noto-serif-sc/chinese-simplified-700.css';
import '@fontsource/noto-serif-sc/chinese-simplified-900.css';
import '@fontsource/cinzel/latin-700.css';
import '@fontsource/cinzel/latin-900.css';
import '@fontsource/ma-shan-zheng/chinese-simplified-400.css';

import { JourneyScene } from './scenes/JourneyScene.jsx';
import { FireworksScene } from './scenes/FireworksScene.jsx';
import { FinaleScene } from './scenes/FinaleScene.jsx';
import { TOTAL_FRAMES } from './theme.js';

// ============================================================================
// 《小羊的新年奇幻夜》—— 1080×1920 / 30fps / 29 秒（870 帧）
//   场景一～三 童话小镇 → 走向钟楼 → 抵达 → 倒计时 → 敲钟   0–450 帧（0–15s）
//              —— 一条连续长镜头：全片只有一座钟楼（同一个 ClockTower 组件），
//                 小羊沿街道真实走到钟楼前，没有场景切换、没有强光遮罩
//   场景四     烟花盛宴                                     450–630 帧（15–21s）
//              —— 钟声金光（440–450）连续过渡到烟花开场闪光（450–462）
//   场景五     专属祝福                                     630–870 帧（21–29s）
//              —— 延续场景四的烟花夜空，结尾停在祝福语上不黑屏；
//                 前 27 秒（630–810）为原时间轴，810–870 为新增 2 秒：画面静止，仅小羊自然眨眼
//   音频：默认使用固定配乐模板 public/bgm.m4a（完整播放 29 秒，结尾约 1.1 秒自然淡出）；
//         传 audioSrc="none" 或空字符串可关闭，传其他文件名（放在 public/ 下）可替换
// ============================================================================

// 结尾音频淡出：最后 36 帧（约 1.1 秒）从原音量线性降到 0
const audioFade = (f) =>
  0.85 * interpolate(f, [TOTAL_FRAMES - 38, TOTAL_FRAMES - 2], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export function StarwishVideo({
  receiver = '倩倩',
  blessing = '愿新的一年，所遇皆美好，所行皆坦途。',
  sender = '小明',
  audioSrc = 'bgm.m4a',
}) {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const audioOn = audioSrc && audioSrc !== 'none' ? audioSrc : '';

  return (
    <AbsoluteFill style={{ background: '#04081a', fontFamily: "'Noto Serif SC', 'Microsoft YaHei', sans-serif", overflow: 'hidden' }}>
      {/* 固定配乐模板（public/bgm.m4a）：29 秒完整播放，结尾自然淡出；audioSrc="none" 可关闭 */}
      {audioOn ? (
        <Sequence from={0}>
          <Html5Audio src={staticFile(audioOn)} volume={audioFade} />
        </Sequence>
      ) : null}

      {/* 场景一～三：童话小镇 → 真实走向钟楼 → 抵达 → 抬头 → 转身 → 倒计时 → 敲钟（0–450，连续长镜头） */}
      <Sequence from={0} durationInFrames={450}>
        <JourneyScene />
      </Sequence>

      {/* 场景四：烟花盛宴（450–630） */}
      <Sequence from={450} durationInFrames={180}>
        <FireworksScene receiver={receiver} />
      </Sequence>

      {/* 场景五：小羊送出专属祝福（630–870；前 180 帧为原 27 秒结尾，后 60 帧为新增的静止展示 + 眨眼） */}
      <Sequence from={630} durationInFrames={240}>
        <FinaleScene receiver={receiver} blessing={blessing} sender={sender} />
      </Sequence>

      {/* 电影感暗角 */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 78% 68% at 50% 48%, rgba(0,0,0,0) 58%, rgba(4,6,24,0.34) 86%, rgba(4,6,24,0.6) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* 片头淡入（片尾停在祝福语上，不做淡出黑屏） */}
      <AbsoluteFill style={{ background: '#04081a', opacity: 1 - fadeIn, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
}
