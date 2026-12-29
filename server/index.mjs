import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';
import { randomUUID } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const rendersDir = path.join(root, 'renders');
const distDir = path.join(root, 'dist');
fs.mkdirSync(rendersDir, { recursive: true });

const app = express();
app.use(cors());
app.use(express.json({ limit: '32kb' }));
app.use('/renders', express.static(rendersDir));

// 如果执行过 npm run build，则顺带托管打包后的前端页面（打开 http://localhost:3001 即可使用）
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
}

let serveUrlPromise = null;
function getServeUrl() {
  if (!serveUrlPromise) {
    serveUrlPromise = bundle({
      entryPoint: path.join(root, 'src/remotion/index.jsx'),
      webpackOverride: (config) => config,
    }).catch((err) => {
      serveUrlPromise = null; // 打包失败时允许下次重试
      throw err;
    });
  }
  return serveUrlPromise;
}

// 同一时间最多渲染的任务数，避免本机被多个渲染任务拖垮
const MAX_JOBS = Number(process.env.RENDER_MAX_JOBS || 2);
const CONCURRENCY = Number(process.env.RENDER_CONCURRENCY || 2);
let running = 0;

app.post('/api/render', async (req, res) => {
  const receiver = String(req.body?.receiver || '').trim().slice(0, 16);
  const blessing = String(req.body?.blessing || '').trim().slice(0, 100);
  const sender = String(req.body?.sender || '').trim().slice(0, 16);
  const audioSrc = String(req.body?.audioSrc || '').trim().slice(0, 120);
  if (!receiver || !blessing || !sender) {
    return res.status(400).json({ error: '请完整填写收件人、祝福语和署名。' });
  }
  if (running >= MAX_JOBS) {
    return res.status(429).json({ error: '小羊正在为其他人赶工，请稍等片刻再试。' });
  }
  running += 1;
  try {
    const serveUrl = await getServeUrl();
    // 不传 audioSrc 时走默认固定配乐模板 public/bgm.m4a；传 "none" 可关闭
    const inputProps = audioSrc
      ? { receiver, blessing, sender, audioSrc: audioSrc === 'none' ? '' : audioSrc }
      : { receiver, blessing, sender };
    const composition = await selectComposition({ serveUrl, id: 'Starwish2027', inputProps });
    const filename = `xiaoyang-${randomUUID()}.mp4`;
    const outputLocation = path.join(rendersDir, filename);
    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      outputLocation,
      inputProps,
      concurrency: CONCURRENCY,
      onProgress: ({ progress }) => {
        if (Math.round(progress * 100) % 20 === 0) console.log(`render ${filename}: ${Math.round(progress * 100)}%`);
      },
    });
    res.json({ url: `/renders/${filename}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '视频渲染失败：' + (error?.message || '未知错误') });
  } finally {
    running -= 1;
  }
});

app.get('/api/health', (req, res) => res.json({ ok: true, running, maxJobs: MAX_JOBS }));

// 非 API 路径回退到前端页面（仅在 dist 存在时生效）
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.get(/^\/(?!api\/|renders\/).*/, (req, res) => res.sendFile(path.join(distDir, 'index.html')));
}

const port = Number(process.env.PORT || 3001);
app.listen(port, '0.0.0.0', () => console.log(`Render API listening on http://localhost:${port}`));
