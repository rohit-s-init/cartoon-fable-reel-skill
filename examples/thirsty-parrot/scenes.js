// Episode: "तहानलेला पोपट" (the thirsty parrot). Worked example for the cartoon-fable-reel skill.
// Each S.sN draws one scene; cue times come from W(sceneId, word) so motion lands on the narration.


S.s1 = (t, sc) => {
  const tM = W('s1', 'मिठू'), tB = W('s1', 'भुसा'), tC = W('s1', 'चुत्या');
  const dumb = t >= tC;
  const capLift = t >= tB ? 55 * Math.min(1.1, popK(t, tB, 0.35)) : 0;
  const sM = 1.75, cx = 540, fy = G + 40;
  let s = sunburst(WD, HT, 540, 1000, '#2B93E0', '#47AEF0') + ground(WD, HT, G);
  s += put(mithu({ eyes: blinkAt(t) && !dumb ? 'closed' : 'open', look: [Math.sin(t * 1.3) * 0.5, -0.2], cross: dumb, tongue: dumb, capLift }), cx, fy, sM, { t });
  const a = t * 5.2;
  s += fly(cx + Math.cos(a) * 230, fy - 200 * sM - 130 + Math.sin(a * 1.7) * 60, t);
  s += popG(t, tM, 850, 1220, chip(850, 1220, 'मिठू 🦜', 46));
  s += header(t, sc.t0, ['जगातला सगळ्यात', 'ढ पोपट!'], 'आजची गोष्ट 📖');
  return s;
};

S.s2 = (t, sc) => {
  const tO = W('s2', 'ऑम्लेट'), tT = W('s2', 'नगरपालिकेच्या');
  let s = sky('#FF8C2E', '#FFD27A') + sun(830, 620, 120, t, true) + heat(t) + houses() + ground(WD, HT, G);
  if (t >= tO) s += popG(t, tO, 700, G + 210, omelette(700, G + 210, t));
  if (t >= tT) s += popG(t, tT, 900, G + 60, tap(900, G + 60, t - tT));
  s += put(mithu({ eyes: blinkAt(t, 1) ? 'closed' : 'half', tongue: true, sweat: true }), 330, G + 40, 1.55, { t, rot: Math.sin(t * 2.2) * 3 });
  s += header(t, sc.t0, ['मे महिन्याचं ऊन!'], '४५° 🔥');
  return s;
};

S.s3 = (t, sc) => {
  const t0 = sc.t0, tF = W('s3', 'सापडलं'), tW = W('s3', 'पाणी'), tD = W('s3', 'लवड्याने'), tMa = W('s3', 'मान'), tA = W('s3', 'अर्धा');
  const potX = 620, potBase = G + 50, potS = 1.35, mY = mouthOf(potBase, potS), sM = 1.5;
  let s = sky('#6CC9F2', '#D3F2FF') + sun(930, 540, 66, t) + lightClouds(t) + tree(140) + ground(WD, HT, G);
  if (t < tD) {
    const k = easeInOut(prog(t, t0, t0 + 1.8));
    const hop = k < 1 ? -Math.abs(Math.sin(t * 9)) * 24 : 0;
    const found = t >= tF, excited = found && t < tF + 0.9;
    s += put(mithu({ eyes: found ? (excited ? 'shock' : 'happy') : 'half', tongue: !found, sweat: !found, beak: found ? 'open' : 'closed', wing: excited ? 'up' : 'down', wingL: excited ? 'up' : 'down' }), lerp(-170, 340, k), G + 40 + hop, sM, { t });
    s += pot(potX, potBase, potS);
  } else {
    // head-first into the pot: anchor = top of Mithu's head (local 150,90)
    const k = easeInOut(prog(t, tD, tD + 0.45));
    let depth = 0.14;
    if (t >= tMa) depth = lerp(0.14, 0.32, easeOut(prog(t, tMa, tMa + 0.3)));
    if (t >= tA) depth = lerp(0.32, 0.6, easeOut(prog(t, tA, tA + 0.4)));
    const wig = t >= tA ? Math.sin(t * 24) * 8 : Math.sin(t * 14) * 3;
    const X = lerp(340, potX, k), Y = lerp(G + 40 - 262 * sM, mY + depth * 260 * sM, k) - 200 * Math.sin(Math.PI * k);
    const R = lerp(0, 180, k) + (k >= 1 ? wig : 0);
    const m = mithu({ eyes: 'shock', beak: 'open' });
    const g = `<g transform="translate(${X} ${Y}) rotate(${R}) scale(${sM}) translate(-150 -90)">${m}</g>`;
    s += k > 0.7 ? `<clipPath id="above"><rect x="0" y="0" width="${WD}" height="${mY + 4}"/></clipPath><g clip-path="url(#above)">${g}</g>` : g;
    s += pot(potX, potBase, potS);
  }
  if (t >= tW) s += popG(t, tW, 850, 800, inset(850, 800, 150, { water: 0.1, t, label: 'पाणी तळाला 💧' }));
  s += header(t, t0, ['मडकं सापडलं!'], null);
  return s;
};

