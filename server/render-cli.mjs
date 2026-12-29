// 命令行渲染：
//   npm run render -- "妈妈" "愿你健康平安，天天开心。" "爱你的女儿"
//   npm run render -- "妈妈" "祝福语" "署名" --out=renders/my-video.mp4
//   配乐默认使用固定模板 public/bgm.m4a；--audio=none 关闭配乐，--audio=xxx.mp3 可临时换成 public/ 下其他音频
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const outArg = argv.find((a) => a.startsWith('--out='));
const audioArg = argv.find((a) => a.startsWith('--audio='));
const positional = argv.filter((a) => !a.startsWith('--'));

// 固定配乐模板（public/bgm.m4a）；--audio=none 关闭，--audio=其他文件 覆盖
const audioRaw = audioArg ? audioArg.slice('--audio='.length).trim() : 'bgm.m4a';
const audioSrc = !audioRaw || audioRaw === 'none' ? '' : audioRaw;

const props = {
  receiver: (positional[0] || '倩倩').slice(0, 16),
  blessing: (positional[1] || '愿新的一年，所遇皆美好，所行皆坦途。').slice(0, 100),
  sender: (positional[2] || '小明').slice(0, 16),
  audioSrc,
};
const out = path.resolve(root, outArg ? outArg.slice('--out='.length) : 'renders/xiaoyang-newyear-2027.mp4');
fs.mkdirSync(path.dirname(out), { recursive: true });

console.log('渲染参数：', props);
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/remotion/index.jsx') });
const composition = await selectComposition({ serveUrl, id: 'Starwish2027', inputProps: props });
console.log(`合成规格：${composition.width}×${composition.height} @ ${composition.fps}fps，共 ${composition.durationInFrames} 帧（${(composition.durationInFrames / composition.fps).toFixed(1)} 秒）`);

let lastLogged = -1;
await renderMedia({
  composition,
  serveUrl,
  codec: 'h264',
  outputLocation: out,
  inputProps: props,
  concurrency: Number(process.env.RENDER_CONCURRENCY || 2),
  onProgress: ({ progress }) => {
    const pct = Math.floor(progress * 100);
    if (pct >= lastLogged + 10) {
      lastLogged = pct;
      console.log(`渲染进度：${pct}%（已用时 ${((Date.now() - t0) / 1000).toFixed(0)}s）`);
    }
  },
});
console.log(`完成：${out}（用时 ${((Date.now() - t0) / 1000).toFixed(0)}s）`);
