// lib.js: shared animation toolkit for cartoon fable reels.
// Loaded after characters.js and data.js (WORDS, SCENES, END), before the episode's scenes.js.
// The episode defines S.<sceneId> = (t, sc) => svgString for every scene, and EVENTS() for sound cues.
const WD = 1080, HT = 1920, G = 1300, OL = '#161616';

// ---------- maths ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = k => 1 - Math.pow(1 - k, 3);
const easeIn = k => k * k * k;
const easeInOut = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOutBack = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const popK = (t, t0, d = 0.32) => { const k = (t - t0) / d; return k <= 0 ? 0 : k >= 1 ? 1 : easeOutBack(k); };
const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const blinkAt = (t, ph = 0) => ((t + ph) % 3.3) < 0.12;
const flapOn = (t, hz = 12) => Math.floor(t * hz) % 2 === 0;
function hexLerp(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map(s => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, k)));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
const DEV = '०१२३४५६७८९';
const dev = n => String(n).replace(/\d/g, d => DEV[d]);

// ---------- timing from the voiceover ----------
const norm = s => s.replace(/[.,!?'"]/g, '');
function W(sid, needle, nth = 0) {
  const inScene = WORDS.filter(w => w.scene === sid);
  let list = inScene.filter(w => norm(w.text) === needle);
  if (!list.length) list = inScene.filter(w => w.text.includes(needle));
  if (!list.length) throw new Error('word not found: ' + sid + ' ' + needle);
  return list[Math.min(nth, list.length - 1)].start;
}
const SC = SCENES.map((s, i) => ({ id: s.id, t0: i === 0 ? 0 : s.start - 0.12, t1: i + 1 < SCENES.length ? SCENES[i + 1].start - 0.12 : END }));

// ---------- placement ----------
function put(svg, cx, feetY, s, o = {}) {
  const sy = 1 + 0.018 * Math.sin((o.t || 0) * 6 + (o.ph || 0)) * (o.bob == null ? 1 : o.bob);
  return `<g transform="translate(${cx} ${feetY}) rotate(${o.rot || 0}) scale(${s} ${s * sy}) translate(-150 -352)">${svg}</g>`;
}
const popG = (t, t0, cx, cy, inner, d) => { const k = popK(t, t0, d); return k <= 0 ? '' : `<g transform="translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})">${inner}</g>`; };

function header(t, t0, lines, chipTxt, chipT0) {
  let s = '';
  lines.forEach((ln, i) => {
    const y = 190 + i * 112;
    s += popG(t, t0 + i * 0.08, 540, y - 30, title(540, y, ln, 96));
  });
  if (chipTxt) { const cy = 190 + lines.length * 112 + 8; s += popG(t, chipT0 == null ? t0 + 0.2 : chipT0, 540, cy - 14, chip(540, cy, chipTxt, 42)); }
  return s;
}
const label = (x, y, txt, size = 50, fill = '#fff') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Nirmala UI, Segoe UI Emoji" font-weight="700" font-size="${size}" fill="${fill}" stroke="#2A1600" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round">${txt}</text>`;

// ---------- scenery ----------
const sky = (top, bot) => `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="${WD}" height="${HT}" fill="url(#sky)"/>`;

function sun(cx, cy, r, t, angry = false, evening = false) {
  const col = evening ? '#FF9E3D' : '#FFD23F';
  let s = `<circle cx="${cx}" cy="${cy}" r="${r * 1.9}" fill="${col}" opacity="0.18"/>`;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.45, a1 = a - 0.11, a2 = a + 0.11;
    s += `<polygon points="${cx + Math.cos(a1) * r * 1.12},${cy + Math.sin(a1) * r * 1.12} ${cx + Math.cos(a) * r * 1.6},${cy + Math.sin(a) * r * 1.6} ${cx + Math.cos(a2) * r * 1.12},${cy + Math.sin(a2) * r * 1.12}" fill="${col}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="${OL}" stroke-width="6"/>`;
  if (angry) {
    const e = r * 0.32;
    s += `<path d="M${cx - r * 0.62} ${cy - r * 0.42} L${cx - r * 0.12} ${cy - r * 0.2} M${cx + r * 0.62} ${cy - r * 0.42} L${cx + r * 0.12} ${cy - r * 0.2}" stroke="${OL}" stroke-width="9" stroke-linecap="round"/>
      <circle cx="${cx - e}" cy="${cy - r * 0.02}" r="${r * 0.1}" fill="${OL}"/><circle cx="${cx + e}" cy="${cy - r * 0.02}" r="${r * 0.1}" fill="${OL}"/>
      <path d="M${cx - r * 0.35} ${cy + r * 0.48} Q${cx} ${cy + r * 0.22} ${cx + r * 0.35} ${cy + r * 0.48}" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <ellipse cx="${cx - r * 0.6}" cy="${cy + r * 0.25}" rx="${r * 0.14}" ry="${r * 0.08}" fill="#FF5A36" opacity="0.6"/><ellipse cx="${cx + r * 0.6}" cy="${cy + r * 0.25}" rx="${r * 0.14}" ry="${r * 0.08}" fill="#FF5A36" opacity="0.6"/>`;
  }
  return s;
}

function cloud(cx, cy, s, fill, edge = OL) {
  const c = [[-62, 12, 48], [-14, -22, 62], [46, -2, 54], [8, 24, 50], [86, 22, 36], [-100, 30, 32]];
  const draw = extra => c.map(([x, y, r]) => `<circle cx="${cx + x * s}" cy="${cy + y * s}" r="${r * s}" ${extra}/>`).join('');
  return draw(`fill="${fill}" stroke="${edge}" stroke-width="${10}"`) + draw(`fill="${fill}"`);
}
const lightClouds = t => cloud(220 + ((t * 14) % 1300) - 200, 560, 1.0, '#FFFFFF') + cloud(760 + ((t * 9) % 1300) - 400, 470, 0.8, '#FFFFFF');

function heat(t) {
  let s = '';
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 170, k = ((t * 0.6 + i * 0.37) % 1);
    const y = G - 20 - k * 260;
    s += `<path d="M${x} ${y} q16 -22 0 -44 q-16 -22 0 -44" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity="${0.45 * Math.sin(Math.PI * k)}"/>`;
  }
  return s;
}

function house(x, s, wall, roof) {
  return `<g transform="translate(${x} ${G + 6}) scale(${s})">
    <rect x="-80" y="-120" width="160" height="120" fill="${wall}" stroke="${OL}" stroke-width="6"/>
    <polygon points="-104,-110 0,-196 104,-110" fill="${roof}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-60 -136 L60 -136 M-36 -158 L36 -158" stroke="#7A2A18" stroke-width="5"/>
    <rect x="-22" y="-70" width="44" height="70" fill="#7A4A26" stroke="${OL}" stroke-width="5"/>
    <rect x="34" y="-92" width="30" height="30" fill="#5AA9E6" stroke="${OL}" stroke-width="5"/>
  </g>`;
}
const houses = () => house(90, 0.85, '#F2D3A0', '#C2492E') + house(275, 0.62, '#EDE1C8', '#A93F2A') + house(590, 0.72, '#F6C98F', '#C2492E') + house(1010, 0.8, '#EDE1C8', '#A93F2A');

function tree(x) {
  let s = `<polygon points="${x - 44},${G + 20} ${x - 22},${G - 430} ${x + 22},${G - 430} ${x + 44},${G + 20}" fill="#7A4A26" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M${x - 8} ${G - 300} L${x - 90} ${G - 420} M${x + 10} ${G - 340} L${x + 96} ${G - 450}" stroke="${OL}" stroke-width="22" stroke-linecap="round"/>
    <path d="M${x - 8} ${G - 300} L${x - 90} ${G - 420} M${x + 10} ${G - 340} L${x + 96} ${G - 450}" stroke="#7A4A26" stroke-width="12" stroke-linecap="round"/>`;
  const c = [[-130, 20, 130], [0, -70, 165], [135, 10, 140], [-60, 90, 120], [80, 95, 120], [-170, -60, 90], [170, -70, 90]];
  const cy = G - 560;
  s += c.map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${cy + dy}" r="${r}" fill="#3E9E47" stroke="${OL}" stroke-width="12"/>`).join('');
  s += c.map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${cy + dy}" r="${r}" fill="#3E9E47"/>`).join('');
  s += [[-40, -110, 50], [90, -40, 40], [-120, 0, 36]].map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${cy + dy}" r="${r}" fill="#5CBF63"/>`).join('');
  return s;
}

function pot(cx, base, s, o = {}) {
  const C = '#C4622D', CD = '#9C4A1F';
  let g = `<ellipse cx="0" cy="6" rx="125" ry="16" fill="#000" opacity="0.18"/>
    <rect x="-56" y="-236" width="112" height="70" fill="${CD}" stroke="${OL}" stroke-width="6"/>
    <ellipse cx="0" cy="-100" rx="118" ry="104" fill="${C}" stroke="${OL}" stroke-width="6"/>
    <path d="M-80 -120 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16" stroke="#F6E3C6" stroke-width="6" fill="none" stroke-linejoin="round"/>
    <path d="M-104 -70 Q0 -40 104 -70" stroke="${CD}" stroke-width="5" fill="none"/>
    <ellipse cx="-48" cy="-150" rx="20" ry="38" fill="#fff" opacity="0.2"/>
    <ellipse cx="0" cy="-236" rx="74" ry="20" fill="${C}" stroke="${OL}" stroke-width="6"/>
    <ellipse cx="0" cy="-238" rx="56" ry="11" fill="${o.overflow ? '#3FB6F2' : '#3A1A0A'}"/>`;
  if (o.heap) {
    for (let i = 0; i < 16; i++) {
      const row = i < 7 ? 0 : i < 12 ? 1 : i < 15 ? 2 : 3, inRow = [7, 5, 3, 1][row], j = [0, 7, 12, 15][row];
      const x = (i - j - (inRow - 1) / 2) * 30, y = -246 - row * 24;
      g += `<ellipse cx="${x}" cy="${y}" rx="${17 + rnd(i) * 4}" ry="${13 + rnd(i + 9) * 3}" fill="${rnd(i + 3) > 0.5 ? '#9AA3AD' : '#B4BCC4'}" stroke="${OL}" stroke-width="4"/>`;
    }
  }
  if (o.overflow) {
    const t = o.t || 0;
    g += `<path d="M-66 -236 Q-120 -200 -122 -110 L-104 -110 Q-102 -196 -50 -232 Z M66 -236 Q120 -200 122 -110 L104 -110 Q102 -196 50 -232 Z" fill="#3FB6F2" stroke="${OL}" stroke-width="4" opacity="0.92"/>`;
    for (let i = 0; i < 6; i++) {
      const k = ((t * 1.6 + i / 6) % 1), side = i % 2 ? 1 : -1;
      g += `<circle cx="${side * (114 + k * 20)}" cy="${-110 + k * 110}" r="${7 - k * 3}" fill="#3FB6F2" stroke="${OL}" stroke-width="2"/>`;
    }
  }
  return `<g transform="translate(${cx} ${base}) scale(${s})">${g}</g>`;
}
const mouthOf = (base, s) => base - 238 * s;

function inset(cx, cy, r, o = {}) {
  const water = o.water == null ? 0.1 : o.water, pebbles = o.pebbles || 0, t = o.t || 0;
  const bot = cy + r * 0.74, top = cy - r * 0.72, span = bot - top;
  let inner = `<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="#F3D2AE"/>`;
  const pebTop = bot - pebbles * span;
  for (let row = 0; row < 12; row++) {
    const y = bot - 14 - row * 24;
    if (y < pebTop + 6) break;
    for (let k = 0; k < 9; k++) {
      const x = cx - r * 0.78 + (row % 2) * 16 + k * 34;
      if (x > cx + r * 0.8) break;
      const i = row * 20 + k;
      inner += `<ellipse cx="${x}" cy="${y}" rx="${15 + rnd(i) * 4}" ry="${11 + rnd(i + 5) * 3}" fill="${rnd(i + 2) > 0.5 ? '#9AA3AD' : '#B4BCC4'}" stroke="${OL}" stroke-width="3"/>`;
    }
  }
  if (water > 0.01) {
    const wl = bot - water * span;
    let d = `M${cx - r} ${wl}`;
    for (let x = -r; x <= r; x += 20) d += ` L${cx + x} ${wl + Math.sin(x * 0.05 + t * 5) * 5}`;
    d += ` L${cx + r} ${cy + r} L${cx - r} ${cy + r} Z`;
    inner += `<path d="${d}" fill="#2FA8EE" opacity="0.72"/><path d="${d.split(' L' + (cx + r) + ' ' + (cy + r))[0]}" stroke="#CFF1FF" stroke-width="5" fill="none"/>`;
  }
  inner += `<path d="M${cx - r * 0.95} ${cy - r * 1.1} L${cx - r * 0.82} ${bot} Q${cx} ${bot + r * 0.32} ${cx + r * 0.82} ${bot} L${cx + r * 0.95} ${cy - r * 1.1}" fill="none" stroke="#9C4A1F" stroke-width="20"/>`;
  return `<path d="M${cx - r * 0.72} ${cy + r * 0.72} L${cx - r * 1.08} ${cy + r * 1.08}" stroke="${OL}" stroke-width="30" stroke-linecap="round"/>
    <path d="M${cx - r * 0.72} ${cy + r * 0.72} L${cx - r * 1.08} ${cy + r * 1.08}" stroke="#6B4226" stroke-width="18" stroke-linecap="round"/>
    <clipPath id="insc"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><g clip-path="url(#insc)">${inner}</g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${OL}" stroke-width="18"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#FFFFFF" stroke-width="8"/>
    ${o.label ? chip(cx, cy + r + 58, o.label, 30) : ''}`;
}

function pile(x, y) {
  let s = '';
  const rows = [6, 5, 4, 3, 2, 1];
  rows.forEach((n, row) => { for (let k = 0; k < n; k++) { const i = row * 10 + k; s += `<ellipse cx="${x + (k - (n - 1) / 2) * 34}" cy="${y - row * 22}" rx="${18 + rnd(i) * 4}" ry="${13 + rnd(i + 4) * 3}" fill="${rnd(i + 1) > 0.5 ? '#9AA3AD' : '#B4BCC4'}" stroke="${OL}" stroke-width="4"/>`; } });
  return s;
}

function omelette(x, y, t) {
  let d = '';
  for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2, rr = 1 + 0.12 * Math.sin(i * 2.7); d += (i ? ' L' : 'M') + (x + Math.cos(a) * 120 * rr) + ' ' + (y + Math.sin(a) * 52 * rr); }
  let s = `<path d="${d} Z" fill="#FFFDF5" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
    <ellipse cx="${x + 10}" cy="${y - 4}" rx="38" ry="28" fill="#FFB627" stroke="${OL}" stroke-width="5"/><ellipse cx="${x - 2}" cy="${y - 14}" rx="10" ry="6" fill="#FFE08A"/>`;
  for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; s += `<path d="M${x - 50 + i * 50} ${y - 50 - k * 90} q12 -16 0 -32 q-12 -16 0 -32" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity="${Math.sin(Math.PI * k)}"/>`; }
  return s;
}