S.s4 = (t, sc) => {
  const t0 = sc.t0, tC = W('s4', 'आजोबांनी'), tCh = W('s4', 'च्यायला');
  const det = t >= tCh, sM = 1.5;
  let s = sunburst(WD, HT, 540, 1000, '#139C8E', '#1FB5A6') + ground(WD, HT, G);
  s += put(mithu({ eyes: det ? 'angry' : (blinkAt(t) ? 'closed' : 'open'), look: [0.5, -0.6], beak: det ? 'open' : 'closed', wing: det ? 'up' : 'down' }), 290, G + 40, sM, { t });
  s += popG(t, t0 + 0.1, 290, 760, bulbBig(290, 760, t));
  if (t >= tC) s += popG(t, tC, 660, 720, thought(t - tC));
  if (det) s += popG(t, tCh, 760, 1180, bubble(760, 1180, 'आता बघाच! 😤', 50));
  s += header(t, t0, ['डोक्यात', 'बल्ब पेटला!'], 'आयडिया 💡');
  return s;
};

const S5P = 1.1;
function s5Times() {
  return { t0: SC.find(s => s.id === 's5').t0, tE: W('s5', 'एक'), tDo: W('s5', 'दोन'), tDa: W('s5', 'दहा'), tP: W('s5', 'पन्नास'), tSh: W('s5', 'शंभर'),
    tSa: W('s5', 'सकाळची'), tDu: W('s5', 'दुपार'), tSn: W('s5', 'संध्याकाळ'), tBh: W('s5', 'भुगा'), tK: W('s5', 'काठोकाठ') };
}
S.s5 = (t, sc) => {
  const T = s5Times();
  const day = t < T.tSa ? 0 : t < T.tDu ? 0.5 * prog(t, T.tSa, T.tDu) : 0.5 + 0.5 * prog(t, T.tDu, T.tSn + 0.6);
  const top = day < 0.5 ? hexLerp('#7CCBF5', '#3EA9F0', day * 2) : hexLerp('#3EA9F0', '#FF7F50', (day - 0.5) * 2);
  const bot = day < 0.5 ? hexLerp('#E3F6FF', '#BDE6FF', day * 2) : hexLerp('#BDE6FF', '#FFD29E', (day - 0.5) * 2);
  let s = sky(top, bot) + sun(lerp(110, 970, day), 920 - 330 * Math.sin(Math.PI * day), 78, t, false, day > 0.75) + tree(100) + ground(WD, HT, G) + pile(880, G + 80);
  let N = 0, bump = -9;
  [[T.tE, 1], [T.tDo, 2], [T.tDa, 10], [T.tP, 50], [T.tSh, 100]].forEach(([w, n]) => { if (t >= w) { N = n; bump = w; } });
  if (t >= T.tSh) N = Math.round(lerp(100, 500, prog(t, T.tSh, T.tK)));
  const potX = 430, potBase = G + 50, potS = 1.15, mY = mouthOf(potBase, potS), sM = 0.95;
  let m = '', peb = '';
  if (t < T.tK - 0.15) {
    const ph = (((t - T.t0) / S5P) % 1 + 1) % 1, hoverY = mY - 30, gY = G + 40, pileX = 850;
    let x, y, carry;
    if (ph < 0.42) { const k = easeInOut(ph / 0.42); x = lerp(pileX, potX, k); y = lerp(gY, hoverY, k) - 200 * Math.sin(Math.PI * k); carry = true; }
    else if (ph < 0.58) { x = potX; y = hoverY - 10 * Math.sin((ph - 0.42) / 0.16 * Math.PI); carry = ph < 0.5; }
    else { const k = easeInOut((ph - 0.58) / 0.42); x = lerp(potX, pileX, k); y = lerp(hoverY, gY, k) - 200 * Math.sin(Math.PI * k); carry = false; }
    const flying = ph > 0.03 && ph < 0.97, up = flying && flapOn(t), tired = t >= T.tBh;
    m = put(mithu({ eyes: tired ? 'half' : (blinkAt(t) ? 'closed' : 'open'), pebble: carry, sweat: tired, wing: up ? 'up' : 'down', wingL: up ? 'up' : 'down' }), x, y, sM, { t, bob: 0 });
    if (ph >= 0.5 && ph < 0.6) { const fk = (ph - 0.5) / 0.1; peb = `<ellipse cx="${potX + 2}" cy="${lerp(hoverY - 108 * sM, mY, fk * fk)}" rx="19" ry="14" fill="#9AA3AD" stroke="${OL}" stroke-width="4"/>`; }
  } else {
    m = put(mithu({ eyes: 'happy', beak: 'open', wing: 'up', wingL: 'up', sweat: true }), 660, G + 40, 1.2, { t });
  }
  s += peb + pot(potX, potBase, potS) + m;
  const p = N / 500;
  s += inset(850, 860, 140, { water: 0.12 + 0.84 * p, pebbles: 0.8 * p, t, label: 'मडक्याच्या आत 🔍' });
  const kb = 1 + 0.3 * Math.max(0, 1 - (t - bump) / 0.25);
  s += `<g transform="translate(540 500) scale(${kb}) translate(-540 -500)">${label(540, 528, 'खडे: ' + dev(N), 84, '#FFFFFF')}</g>`;
  const chipTxt = t < T.tDu ? 'सकाळ ☀️' : t < T.tSn ? 'दुपार 🌤️' : 'संध्याकाळ 🌇';
  const chipT0 = t < T.tDu ? T.t0 + 0.2 : t < T.tSn ? T.tDu : T.tSn;
  s += header(t, T.t0, ['मिठूची मेहनत!'], chipTxt, chipT0);
  if (t >= T.tK) s += popG(t, T.tK, 540, 680, bubble(540, 680, 'काठोकाठ! 🎉', 54));
  return s;
};

