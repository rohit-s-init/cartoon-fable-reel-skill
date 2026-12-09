// Character poster (1080×1920, reel frame) + expression sheet (1920×1200) for the default cast, rendered
// with headless Edge/Chrome.  Usage: node sheet.js <outDir>      (env BROWSER = browser path, optional)
// For a new cast, copy this file and change the rows/poster below to call your own rig functions.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const C = require('./characters.js');
const { mithu, guruji, chiu, sunburst, ground, title, chip, place } = C;

const here = path.resolve(process.argv[2] || '.');
fs.mkdirSync(here, { recursive: true });
const EDGE = process.env.BROWSER || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium']
  .find(p => fs.existsSync(p));
const page = (w, h, svg) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:#000}</style></head>
<body><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg></body></html>`;

// ---------- poster ----------
{
  const W = 1080, H = 1920, G = 1250;
  const nameTag = (x, name, role) => `
    <text x="${x}" y="${G + 120}" text-anchor="middle" font-family="Nirmala UI" font-weight="700" font-size="50" fill="#FFD23F" stroke="#3A1E00" stroke-width="8" paint-order="stroke">${name}</text>
    <text x="${x}" y="${G + 180}" text-anchor="middle" font-family="Nirmala UI" font-weight="700" font-size="34" fill="#fff" stroke="#3A1E00" stroke-width="6" paint-order="stroke">${role}</text>`;
  const svg = sunburst(W, H, 540, 760, '#1C9E95', '#24B5AA') +
    title(540, 215, 'आपले कलाकार!', 104) + chip(540, 330, 'कोडिंगची गोष्ट 💻', 42) +
    ground(W, H, G) +
    place(chiu({ eyes: 'half', smirk: true }), 735, G - 352, 1.0) +
    place(guruji({}), 375, G - 352 - 6, 1.08) +
    place(mithu({ eyes: 'open', look: [0.4, 0], wing: 'up', beak: 'open' }), 15, G - 352, 1.0) +
    nameTag(170, 'मिठू पोपट', 'विद्यार्थी') + nameTag(540, 'घुबड गुरुजी', 'मास्तर') + nameTag(890, 'चिऊ', 'हुशार मैत्रीण') +
    `<text x="540" y="${G + 420}" text-anchor="middle" font-family="Nirmala UI" font-weight="700" font-size="40" fill="#fff" stroke="#3A1E00" stroke-width="7" paint-order="stroke">पोपटपंची नको, लूप वापर!</text>`;
  fs.writeFileSync(path.join(here, 'poster.html'), page(W, H, svg));
}

// ---------- expression sheet ----------
{
  const W = 1920, H = 1200;
  const rows = [
    ['मिठू पोपट', 'विद्यार्थी', mithu, [
      ['सामान्य', {}], ['खूश', { eyes: 'happy', wing: 'up', beak: 'open' }], ['घाबरलेला', { eyes: 'shock', beak: 'open', sweat: true }],
      ['थकलेला', { eyes: 'half', sweat: true }], ['रडका', { eyes: 'closed', beak: 'open', tears: true }]]],
    ['घुबड गुरुजी', 'मास्तर', guruji, [
      ['कडक', {}], ['बोलताना', { beak: 'open', brows: 'raised', look: [0.6, 0] }], ['चकित', { eyes: 'shock', brows: 'raised', beak: 'open', sweat: true }],
      ['खूश', { eyes: 'happy', brows: 'soft' }], ['रागावलेले', { eyes: 'angry', steam: true, beak: 'open' }]]],
    ['चिऊ', 'हुशार मैत्रीण', chiu, [
      ['सामान्य', {}], ['आयडिया!', { bulb: true, wing: 'up', beak: 'open' }], ['कूल', { eyes: 'half', smirk: true }],
      ['खूश', { eyes: 'happy' }], ['चकित', { eyes: 'shock', beak: 'open' }]]],
  ];
  let svg = `<rect width="${W}" height="${H}" fill="#FFF6E5"/>` + title(W / 2, 92, 'भाव आणि एक्सप्रेशन', 72);
  const s = 0.72, rowH = 360, top = 150, colW = 300, left = 360;
  rows.forEach(([name, role, fn, exprs], r) => {
    const y0 = top + r * rowH;
    svg += `<rect x="30" y="${y0 + 10}" width="${W - 60}" height="${rowH - 20}" rx="28" fill="${['#E3F7E6', '#F4E6D6', '#F1E8FF'][r]}" stroke="#161616" stroke-width="3"/>`;
    svg += `<text x="190" y="${y0 + 170}" text-anchor="middle" font-family="Nirmala UI" font-weight="700" font-size="52" fill="#161616">${name}</text>
            <text x="190" y="${y0 + 225}" text-anchor="middle" font-family="Nirmala UI" font-weight="700" font-size="32" fill="#555">${role}</text>`;
    exprs.forEach(([label, opts], c) => {
      const x = left + c * colW;
      svg += place(fn(opts), x + (colW - 300 * s) / 2, y0 + 22, s);
      svg += `<text x="${x + colW / 2}" y="${y0 + rowH - 38}" text-anchor="middle" font-family="Nirmala UI" font-weight="700" font-size="30" fill="#161616">${label}</text>`;
    });
  });
  fs.writeFileSync(path.join(here, 'expressions.html'), page(W, H, svg));
}

// ---------- render ----------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'reel_sheet_'));
for (const [name, w, h] of [['poster', 1080, 1920], ['expressions', 1920, 1200]]) {
  const out = path.join(here, name + '.png');
  execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${profile}`,
    `--window-size=${w},${h}`, `--screenshot=${out}`, 'file:///' + path.join(here, name + '.html').replace(/\\/g, '/')],
    { stdio: 'ignore', timeout: 90000 });
  console.log('rendered', out);
}