function tap(x, y, dt) {
  const k = (dt % 1.6) / 1.6, nozY = y - 268;
  const drop = k < 0.6 ? `<circle cx="${x - 76}" cy="${nozY + 10}" r="${4 + k * 10}" fill="#4FC3F7" stroke="${OL}" stroke-width="3"/>`
    : `<path d="M${x - 76} ${nozY + 6 + (k - 0.6) / 0.4 * 230} q-9 16 0 22 q9 -6 0 -22z" fill="#4FC3F7" stroke="${OL}" stroke-width="3"/>`;
  return `<rect x="${x - 10}" y="${y - 300}" width="20" height="300" fill="#8D99A6" stroke="${OL}" stroke-width="5"/>
    <path d="M${x} ${y - 290} L${x - 76} ${y - 290} L${x - 76} ${nozY}" stroke="${OL}" stroke-width="26" fill="none" stroke-linejoin="round"/>
    <path d="M${x} ${y - 290} L${x - 76} ${y - 290} L${x - 76} ${nozY}" stroke="#B9C2CC" stroke-width="14" fill="none" stroke-linejoin="round"/>
    <rect x="${x - 50}" y="${y - 316}" width="22" height="16" rx="4" fill="#E0242B" stroke="${OL}" stroke-width="4"/>
    ${drop}
    <rect x="${x - 150}" y="${y - 440}" width="300" height="96" rx="16" fill="#FFFFFF" stroke="${OL}" stroke-width="6"/>
    <text x="${x}" y="${y - 376}" text-anchor="middle" font-family="Nirmala UI, Segoe UI Emoji" font-weight="700" font-size="46" fill="#D21F26">पाणी बंद ❌</text>`;
}