function s6Times() {
  return { t0: SC.find(s => s.id === 's6').t0, tC: W('s6', 'चिऊ'), tSt: W('s6', 'स्ट्रॉ'), tG: W('s6', 'घोट'), tTh: W('s6', 'ठणठणीत'),
    tD: W('s6', 'ढेकर'), tTa: W('s6', 'टाटा'), tU: W('s6', 'उडून'), tH: W('s6', 'हलकट') };
}
S.s6 = (t, sc) => {
  const T = s6Times();
  const potX = 485, potBase = G + 50, potS = 1.25, mY = mouthOf(potBase, potS);
  let s = sky('#FF7F50', '#FFD29E') + sun(950, G - 40, 92, t, false, true) + tree(100) + ground(WD, HT, G);
  const arrived = t >= T.tC + 0.5;
  const lean = arrived ? lerp(16, 0, easeOut(prog(t, T.tC + 0.5, T.tC + 0.9))) : lerp(0, 16, easeOut(prog(t, T.t0, T.t0 + 0.6)));
  s += put(mithu({ eyes: !arrived ? 'happy' : (t >= T.tH ? 'angry' : 'shock'), beak: 'open', look: [0.7, 0] }), 225, G + 40, 1.3, { t, rot: lean });
  s += pot(potX, potBase, potS);
  const landX = 805, landY = G + 40, sC = 1.35;
  let cx = null, cy = 0, wing = 'down', eyes = blinkAt(t) ? 'closed' : 'half', beak = 'closed';
  if (t >= T.tC && t < T.tC + 1.1) { const k = easeOut(prog(t, T.tC, T.tC + 1.1)); cx = lerp(1260, landX, k); cy = lerp(650, landY, k) - 120 * Math.sin(Math.PI * k); wing = flapOn(t) ? 'up' : 'down'; }
  else if (t >= T.tC + 1.1 && t < T.tU) {
    cx = landX; cy = landY;
    if (t >= T.tD && t < T.tD + 0.9) { eyes = 'happy'; beak = 'open'; }
    if (t >= T.tTa) { wing = flapOn(t, 5) ? 'up' : 'down'; eyes = 'happy'; }
  } else if (t >= T.tU) { const k = easeIn(prog(t, T.tU, T.tU + 1.0)); cx = lerp(landX, 1320, k); cy = lerp(landY, 280, k); wing = flapOn(t) ? 'up' : 'down'; eyes = 'happy'; }
  if (cx !== null) s += put(chiu({ eyes, beak, wing, smirk: eyes === 'half' }), cx, cy, sC, { t, bob: t < T.tC + 1.1 ? 0 : 1 });
  if (cx !== null && t >= T.tSt && t < T.tU) {
    const by = landY - 121.4 * sC + 2, d = `M${potX + 16} ${mY + 6} Q${potX + 30} ${mY - 150} ${potX + 130} ${mY - 150} Q${landX - 120} ${mY - 150} ${landX - 110} ${by - 50} Q${landX - 104} ${by} ${landX - 14} ${by}`;
    s += popG(t, T.tSt, potX + 120, mY - 100, `<path d="${d}" stroke="${OL}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#FFD23F" stroke-width="16" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#E0242B" stroke-width="16" fill="none" stroke-dasharray="10 18"/>`);
  }
  const drain = prog(t, T.tG, T.tTh + 0.4);
  s += inset(230, 700, 140, { water: lerp(0.96, 0, easeInOut(drain)), pebbles: 0.8, t, label: 'मडक्याच्या आत 🔍' });
  if (t >= T.tG && t < T.tTh + 0.6) s += popG(t, T.tG, 640, 860, label(640, 880, 'सुर्रर्र...', 56, '#FFFFFF'));
  if (t >= T.tD && t < T.tD + 1.2) s += popG(t, T.tD, 820, 980, bubble(820, 980, 'बुर्रप! 😮‍💨', 50));
  if (t >= T.tTa && t < T.tU + 0.8) s += popG(t, T.tTa, 860, 1000, bubble(860, 1000, 'टाटा 👋', 50));
  s += header(t, T.t0, ['आणि मग', 'आली चिऊ!'], 'स्ट्रॉ 🥤', T.tSt);
  return s;
};

