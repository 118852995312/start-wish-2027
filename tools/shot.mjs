// 页面截图工具（开发用）：用 Remotion 自带的 headless Chrome 打开页面并截图，同时输出控制台报错。
// 用法：node tools/shot.mjs <url> <out.png> [width] [height] [waitMs]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [url, out, w = '390', h = '1500', waitMs = '4000'] = process.argv.slice(2);
const chrome = path.join(
  root,
  'node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/win64/chrome-headless-shell-win64/chrome-headless-shell.exe'
);
const port = 9300 + Math.floor(Math.random() * 300);
const proc = spawn(
  chrome,
  [`--remote-debugging-port=${port}`, '--no-sandbox', '--disable-gpu', '--hide-scrollbars', `--window-size=${w},${h}`, 'about:blank'],
  { stdio: 'ignore' }
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWsUrl() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('DevTools not reachable');
}

try {
  const ws = new WebSocket(await getWsUrl());
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      errors.push('EXCEPTION: ' + (msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text));
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.push('CONSOLE.ERROR: ' + msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
    } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      errors.push('LOG.ERROR: ' + msg.params.entry.text + ' ' + (msg.params.entry.url || ''));
    }
  };
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  const send = (method, params = {}) =>
    new Promise((res) => {
      const i = ++id;
      pending.set(i, res);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: Number(w), height: Number(h), deviceScaleFactor: 1, mobile: Number(w) < 600 });
  await send('Page.navigate', { url });
  await sleep(Number(waitMs));
  const title = await send('Runtime.evaluate', { expression: 'document.title + " | " + document.querySelectorAll("input,textarea,button").length + " controls | " + document.body.innerText.slice(0, 80).replace(/\\n/g, " ")' });
  const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: Number(w), height: Number(h), scale: 1 } });
  fs.mkdirSync(path.dirname(path.resolve(root, out)), { recursive: true });
  fs.writeFileSync(path.resolve(root, out), Buffer.from(shot.result.data, 'base64'));
  console.log('page:', title.result?.result?.value);
  console.log('console errors:', errors.length ? errors.join('\n') : 'none');
  console.log('wrote', out);
  ws.close();
} finally {
  proc.kill();
}
