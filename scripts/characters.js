// Original cast for the Marathi coding-story reels.
// Each character is drawn in its own 300×380 box; feet touch y≈352. Flat fills, thick dark outlines.
// Every function takes an options object so the same rig can be animated later (eyes, beak, wings, extras).

const OUT = '#161616';
let _uid = 0;
const uid = () => 'c' + (++_uid);

// ---------- shared parts ----------
function stickLegs(color, xs, top, bottom) {
  return xs.map(x => `
    <path d="M${x} ${top} L${x} ${bottom}" stroke="${OUT}" stroke-width="12" stroke-linecap="round"/>
    <path d="M${x} ${bottom} l-17 9 M${x} ${bottom} l0 11 M${x} ${bottom} l17 9" stroke="${OUT}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M${x} ${top} L${x} ${bottom}" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
    <path d="M${x} ${bottom} l-17 9 M${x} ${bottom} l0 11 M${x} ${bottom} l17 9" stroke="${color}" stroke-width="5" stroke-linecap="round" fill="none"/>`).join('');
}

// One cartoon eye. side = -1 for the viewer's left eye, +1 for the right eye (used by slanted lids).
function eye(cx, cy, r, mode, look, lid, side) {
  const [lx, ly] = look || [0, 0];
  const px = cx + lx * r * 0.32, py = cy + ly * r * 0.32;
  const white = (rr) => `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="#fff" stroke="${OUT}" stroke-width="5"/>`;
  const pupil = (pr) => `<circle cx="${px}" cy="${py}" r="${pr}" fill="${OUT}"/>
    <circle cx="${px - pr * 0.35}" cy="${py - pr * 0.4}" r="${Math.max(2.5, pr * 0.32)}" fill="#fff"/>`;
  const clip = (inner) => { const id = uid(); return `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r - 2}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  switch (mode) {
    case 'shock':
      return white(r * 1.15) + `<circle cx="${cx}" cy="${cy}" r="${r * 0.22}" fill="${OUT}"/>`;
    case 'happy':
      return `<path d="M${cx - r * 0.9} ${cy + r * 0.25} Q${cx} ${cy - r * 0.95} ${cx + r * 0.9} ${cy + r * 0.25}" stroke="${OUT}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    case 'closed':
      return `<path d="M${cx - r * 0.85} ${cy} Q${cx} ${cy + r * 0.6} ${cx + r * 0.85} ${cy}" stroke="${OUT}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    case 'half': // tired / unimpressed: flat lid over the top half
      return white(r) + `<circle cx="${px}" cy="${py + r * 0.32}" r="${r * 0.42}" fill="${OUT}"/>` +
        clip(`<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${r * 1.0}" fill="${lid}"/>`) +
        `<path d="M${cx - r + 2} ${cy} L${cx + r - 2} ${cy}" stroke="${OUT}" stroke-width="5"/>` +
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${OUT}" stroke-width="5"/>`;
    case 'angry': { // lid slants down toward the inner corner
      const inner = side < 0 ? cx + r : cx - r, outer = side < 0 ? cx - r : cx + r;
      return white(r) + pupil(r * 0.42) +
        clip(`<polygon points="${outer},${cy - r * 0.55} ${inner},${cy + r * 0.05} ${inner},${cy - r - 2} ${outer},${cy - r - 2}" fill="${lid}"/>`) +
        `<path d="M${outer} ${cy - r * 0.55} L${inner} ${cy + r * 0.05}" stroke="${OUT}" stroke-width="5"/>` +
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${OUT}" stroke-width="5"/>`;
    }
    default:
      return white(r) + pupil(r * 0.45);
  }
}

const blush = (xs, y, rx = 15) => xs.map(x => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.55}" fill="#FF8FA3" opacity="0.75"/>`).join('');
const sweat = (x, y, s = 1) => `<path d="M${x} ${y} q${-9 * s} ${16 * s} 0 ${22 * s} q${9 * s} ${-6 * s} 0 ${-22 * s}z" fill="#7FD3FF" stroke="${OUT}" stroke-width="3"/>`;
const tears = (xs, y) => xs.map(x => `<path d="M${x - 5} ${y} L${x - 5} ${y + 95} L${x + 5} ${y + 95} L${x + 5} ${y}z" fill="#6EC6FF" opacity="0.85"/>`).join('');