S.s7 = (t, sc) => {
  const tD = W('s7', 'डोळ्यात');
  let s = sunburst(WD, HT, 540, 1000, '#1B2752', '#24346A') + ground(WD, HT, G);
  s += pot(830, G + 50, 1.05, { heap: true });
  s += put(mithu({ eyes: 'closed', beak: 'open', tears: true, blush: false }), 400, G + 40, 1.6, { t, rot: Math.sin(t * 9) * 1.5 });
  if (t >= tD) s += popG(t, tD, 760, 820, `${chip(760, 820, 'मिळालेलं पाणी 💧', 40)}<path d="M640 860 Q560 930 486 1000" stroke="#FFD23F" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M486 1000 l34 -6 M486 1000 l8 -32" stroke="#FFD23F" stroke-width="10" stroke-linecap="round"/>`);
  s += header(t, sc.t0, ['मिठूची', 'वाट लागली!'], '💔');
  return s;
};

S.s8 = (t, sc) => {
  const tF = W('s8', 'फाटलं'), tP = W('s8', 'पाऊस'), tL = W('s8', 'लवड्यासारखा');
  const k = prog(t, tF - 0.1, tF + 0.4);
  let s = sky('#4E5B69', '#8E9BA8') + darkClouds(t) + ground(WD, HT, G) + `<rect y="${G}" width="${WD}" height="${HT - G}" fill="#24344F" opacity="${0.3 * k}"/>` + (k > 0 ? puddles(t) : '');
  s += pot(830, G + 50, 1.05, { overflow: t >= tP, t });
  s += put(mithu({ eyes: 'shock', beak: 'open', wet: t >= tF }), 400, G + 40, 1.6, { t });
  if (k > 0) s += rain(t, k);
  s += lightning(t, [tF, tP + 0.55, tL]);
  s += header(t, sc.t0, ['आभाळ फाटलं!'], 'धो धो ⛈️');
  return s;
};