function fly(x, y, t) {
  const w = flapOn(t, 30) ? 1 : 0.35;
  return `<g transform="translate(${x} ${y}) scale(1.9)">
    <ellipse cx="-8" cy="-12" rx="12" ry="${7 * w}" fill="#E8F4FF" stroke="${OL}" stroke-width="2" opacity="0.9"/>
    <ellipse cx="8" cy="-12" rx="12" ry="${7 * w}" fill="#E8F4FF" stroke="${OL}" stroke-width="2" opacity="0.9"/>
    <ellipse cx="0" cy="0" rx="14" ry="10" fill="${OL}"/><circle cx="9" cy="-3" r="4" fill="#D21F26"/></g>`;
}

function bulbBig(x, y, t) {
  const g = 0.75 + 0.25 * Math.sin(t * 10);
  let s = `<circle cx="${x}" cy="${y}" r="${80 * g}" fill="#FFF27A" opacity="0.35"/>`;
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.36; s += `<path d="M${x + Math.cos(a) * 54} ${y + Math.sin(a) * 54} L${x + Math.cos(a) * 82} ${y + Math.sin(a) * 82}" stroke="#FFD23F" stroke-width="8" stroke-linecap="round"/>`; }
  return s + `<circle cx="${x}" cy="${y}" r="38" fill="#FFE45C" stroke="${OL}" stroke-width="5"/>
    <path d="M${x - 10} ${y + 6} q10 -18 20 0" stroke="#E0A800" stroke-width="4" fill="none"/>
    <rect x="${x - 16}" y="${y + 34}" width="32" height="22" rx="5" fill="#9AA0A6" stroke="${OL}" stroke-width="4"/>`;
}

