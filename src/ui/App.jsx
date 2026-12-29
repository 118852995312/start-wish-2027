import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Player } from '@remotion/player';
import { StarwishVideo } from '../remotion/StarwishVideo.jsx';
import { Lamb, LambDefs } from '../remotion/components/Lamb.jsx';
import { Lantern, LanternDefs } from '../remotion/components/Lantern.jsx';

const DURATION = 870; // 29 秒 × 30fps（前 27 秒原时间轴 + 最后 2 秒延长祝福信展示）

const defaults = {
  receiver: '倩倩',
  blessing: '愿新的一年，所遇皆美好，所行皆坦途。愿你眼里有光，心中有爱，奔赴每一个值得期待的明天。',
  sender: '小明',
};

// 页面主视觉：和视频里同一只小羊（复用同一个 Lamb 组件），会挥手、眨眼、摇铃铛
function HeroLamb() {
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const loop = (now) => {
      setT((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const wave = Math.sin(t * 5.2);
  const blink = Math.sin(t * 1.15) > 0.94 ? 0.12 : 1;
  const bob = Math.abs(Math.sin(t * 2.6));
  return (
    <div className="hero-lamb" aria-hidden="true">
      <svg viewBox="0 0 420 470" role="presentation">
        <LambDefs id="ui" />
        <LanternDefs id="ui" />
        <defs>
          <radialGradient id="ui-bg" cx="0.5" cy="0.42" r="0.56">
            <stop offset="0" stopColor="#ff8a52" />
            <stop offset="0.45" stopColor="#e2331f" />
            <stop offset="0.82" stopColor="#9c1418" />
            <stop offset="1" stopColor="#6e0b11" />
          </radialGradient>
          <radialGradient id="ui-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffe08a" stopOpacity="0.55" />
            <stop offset="0.6" stopColor="#ffb347" stopOpacity="0.16" />
            <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="210" cy="226" r="196" fill="url(#ui-bg)" />
        <circle cx="210" cy="226" r="196" fill="none" stroke="#ffd76a" strokeWidth="4" opacity="0.85" />
        <circle cx="210" cy="226" r="183" fill="none" stroke="#ffe9b0" strokeWidth="1.5" opacity="0.45" />
        <circle cx="210" cy="240" r="230" fill="url(#ui-glow)" />
        {/* 飘落的小星星 */}
        {[
          [70, 96, 0.4], [338, 120, 1.3], [352, 262, 2.4], [64, 286, 3.1], [120, 54, 4.2], [300, 62, 5.3],
        ].map(([x, y, ph], i) => (
          <g key={i} transform={`translate(${x} ${y + Math.sin(t * 1.2 + ph) * 6}) scale(${0.7 + 0.35 * Math.abs(Math.sin(t * 1.6 + ph))})`} opacity={0.55 + 0.4 * Math.abs(Math.sin(t * 1.6 + ph))}>
            <path d="M 0 -10 L 2.6 -2.6 L 10 0 L 2.6 2.6 L 0 10 L -2.6 2.6 L -10 0 L -2.6 -2.6 Z" fill="#ffe9b0" />
          </g>
        ))}
        <Lantern id="ui" x={46} y={6} s={0.62} swing={Math.sin(t * 1.4) * 6} lit={1} string={18} />
        <Lantern id="ui" x={376} y={0} s={0.56} swing={Math.sin(t * 1.4 + 1.2) * 6} lit={1} string={18} />
        <ellipse cx="210" cy="444" rx="150" ry="20" fill="#3a0609" opacity="0.35" />
        <Lamb
          id="ui"
          x={210}
          y={448}
          scale={0.96}
          eye={Math.sin(t * 0.9) > 0.2 ? 'happy' : 'sparkle'}
          eyeOpen={blink}
          mouth="open"
          armL={30}
          armR={-146 + wave * 16}
          headTilt={4 + wave * 3.5}
          earSwing={7 * wave}
          scarfSwing={8 * wave + 6}
          bellSwing={11 * wave}
          bodyDy={-3 - 5 * bob}
          squash={0.03 * Math.sin(t * 5.2)}
          shadow={1}
        />
      </svg>
    </div>
  );
}

export default function App() {
  const [form, setForm] = useState(defaults);
  const [busy, setBusy] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [message, setMessage] = useState('');
  const [msgKind, setMsgKind] = useState('idle'); // idle | busy | ok | error
  const playerRef = useRef(null);
  const inputProps = useMemo(() => ({ receiver: form.receiver, blessing: form.blessing, sender: form.sender }), [form]);
  const update = (key) => (e) => setForm((v) => ({ ...v, [key]: e.target.value }));

  async function generate() {
    if (!form.receiver.trim() || !form.blessing.trim() || !form.sender.trim()) {
      setMessage('请先填写收件人、祝福语和署名。');
      setMsgKind('error');
      return;
    }
    setBusy(true);
    setMsgKind('busy');
    setMessage('小羊正在赶往钟楼，为你渲染专属视频……约需 1～3 分钟，请保持页面开启。');
    setVideoUrl('');
    try {
      const res = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '生成失败');
      setVideoUrl(data.url);
      setMsgKind('ok');
      setMessage('视频已经生成！可以在下方预览并保存 MP4。');
    } catch (err) {
      setMsgKind('error');
      setMessage(err.message || '生成失败，请检查渲染服务是否已启动。');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />

      <header className="brand">
        <div className="brand-mark">羊</div>
        <div>
          <div className="brand-name">小羊的新年奇幻夜</div>
          <div className="brand-sub">A LITTLE WISH FOR YOU · 2027</div>
        </div>
        <span className="brand-tag">新年祝福视频</span>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">✦ 2027 · 新年快乐 ✦</div>
          <h1>
            把新年的第一场烟花
            <br />
            <em>送给重要的你</em>
          </h1>
          <p>一只戴红围巾的小羊，穿过挂满灯笼的童话小镇，在钟声敲响时为你放一场红金色的烟花，再亲手递上一封专属红包。</p>
          <ul className="chips">
            <li>29 秒竖屏短片</li>
            <li>1080 × 1920 · 30fps</li>
            <li>名字与祝福实时入片</li>
          </ul>
        </div>
        <HeroLamb />
      </section>

      <section className="workspace">
        <div className="form-card">
          <div className="section-heading">
            <span>01 / 定制祝福</span>
            <h2>写下你的新年心意</h2>
            <p>填入名字和祝福，剩下的交给小羊。</p>
          </div>

          <label>
            <span className="label-text">送给谁 <small>收件人</small></span>
            <input maxLength={16} value={form.receiver} onChange={update('receiver')} placeholder="例如：亲爱的妈妈" />
          </label>
          <label>
            <span className="label-text">写下祝福 <small>最多 100 字</small></span>
            <textarea maxLength={100} rows={4} value={form.blessing} onChange={update('blessing')} placeholder="写下一句想对 TA 说的话……" />
            <span className="counter">{form.blessing.length}/100</span>
          </label>
          <label>
            <span className="label-text">祝福来自 <small>署名</small></span>
            <input maxLength={16} value={form.sender} onChange={update('sender')} placeholder="例如：爱你的女儿" />
          </label>

          <div className="tip">✦ 视频为竖屏 9:16，约 29 秒，适合发微信、朋友圈，或在年夜饭时投屏播放。</div>

          <button className="primary" onClick={generate} disabled={busy}>
            {busy ? (
              <>
                <span className="spinner" /> 小羊正在赶工…
              </>
            ) : (
              '✦ 生成我的新年祝福视频'
            )}
          </button>

          {message && (
            <div className={`status status-${msgKind}`} role="status">
              {msgKind === 'busy' && <span className="dot" />}
              {message}
            </div>
          )}
        </div>

        <div className="preview-card">
          <div className="preview-top">
            <div>
              <span>02 / 实时预览</span>
              <h2>小羊的新年奇幻夜</h2>
            </div>
            <span className="format">9:16 · 29s</span>
          </div>
          <div className="player-shell">
            <Player
              ref={playerRef}
              component={StarwishVideo}
              inputProps={inputProps}
              durationInFrames={DURATION}
              compositionWidth={1080}
              compositionHeight={1920}
              fps={30}
              initialFrame={72}
              controls
              loop
              style={{ width: '100%' }}
            />
          </div>
          <p className="preview-note">修改左侧文字后，预览会同步更新；点播放即可观看完整五个场景（可拖动进度条回到片头）。</p>
          {videoUrl && (
            <a className="download" href={videoUrl} download>
              ↓ 保存 MP4 视频
            </a>
          )}
        </div>
      </section>

      <footer>
        让祝福抵达，让新年闪闪发光 <span>✦</span>
      </footer>
    </main>
  );
}