// ---------- मिठू पोपट: the student (green parrot, sideways blue cap with </>) ----------
function mithu(o = {}) {
  o = Object.assign({ eyes: 'open', look: [0, 0], beak: 'closed', wing: 'down', wingL: 'down', sweat: false, tears: false, blush: true,
    tongue: false, pebble: false, dunce: false, wet: false, cross: false, capLift: 0 }, o);
  if (o.tongue) o.beak = 'open';
  const G = '#3FC35A', GD = '#2A9746', BL = '#2F80ED';
  const er = 26, ex = [122, 178], ey = 166;
  const wingL = o.wingL === 'up'
    ? `<path d="M74 200 Q15 165 12 98 Q54 130 86 185 Z" fill="${GD}" stroke="${OUT}" stroke-width="5"/>
       <path d="M18 120 Q14 105 12 98" stroke="${BL}" stroke-width="9" fill="none" stroke-linecap="round"/>`
    : `<path d="M66 185 Q22 245 68 300 Q92 255 84 195 Z" fill="${GD}" stroke="${OUT}" stroke-width="5"/>
                 <path d="M50 262 Q58 285 68 300" stroke="${BL}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  const wingR = {
    down: `<path d="M234 185 Q278 245 232 300 Q208 255 216 195 Z" fill="${GD}" stroke="${OUT}" stroke-width="5"/>
           <path d="M250 262 Q242 285 232 300" stroke="${BL}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
    up: `<path d="M226 200 Q285 165 288 98 Q246 130 214 185 Z" fill="${GD}" stroke="${OUT}" stroke-width="5"/>
         <path d="M282 120 Q286 105 288 98" stroke="${BL}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  }[o.wing];
  const beakOpen = o.beak === 'open'
    ? `<ellipse cx="150" cy="226" rx="17" ry="20" fill="#7A1022" stroke="${OUT}" stroke-width="5"/>
       <ellipse cx="150" cy="236" rx="10" ry="8" fill="#FF7A8A"/>
       <path d="M134 232 Q150 258 166 232" fill="#D9452B" stroke="${OUT}" stroke-width="5"/>`
    : `<path d="M138 220 Q150 236 162 220" fill="#D9452B" stroke="${OUT}" stroke-width="5"/>`;
  return `
  <path d="M182 268 Q238 300 262 352 Q228 336 176 296 Z" fill="${GD}" stroke="${OUT}" stroke-width="5"/>
  <path d="M170 276 Q214 318 224 362 Q196 340 162 296 Z" fill="${BL}" stroke="${OUT}" stroke-width="5"/>
  ${stickLegs('#A7ADB5', [128, 172], 300, 350)}
  ${wingL}
  <ellipse cx="150" cy="200" rx="95" ry="110" fill="${G}" stroke="${OUT}" stroke-width="6"/>
  <ellipse cx="150" cy="264" rx="56" ry="40" fill="#B6EC74"/>
  ${wingR}
  ${o.capLift > 0 ? [100, 125, 150, 175, 200].map((x, i) => `<path d="M${x} 130 L${x + (i - 2) * 14} ${130 - o.capLift * (0.75 + 0.1 * (i % 2))}" stroke="${OUT}" stroke-width="9" stroke-linecap="round"/><path d="M${x} 130 L${x + (i - 2) * 14} ${130 - o.capLift * (0.75 + 0.1 * (i % 2))}" stroke="#E8C34A" stroke-width="4" stroke-linecap="round"/>`).join('') : ''}
  ${o.dunce ? `<path d="M88 138 L150 -6 L212 138 Z" fill="#FFF4D6" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="150" cy="-6" r="10" fill="#FF4D6D" stroke="${OUT}" stroke-width="4"/>
    <text x="150" y="112" text-anchor="middle" font-family="Nirmala UI" font-weight="700" font-size="58" fill="#E0242B">ढ</text>` : `
  <g transform="translate(0 ${-o.capLift})">
  <path d="M80 136 Q150 44 220 136 Z" fill="#2F6BFF" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M208 126 Q258 112 272 130 Q248 146 210 140 Z" fill="#1E4FD6" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="150" cy="90" r="7" fill="#1E4FD6" stroke="${OUT}" stroke-width="4"/>
  <text x="150" y="126" text-anchor="middle" font-family="Consolas, monospace" font-weight="700" font-size="26" fill="#fff">&lt;/&gt;</text>
  </g>`}
  ${o.blush ? blush([100, 200], 200) : ''}
  ${eye(ex[0], ey, er, o.eyes, o.cross ? [0.75, 0.1] : o.look, G, -1)}${eye(ex[1], ey, er, o.eyes, o.cross ? [-0.75, 0.1] : o.look, G, 1)}
  ${beakOpen}
  ${o.tongue ? `<path d="M141 244 Q138 286 150 288 Q162 286 159 244 Z" fill="#FF7A8A" stroke="${OUT}" stroke-width="4"/><path d="M150 252 L150 276" stroke="#D94F66" stroke-width="3"/>` : ''}
  <path d="M130 184 Q150 170 170 184 Q172 214 154 232 Q146 238 147 228 Q140 210 130 184 Z" fill="#FF5A36" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
  ${o.pebble ? `<ellipse cx="152" cy="244" rx="20" ry="15" fill="#9AA3AD" stroke="${OUT}" stroke-width="4"/><ellipse cx="146" cy="239" rx="6" ry="4" fill="#C9D0D7"/>` : ''}
  ${o.sweat ? sweat(78, 118) + sweat(232, 150, 0.8) : ''}
  ${o.wet ? sweat(64, 210, 1.1) + sweat(236, 230, 1.1) + sweat(110, 300, 0.9) + sweat(200, 96, 0.9) : ''}
  ${o.tears ? tears([122, 178], 186) : ''}`;
}

// ---------- घुबड गुरुजी: the teacher (owl, white Gandhi topi, round glasses, cane) ----------
function guruji(o = {}) {
  o = Object.assign({ eyes: 'open', look: [0, 0], brows: 'stern', beak: 'closed', cane: true, steam: false, sweat: false }, o);
  const B = '#8C5A34', BD = '#6B4226', FACE = '#ECD5AF';
  const ex = [114, 186], ey = 166;
  const disc = (extra) => `<circle cx="114" cy="166" r="44" ${extra}/><circle cx="186" cy="166" r="44" ${extra}/><ellipse cx="150" cy="190" rx="58" ry="34" ${extra}/>`;
  const browPath = {
    stern: ['M86 122 L140 138', 'M214 122 L160 138'],
    raised: ['M86 124 Q112 108 140 122', 'M214 124 Q188 108 160 122'],
    soft: ['M86 124 Q112 114 140 124', 'M214 124 Q188 114 160 124'],
  }[o.brows];
  const brows = browPath.map(d => `<path d="${d}" stroke="${OUT}" stroke-width="17" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#D7DCE2" stroke-width="10" stroke-linecap="round" fill="none"/>`).join('');
  const beak = o.beak === 'open'
    ? `<path d="M139 194 L161 194 L150 206 Z" fill="#F2A33A" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
       <ellipse cx="150" cy="212" rx="9" ry="8" fill="#7A1022" stroke="${OUT}" stroke-width="3"/>
       <path d="M143 218 L157 218 L150 228 Z" fill="#E08A1E" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`
    : `<path d="M139 194 L161 194 L150 216 Z" fill="#F2A33A" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
  const cane = o.cane ? `
    <path d="M246 212 L264 352" stroke="${OUT}" stroke-width="14" stroke-linecap="round"/>
    <path d="M246 212 Q244 186 222 194" stroke="${OUT}" stroke-width="14" stroke-linecap="round" fill="none"/>
    <path d="M246 212 L264 352" stroke="#9A6430" stroke-width="7" stroke-linecap="round"/>
    <path d="M246 212 Q244 186 222 194" stroke="#9A6430" stroke-width="7" stroke-linecap="round" fill="none"/>` : '';
  const steam = o.steam ? [60, 240].map(x => `<path d="M${x} 96 q-12 -14 0 -28 q12 -14 0 -28" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.9"/>`).join('') : '';
  return `
  <polygon points="74,128 58,70 112,108" fill="${BD}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
  <polygon points="226,128 242,70 188,108" fill="${BD}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
  ${stickLegs('#F2A33A', [128, 172], 300, 350)}
  <path d="M64 180 Q24 248 72 306 Q96 258 86 192 Z" fill="${BD}" stroke="${OUT}" stroke-width="5"/>
  <ellipse cx="150" cy="205" rx="95" ry="112" fill="${B}" stroke="${OUT}" stroke-width="6"/>
  <ellipse cx="150" cy="266" rx="60" ry="44" fill="#D8B083"/>
  ${[[128, 252], [150, 262], [172, 252], [138, 280], [162, 280]].map(([x, y]) => `<path d="M${x - 8} ${y} l8 7 l8 -7" stroke="${BD}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}
  ${cane}
  <path d="M236 180 Q262 210 240 222 Q228 214 216 192 Z" fill="${BD}" stroke="${OUT}" stroke-width="5"/>
  ${disc(`fill="${FACE}" stroke="${OUT}" stroke-width="9"`)}${disc(`fill="${FACE}"`)}
  <!-- Gandhi topi -->
  <path d="M92 106 L208 106 L197 72 Q150 57 103 72 Z" fill="#FBFBF6" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M96 95 L204 95" stroke="#D9D9D0" stroke-width="5"/><path d="M150 62 L150 95" stroke="#D9D9D0" stroke-width="4"/>
  <!-- glasses -->
  <path d="M138 164 Q150 156 162 164" stroke="${OUT}" stroke-width="6" fill="none"/>
  <path d="M86 160 L66 152 M214 160 L234 152" stroke="${OUT}" stroke-width="6" stroke-linecap="round"/>
  ${eye(ex[0], ey, 24, o.eyes, o.look, FACE, -1)}${eye(ex[1], ey, 24, o.eyes, o.look, FACE, 1)}
  <circle cx="114" cy="166" r="29" fill="none" stroke="${OUT}" stroke-width="7"/><circle cx="186" cy="166" r="29" fill="none" stroke="${OUT}" stroke-width="7"/>
  ${brows}
  ${beak}
  ${o.steam ? `<ellipse cx="96" cy="200" rx="16" ry="9" fill="#FF5A5A" opacity="0.7"/><ellipse cx="204" cy="200" rx="16" ry="9" fill="#FF5A5A" opacity="0.7"/>` : ''}
  ${steam}
  ${o.sweat ? sweat(242, 130) : ''}`;
}

// ---------- चिऊ: the clever friend (sparrow, pink bow, purple headphones round her neck) ----------
function chiu(o = {}) {
  o = Object.assign({ eyes: 'open', look: [0, 0], beak: 'closed', wing: 'down', bulb: false, smirk: false }, o);
  const B = '#B98250', BD = '#7A4A26', CR = '#F7E8CD';
  const id = uid();
  const wingR = o.wing === 'up'
    ? `<path d="M222 205 Q282 168 282 104 Q240 136 210 190 Z" fill="${BD}" stroke="${OUT}" stroke-width="5"/>
       <path d="M236 172 L262 138 M226 186 L254 158" stroke="${CR}" stroke-width="4" stroke-linecap="round"/>`
    : `<path d="M232 196 Q272 250 230 300 Q208 258 214 204 Z" fill="${BD}" stroke="${OUT}" stroke-width="5"/>
       <path d="M236 226 L226 246 M240 250 L228 270" stroke="${CR}" stroke-width="4" stroke-linecap="round"/>`;
  const beak = o.beak === 'open'
    ? `<path d="M137 204 L163 204 L150 214 Z" fill="#F2B13B" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
       <ellipse cx="150" cy="219" rx="9" ry="7" fill="#7A1022" stroke="${OUT}" stroke-width="3"/>
       <path d="M142 224 L158 224 L150 232 Z" fill="#E29B22" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`
    : `<path d="M137 204 L163 204 L150 224 Z" fill="#F2B13B" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
  const lashes = (cx, side) => `<path d="M${cx + side * 20} ${166} l${side * 11} -9" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>`;
  const bulb = o.bulb ? `
    <g transform="translate(250 92)">
      <path d="M0 -26 L0 -40 M-26 -14 L-36 -24 M26 -14 L36 -24" stroke="#FFD23F" stroke-width="6" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="20" fill="#FFE45C" stroke="${OUT}" stroke-width="4"/>
      <rect x="-9" y="18" width="18" height="12" rx="3" fill="#9AA0A6" stroke="${OUT}" stroke-width="3"/>
    </g>` : '';
  return `
  <g transform="translate(150 352) scale(0.88) translate(-150 -352)">
  <path d="M60 250 Q20 268 18 300 Q46 296 72 278 Z" fill="${BD}" stroke="${OUT}" stroke-width="5"/>
  ${stickLegs('#E0A070', [130, 170], 300, 350)}
  <path d="M68 196 Q28 250 70 300 Q92 258 86 204 Z" fill="${BD}" stroke="${OUT}" stroke-width="5"/>
  <clipPath id="${id}"><ellipse cx="150" cy="208" rx="90" ry="102"/></clipPath>
  <ellipse cx="150" cy="208" rx="90" ry="102" fill="${B}"/>
  <g clip-path="url(#${id})">
    <path d="M40 150 Q150 106 260 150 L260 90 L40 90 Z" fill="${BD}"/>
    <ellipse cx="150" cy="186" rx="76" ry="52" fill="${CR}"/>
    <ellipse cx="150" cy="268" rx="58" ry="40" fill="${CR}"/>
  </g>
  <ellipse cx="150" cy="208" rx="90" ry="102" fill="none" stroke="${OUT}" stroke-width="6"/>
  ${wingR}
  <!-- headphones round the neck -->
  <path d="M86 236 Q150 284 214 236" stroke="${OUT}" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="M86 236 Q150 284 214 236" stroke="#8B5CF6" stroke-width="9" fill="none" stroke-linecap="round"/>
  <rect x="66" y="214" width="30" height="44" rx="12" fill="#8B5CF6" stroke="${OUT}" stroke-width="5"/>
  <rect x="204" y="214" width="30" height="44" rx="12" fill="#8B5CF6" stroke="${OUT}" stroke-width="5"/>
  <!-- bow -->
  <g transform="translate(206 116) rotate(18)">
    <path d="M0 0 L-26 -16 L-26 16 Z M0 0 L26 -16 L26 16 Z" fill="#FF5FA2" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
    <circle r="7" fill="#FF8CC0" stroke="${OUT}" stroke-width="4"/>
  </g>
  ${blush([102, 198], 206, 13)}
  ${eye(122, 180, 24, o.eyes, o.look, CR, -1)}${eye(178, 180, 24, o.eyes, o.look, CR, 1)}
  ${(o.eyes === 'open' || o.eyes === 'half') ? lashes(122, -1) + lashes(178, 1) : ''}
  ${o.smirk ? `<path d="M160 146 Q180 132 200 142" stroke="${OUT}" stroke-width="7" stroke-linecap="round" fill="none"/>` : ''}
  ${beak}
  ${bulb}
  </g>`;
}

