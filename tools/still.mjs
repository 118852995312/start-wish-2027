// 抽帧预览工具：把指定帧渲染成 PNG，方便在改动画时逐帧检查画面。
// 用法：
//   node tools/still.mjs 30 120 240            → 渲染 Starwish2027 的这些帧
//   node tools/still.mjs 30 120 --scale=0.5    → 半分辨率快速预览
//   node tools/still.mjs 0 60 --comp=LambLab   → 指定 composition
//   node tools/still.mjs 30 --receiver=妈妈 --blessing=新年快乐 --sender=女儿
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderStill } from '@remotion/renderer';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const flags = {};
const frames = [];
for (const a of argv) {
  if (a.startsWith('--')) {
    const [k, ...v] = a.slice(2).split('=');
    flags[k] = v.length ? v.join('=') : true;
  } else if (/^\d+$/.test(a)) {
    frames.push(Number(a));
  }
}
const compId = flags.comp || 'Starwish2027';
const scale = Number(flags.scale || 0.5);
const outDir = path.resolve(root, flags.out || 'renders/stills');
fs.mkdirSync(outDir, { recursive: true });

const inputProps = {
  receiver: flags.receiver || '妈妈',
  blessing: flags.blessing || '愿新的一年，所遇皆美好，所行皆坦途。',
  sender: flags.sender || '爱你的女儿',
};

const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/remotion/index.jsx') });
const composition = await selectComposition({ serveUrl, id: compId, inputProps });
console.log(`bundled in ${((Date.now() - t0) / 1000).toFixed(1)}s, comp ${compId} ${composition.width}x${composition.height} @${composition.fps}fps ${composition.durationInFrames}f`);

for (const frame of frames) {
  const output = path.join(outDir, `${compId}-${String(frame).padStart(3, '0')}.png`);
  await renderStill({ composition, serveUrl, output, frame, inputProps, scale, imageFormat: 'png' });
  console.log('wrote', path.relative(root, output));
}
