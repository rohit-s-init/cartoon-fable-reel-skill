#!/usr/bin/env node
// Renders an episode through a headless Chromium browser (Edge or Chrome, DevTools protocol) into ffmpeg.
//   node render.js <project> preview 1.5,9,20   -> <project>/preview/p_<t>.png  (+ preview/sheet.png)
//   node render.js <project> full               -> <project>/out/video_noaudio.mp4 + out/events.json
// The project folder holds scenes.json, scenes.js and vo/alignment.json. A characters.js in the project
// replaces the skill's default cast. Env: BROWSER (path to msedge/chrome), FPS (default 30).
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), { spawn, spawnSync } = require('child_process');

const SKILL = __dirname;
const [, , projArg, mode = 'preview', times = '1'] = process.argv;
if (!projArg) { console.error('usage: node render.js <project> preview|full [t1,t2,...]'); process.exit(2); }
const P = path.resolve(projArg), FPS = +(process.env.FPS || 30), PORT = 9300 + Math.floor(Math.random() * 500);
const fileURL = p => 'file:///' + path.resolve(p).replace(/\\/g, '/');

function findBrowser() {
  if (process.env.BROWSER) return process.env.BROWSER;
  const c = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'];
  const f = c.find(x => fs.existsSync(x));
  if (!f) throw new Error('No Edge/Chrome found; set BROWSER=/path/to/browser');
  return f;
}

// ---- data.js: words and scene spans from the forced alignment ----
const al = JSON.parse(fs.readFileSync(path.join(P, 'vo/alignment.json'), 'utf8')).words.filter(w => w.text.trim());
const scenes = JSON.parse(fs.readFileSync(path.join(P, 'scenes.json'), 'utf8'));
let wi = 0; const WORDS = [], SCENES = [];
for (const s of scenes) {
  const n = s.text.trim().split(/\s+/).length, seg = al.slice(wi, wi + n); wi += n;
  if (seg.length < n) throw new Error(`alignment has fewer words than scenes.json (scene ${s.id})`);
  seg.forEach(w => WORDS.push({ text: w.text, start: w.start, end: w.end, scene: s.id }));
  SCENES.push({ id: s.id, start: seg[0].start, end: seg[seg.length - 1].end });
}
if (wi !== al.length) console.warn(`warning: alignment has ${al.length} words, scenes.json ${wi}; check the narration text matches the VO`);
const END = +(SCENES[SCENES.length - 1].end + 0.35).toFixed(3);
fs.writeFileSync(path.join(P, 'data.js'), `const WORDS=${JSON.stringify(WORDS)};\nconst SCENES=${JSON.stringify(SCENES)};\nconst END=${END};\n`);
const chars = fs.existsSync(path.join(P, 'characters.js')) ? path.join(P, 'characters.js') : path.join(SKILL, 'characters.js');
fs.writeFileSync(path.join(P, 'scene.html'), `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>html,body{margin:0;padding:0;overflow:hidden;background:#000}</style></head><body>
<svg id="root" xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"></svg>
<script src="${fileURL(chars)}"></script><script src="${fileURL(path.join(P, 'data.js'))}"></script>
<script src="${fileURL(path.join(SKILL, 'lib.js'))}"></script><script src="${fileURL(path.join(P, 'scenes.js'))}"></script>
<script>window.render=t=>{document.getElementById('root').innerHTML=frameSVG(t);return 1};</script></body></html>`);

const getJSON = url => new Promise((res, rej) => http.get(url, r => { let b = ''; r.on('data', d => b += d); r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } }); }).on('error', rej));
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function connect() {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'reel_render_'));
  const proc = spawn(findBrowser(), ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio', '--allow-file-access-from-files',
    `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, '--window-size=1080,1920', fileURL(path.join(P, 'scene.html'))], { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 60 && !target; i++) { await sleep(500); try { target = (await getJSON(`http://127.0.0.1:${PORT}/json`)).find(x => x.type === 'page' && x.url.includes('scene.html')); } catch (e) { } }
  if (!target) { proc.kill(); throw new Error('browser page did not come up'); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pend = new Map();
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  await sleep(800);
  const evalJS = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception ? r.exceptionDetails.exception.description : JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  const shot = async (fmt = 'jpeg') => Buffer.from((await send('Page.captureScreenshot', { format: fmt, quality: fmt === 'jpeg' ? 93 : undefined, clip: { x: 0, y: 0, width: 1080, height: 1920, scale: 1 } })).data, 'base64');
  return { evalJS, shot, close: () => { try { ws.close(); } catch (e) { } proc.kill(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { } }, 1500); } };
}

(async () => {
  const c = await connect();
  try {
    if (mode === 'preview') {
      const dir = path.join(P, 'preview'); fs.mkdirSync(dir, { recursive: true });
      const files = [];
      for (const t of times.split(',').map(Number)) {
        await c.evalJS(`render(${t})`);
        const f = path.join(dir, `p_${t.toFixed(2)}.png`); fs.writeFileSync(f, await c.shot('png')); files.push(f);
      }
      const n = files.length, inputs = files.flatMap(f => ['-i', f]);
      const fc = files.map((_, i) => `[${i}]scale=270:480[v${i}]`).join(';') + ';' + files.map((_, i) => `[v${i}]`).join('') + `hstack=inputs=${n}`;
      if (n > 1) spawnSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', fc, path.join(dir, 'sheet.png')], { stdio: 'inherit' });
      console.log('previews in', dir, n > 1 ? '(sheet.png = all of them side by side)' : '');
    } else if (mode === 'full') {
      const out = path.join(P, 'out'); fs.mkdirSync(out, { recursive: true });
      fs.writeFileSync(path.join(out, 'events.json'), JSON.stringify(JSON.parse(await c.evalJS('JSON.stringify(typeof EVENTS==="function"?EVENTS():[])')), null, 1));
      fs.writeFileSync(path.join(out, 'end.txt'), String(END));
      const n = Math.ceil(END * FPS), vid = path.join(out, 'video_noaudio.mp4');
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', vid], { stdio: ['pipe', 'inherit', 'inherit'] });
      const t0 = Date.now();
      for (let f = 0; f < n; f++) {
        await c.evalJS(`render(${(f / FPS).toFixed(4)})`);
        const buf = await c.shot('jpeg');
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if (f % 150 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      }
      ff.stdin.end();
      await new Promise(r => ff.on('close', r));
      console.log('video done', vid, 'length', END, 's');
    } else throw new Error('mode must be preview or full');
  } finally { c.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