// ---------- scenery helpers ----------
function sunburst(w, h, cx, cy, c1, c2, rays = 22) {
  let s = `<rect width="${w}" height="${h}" fill="${c1}"/>`;
  const R = Math.hypot(w, h) * 1.2;
  for (let i = 0; i < rays; i += 2) {
    const a0 = (i / rays) * Math.PI * 2, a1 = ((i + 1) / rays) * Math.PI * 2;
    s += `<polygon points="${cx},${cy} ${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)}" fill="${c2}"/>`;
  }
  return s;
}

function ground(w, h, top) {
  let s = '';
  // grass bumps along the horizon
  for (let x = -40; x < w + 80; x += 150) s += `<ellipse cx="${x}" cy="${top + 12}" rx="110" ry="58" fill="#4CB050" stroke="${OUT}" stroke-width="5"/>`;
  for (let x = 20; x < w; x += 70) s += `<path d="M${x} ${top - 8} l6 -16 M${x + 14} ${top - 6} l3 -18" stroke="#2E8B3A" stroke-width="4" stroke-linecap="round"/>`;
  s += `<rect x="0" y="${top}" width="${w}" height="${h - top}" fill="#C88B55"/>`;
  s += `<rect x="0" y="${top + (h - top) * 0.45}" width="${w}" height="${h}" fill="#B37943"/>`;
  s += `<path d="M0 ${top} L${w} ${top}" stroke="${OUT}" stroke-width="6"/>`;
  // cracks
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < Math.round(w / 55); i++) {
    const x = rnd() * w, y = top + 40 + rnd() * (h - top - 80);
    s += `<path d="M${x} ${y} l${18 + rnd() * 14} ${20 + rnd() * 10} l${-10 + rnd() * 6} ${18 + rnd() * 10} l${14} ${12}" stroke="#7E4E26" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  }
  return s;
}

const title = (x, y, txt, size = 92) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Nirmala UI" font-weight="700" font-size="${size}" fill="#FFD23F" stroke="#3A1E00" stroke-width="${size * 0.13}" paint-order="stroke" stroke-linejoin="round">${txt}</text>`;
function chip(x, y, txt, size = 40) {
  const w = txt.length * size * 0.55 + 60;
  return `<rect x="${x - w / 2}" y="${y - size * 0.95}" width="${w}" height="${size * 1.45}" rx="${size * 0.72}" fill="#151515" stroke="#FFD23F" stroke-width="3"/>
    <text x="${x}" y="${y}" text-anchor="middle" font-family="Nirmala UI" font-weight="700" font-size="${size}" fill="#fff">${txt}</text>`;
}
const place = (svg, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${svg}</g>`;

if (typeof module !== 'undefined') module.exports = { mithu, guruji, chiu, sunburst, ground, title, chip, place };