function crowMini(x, y, s, flapUp) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-48 10 L-96 30 L-50 34 Z" fill="#2A2A2A" stroke="${OL}" stroke-width="4"/>
    <ellipse cx="0" cy="10" rx="58" ry="48" fill="#2A2A2A" stroke="${OL}" stroke-width="5"/>
    <circle cx="40" cy="-34" r="36" fill="#2A2A2A" stroke="${OL}" stroke-width="5"/>
    <circle cx="52" cy="-42" r="11" fill="#fff"/><circle cx="55" cy="-42" r="5" fill="${OL}"/>
    <path d="M70 -36 L104 -26 L70 -18 Z" fill="#FF9F1C" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
    <path d="${flapUp ? 'M-10 0 Q-30 -60 10 -70 Q10 -30 10 0 Z' : 'M-20 0 Q-10 40 30 30 Q20 10 10 0 Z'}" fill="#444" stroke="${OL}" stroke-width="4"/>
  </g>`;
}

function thought(dt) {
  const cx = 680, cy = 700;
  const c = [[-200, 20, 95], [-90, -70, 120], [60, -80, 125], [190, 0, 105], [110, 100, 105], [-60, 110, 105], [-210, 100, 70]];
  let s = `<circle cx="430" cy="905" r="22" fill="#fff" stroke="${OL}" stroke-width="6"/><circle cx="395" cy="955" r="14" fill="#fff" stroke="${OL}" stroke-width="5"/>`;
  s += c.map(([x, y, r]) => `<circle cx="${cx + x}" cy="${cy + y}" r="${r}" fill="#fff" stroke="${OL}" stroke-width="12"/>`).join('');
  s += c.map(([x, y, r]) => `<circle cx="${cx + x}" cy="${cy + y}" r="${r}" fill="#fff"/>`).join('');
  const P = 0.9, k = (dt % P) / P;
  const potX = cx + 90, potBase = cy + 150, mY = mouthOf(potBase, 0.45);
  s += crowMini(cx - 90, cy - 40 + Math.sin(dt * 8) * 6, 0.8, flapOn(dt, 8));
  if (k < 0.75) { const fk = k / 0.75; s += `<ellipse cx="${lerp(cx - 5, potX, fk)}" cy="${lerp(cy - 62, mY, fk * fk)}" rx="10" ry="8" fill="#9AA3AD" stroke="${OL}" stroke-width="3"/>`; }
  s += pot(potX, potBase, 0.45, {});
  s += chip(cx, cy - 175, 'आजोबांची गोष्ट 👴', 30);
  return s;
}

function darkClouds(t) {
  let s = '';
  [[150, 470, 1.4], [520, 420, 1.7], [900, 480, 1.4], [330, 610, 1.1], [760, 640, 1.2]].forEach(([x, y, k], i) => { s += cloud(x + Math.sin(t * 0.8 + i) * 18, y, k, i % 2 ? '#5A6573' : '#6B7685'); });
  return s;
}
function rain(t, k0) {
  let s = '';
  for (let i = 0; i < 110; i++) {
    const x = (rnd(i) * 1300) - 110, sp = 1500 + rnd(i + 7) * 500;
    const y = ((rnd(i + 3) * 2200 + t * sp) % 2200) - 150;
    s += `<path d="M${x + y * 0.18} ${y} l${-9} ${-48}" stroke="#D6ECFF" stroke-width="5" stroke-linecap="round" opacity="${0.75 * k0}"/>`;
  }
  return s;
}
function lightning(t, flashes) {
  let s = '';
  flashes.forEach((f, i) => {
    const dt = t - f;
    if (dt < 0 || dt > 0.38) return;
    const x0 = [640, 300, 780][i % 3];
    let d = `M${x0} 520`;
    for (let k = 1; k <= 6; k++) d += ` L${x0 + (k % 2 ? -1 : 1) * (30 + rnd(i * 9 + k) * 40)} ${520 + k * 110}`;
    s += `<path d="${d}" stroke="#FFF59D" stroke-width="22" fill="none" opacity="0.6" stroke-linejoin="round"/><path d="${d}" stroke="#FFFFFF" stroke-width="9" fill="none" stroke-linejoin="round"/>`;
    s += `<rect width="${WD}" height="${HT}" fill="#FFFFFF" opacity="${0.7 * (1 - dt / 0.38)}"/>`;
  });
  return s;
}
function puddles(t) {
  let s = '';
  [[220, G + 260, 140], [660, G + 400, 170], [960, G + 200, 110], [430, G + 520, 120]].forEach(([x, y, r], i) => {
    s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.22}" fill="#5F87A8" opacity="0.75"/>`;
    const k = (t * 1.3 + i * 0.3) % 1;
    s += `<ellipse cx="${x + 20}" cy="${y}" rx="${r * 0.6 * k}" ry="${r * 0.13 * k}" fill="none" stroke="#D6ECFF" stroke-width="3" opacity="${1 - k}"/>`;
  });
  return s;
}
function branch() {
  let s = `<path d="M-40 1190 Q260 1140 560 1150" stroke="${OL}" stroke-width="56" fill="none" stroke-linecap="round"/>
    <path d="M-40 1190 Q260 1140 560 1150" stroke="#7A4A26" stroke-width="42" fill="none" stroke-linecap="round"/>
    <path d="M60 1180 Q120 1140 140 1110" stroke="#5E3A1E" stroke-width="6" fill="none"/>`;
  [[520, 1120], [560, 1170], [470, 1180], [40, 1150]].forEach(([x, y], i) => { s += `<ellipse cx="${x}" cy="${y}" rx="44" ry="22" transform="rotate(${-30 + i * 25} ${x} ${y})" fill="#4CB050" stroke="${OL}" stroke-width="5"/>`; });
  return s;
}
const bubble = (x, y, txt, size = 52) => {
  const w = txt.length * size * 0.56 + 70;
  return `<rect x="${x - w / 2}" y="${y - size * 1.05}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${OL}" stroke-width="6"/>
    <text x="${x}" y="${y}" text-anchor="middle" font-family="Nirmala UI, Segoe UI Emoji" font-weight="700" font-size="${size}" fill="${OL}">${txt}</text>`;
};

// ---------- frame dispatch ----------
const S = {};
function frameSVG(t) {
  const sc = SC.find(s => t >= s.t0 && t < s.t1) || SC[SC.length - 1];
  if (!S[sc.id]) throw new Error('scenes.js has no S.' + sc.id);
  return S[sc.id](t, sc);
}
