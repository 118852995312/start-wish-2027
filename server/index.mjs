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
// 视频文件和任务记录的保留时间，超过后自动删除
const RETENTION_MS = 24 * 60 * 60 * 1000;
let running = 0;

// 任务状态保存在服务器内存中。渲染与页面是否开着无关，页面重新打开后凭 jobId 继续查询。
// 服务器重启后任务记录会清空。
const jobs = new Map(); // jobId -> { status: 'running' | 'done' | 'error', url?, error?, createdAt }

async function runJob(jobId, inputProps) {
  try {
    const serveUrl = await getServeUrl();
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
    jobs.get(jobId).status = 'done';
    jobs.get(jobId).url = `/renders/${filename}`;
  } catch (error) {
    console.error(error);
    const job = jobs.get(jobId);
    job.status = 'error';
    job.error = '视频渲染失败：' + (error?.message || '未知错误');
  } finally {
    running -= 1;
  }
}

app.post('/api/render', (req, res) => {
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
  // 不传 audioSrc 时走默认固定配乐模板 public/bgm.m4a；传 "none" 可关闭
  const inputProps = audioSrc
    ? { receiver, blessing, sender, audioSrc: audioSrc === 'none' ? '' : audioSrc }
    : { receiver, blessing, sender };

  const jobId = randomUUID();
  jobs.set(jobId, { status: 'running', createdAt: Date.now() });
  running += 1;
  // 立即返回任务编号，渲染在后台进行；客户端离开也不会中断渲染
  runJob(jobId, inputProps);
  res.status(202).json({ jobId });
});

app.get('/api/jobs/:id', (req, res) => {
  const job = jobs.get(req.params.id);
  if (!job) return res.status(404).json({ error: '找不到这个任务，可能已过期或服务器已重启。' });
  res.json({ status: job.status, url: job.url, error: job.error });
});

// 删除超过保留期的视频文件和任务记录
function cleanupOld() {
  const cutoff = Date.now() - RETENTION_MS;
  for (const [id, job] of jobs) {
    if (job.status !== 'running' && job.createdAt < cutoff) jobs.delete(id);
  }
  for (const name of fs.readdirSync(rendersDir)) {
    if (!name.startsWith('xiaoyang-') || !name.endsWith('.mp4')) continue;
    const file = path.join(rendersDir, name);
    try {
      if (fs.statSync(file).mtimeMs < cutoff) fs.unlinkSync(file);
    } catch (err) {
      console.error('清理文件失败：', name, err.message);
    }
  }
}
cleanupOld();
setInterval(cleanupOld, 60 * 60 * 1000).unref();

app.get('/api/health', (req, res) => res.json({ ok: true, running, maxJobs: MAX_JOBS }));

// 非 API 路径回退到前端页面（仅在 dist 存在时生效）
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.get(/^\/(?!api\/|renders\/).*/, (req, res) => res.sendFile(path.join(distDir, 'index.html')));
}

const port = Number(process.env.PORT || 3001);
app.listen(port, '0.0.0.0', () => console.log(`Render API listening on http://localhost:${port}`));