S.s9 = (t, sc) => {
  const tG = W('s9', 'गोष्टी'), tS = W('s9', 'स्ट्रॉने'), tDh = W('s9', 'ढ');
  let s = sunburst(WD, HT, 540, 1000, '#1C8F52', '#26A862') + ground(WD, HT, G) + branch();
  s += put(guruji({ eyes: blinkAt(t, 0.5) ? 'closed' : 'half', brows: 'soft' }), 280, 1150, 1.1, { t, rot: Math.sin(t * 4) * 5, bob: 0 });
  const dunce = t >= tDh, sq = dunce ? 1 - 0.12 * Math.max(0, 1 - (t - tDh) / 0.25) : 1;
  s += put(mithu({ eyes: blinkAt(t, 1.3) ? 'closed' : 'half', wet: true, dunce }), 790, G + 40, 1.45 * sq, { t });
  if (t >= tG) s += popG(t, tG, 540, 560, `<rect x="70" y="490" width="940" height="140" rx="34" fill="#FFFFFF" stroke="${OL}" stroke-width="7"/><text x="540" y="580" text-anchor="middle" font-family="Nirmala UI" font-weight="700" font-size="56" fill="${OL}">गोष्टी वाचून अक्कल येत नाही!</text>`);
  if (t >= tS) s += popG(t, tS, 540, 720, `<rect x="250" y="660" width="580" height="120" rx="34" fill="#FFF4C2" stroke="${OL}" stroke-width="7"/><text x="540" y="740" text-anchor="middle" font-family="Nirmala UI, Segoe UI Emoji" font-weight="700" font-size="54" fill="${OL}">🥤 स्ट्रॉ  &gt;  🪨 दगड</text>`);
  s += header(t, sc.t0, ['तात्पर्य 😂'], null);
  return s;
};

// ---------- sound cues ----------
function EVENTS() {
  const ev = [];
  SC.forEach((s, i) => { if (i) ev.push({ t: s.t0, type: 'whoosh' }); });
  const s1 = SC[0];
  ev.push({ t: 0, type: 'buzz', dur: SC[1].t0 });
  ev.push({ t: W('s1', 'भुसा'), type: 'boing' });
  ev.push({ t: W('s2', 'ऑम्लेट'), type: 'sizzle', dur: 2.6 });
  ev.push({ t: W('s2', 'नगरपालिकेच्या'), type: 'drip' });
  ev.push({ t: W('s3', 'सापडलं'), type: 'ding' });
  ev.push({ t: W('s3', 'लवड्याने') + 0.4, type: 'bonk' });
  ev.push({ t: SC.find(s => s.id === 's4').t0 + 0.1, type: 'ding' });
  const T5 = s5Times();
  for (let n = 0; ; n++) { const tt = T5.t0 + (n + 0.6) * S5P; if (tt > T5.tK - 0.15) break; ev.push({ t: tt, type: 'plop' }); }
  ev.push({ t: T5.tK, type: 'tada' });
  const T6 = s6Times();
  ev.push({ t: T6.tC, type: 'flutter', dur: 1.1 });
  ev.push({ t: T6.tG, type: 'slurp', dur: T6.tTh + 0.4 - T6.tG });
  ev.push({ t: T6.tD, type: 'burp' });
  ev.push({ t: T6.tU, type: 'flutter', dur: 1.0 });
  ev.push({ t: SC.find(s => s.id === 's7').t0, type: 'trombone' });
  const tF = W('s8', 'फाटलं'), tP = W('s8', 'पाऊस'), tL = W('s8', 'लवड्यासारखा');
  [tF, tP + 0.55, tL].forEach(x => ev.push({ t: x, type: 'thunder' }));
  ev.push({ t: tF, type: 'rain', dur: SC.find(s => s.id === 's8').t1 - tF });
  ev.push({ t: W('s9', 'ढ'), type: 'boing' });
  const musicOff = SC.find(s => s.id === 's7').t0, musicOn = SC.find(s => s.id === 's9').t0;
  ev.push({ t: 0, type: 'music', dur: musicOff }, { t: musicOn, type: 'music', dur: END - musicOn });
  return ev;
}

