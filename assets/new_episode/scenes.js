// New episode skeleton. Copy this folder, write scenes.json, make the VO, then fill in one S.<id> per scene.
// Everything in lib.js and characters.js is available: put, popG, header, label, bubble, W, SC, prog, ease*,
// sky, sun, cloud, tree, houses, pot, inset, pile, rain, lightning, darkClouds, puddles, branch, fly, bulbBig ...
// W(sceneId, word) = start time (s) of that narration word: use it to land actions on the words.

S.s1 = (t, sc) => {
  let s = sunburst(WD, HT, 540, 1000, '#2B93E0', '#47AEF0') + ground(WD, HT, G);
  s += put(mithu({ eyes: blinkAt(t) ? 'closed' : 'open' }), 540, G + 40, 1.7, { t });
  s += header(t, sc.t0, ['हुक: एक ओळ'], 'आजची गोष्ट 📖');
  return s;
};

S.s2 = (t, sc) => {
  let s = sky('#6CC9F2', '#D3F2FF') + sun(900, 540, 66, t) + lightClouds(t) + tree(140) + ground(WD, HT, G);
  s += pot(620, G + 50, 1.3);
  const k = easeInOut(prog(t, sc.t0, sc.t0 + 1.5));                 // walk in over 1.5 s
  s += put(mithu({ eyes: 'half', sweat: true }), lerp(-150, 330, k), G + 40, 1.5, { t });
  s += header(t, sc.t0, ['गडबड'], null);
  return s;
};

S.s3 = (t, sc) => {
  let s = sunburst(WD, HT, 540, 1000, '#1C8F52', '#26A862') + ground(WD, HT, G) + branch();
  s += put(guruji({ eyes: 'half', brows: 'soft' }), 280, 1150, 1.1, { t, rot: Math.sin(t * 4) * 5, bob: 0 });
  s += put(mithu({ eyes: 'half', dunce: t >= sc.t1 - 1 }), 790, G + 40, 1.45, { t });
  s += header(t, sc.t0, ['तात्पर्य 😂'], null);
  return s;
};

function EVENTS() {
  const ev = SC.slice(1).map(s => ({ t: s.t0, type: 'whoosh' }));
  ev.push({ t: 0, type: 'music', dur: END });
  ev.push({ t: SC[2].t1 - 1, type: 'boing' });
  return ev;
}
