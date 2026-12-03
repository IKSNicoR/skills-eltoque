// Kit de «video de investigación» de elTOQUE · vertical 1080×1920.
// Todo lo que NO cambia de un video a otro: curvas de movimiento, texto rayado, cámara, piezas de datos,
// subtítulos, pasada de luz (halo, polvo, parpadeo), tiempos desde el off y arranque de la página.
// Lo que cambia (escenas, tiempos, eventos de sonido) va en js/film.js, que define:
//   buildT()          → arma el objeto T con los tiempos, usando wt(línea, palabra), lineEnd(i), lineStart(i)
//   scene(t, dn)      → dibuja el cuadro en el tiempo t (dn = número de dibujo, 15 por segundo)
//   buildEV()         → lista de eventos de sonido [{ t, type, ... }] (ver references/escenas.md)
// Carga: base.js → kit.js → film.js.
// Curvas: anclas de text-to-lottie (github.com/diffusionstudio/lottie, MIT). Dibujo: base.js de Scratch Film (Lemo-Opuscar, MIT).
'use strict';

// ---------- curvas ----------
function bez(x1, y1, x2, y2){
  return x => {
    x = clamp(x, 0, 1); if (x === 0 || x === 1) return x;
    let t = x;
    for (let i = 0; i < 12; i++){
      const it = 1 - t, cx = 3 * x1 * t * it * it + 3 * x2 * t * t * it + t * t * t - x;
      const dx = 3 * x1 * it * it + 6 * (x2 - x1) * t * it + 3 * (1 - x2) * t * t;
      if (Math.abs(cx) < 1e-5) break; if (Math.abs(dx) < 1e-6) break;
      t = clamp(t - cx / dx, 0, 1);
    }
    const it = 1 - t; return 3 * y1 * t * it * it + 3 * y2 * t * t * it + t * t * t;
  };
}
const E = {
  in: bez(.20, .75, .34, .94),       // entrance-sharp: entra rápido, aterriza suave (textos, marcas)
  settle: bez(.00, .65, .51, .99),   // settle-soft: aterrizaje hondo, sin rebote (datos serios)
  travel: bez(1.00, .49, .00, .55),  // travel-balanced: viaje de objetos y cámara
  exit: bez(1.00, .02, .54, .42),    // exit-accelerate: sale lento y termina rápido
  pop: bez(.94, .75, .34, .94),      // expressive-pop: el único gesto fuerte de un capítulo
};
const K = (t, a, b, e = E.settle) => e(seg(t, a, b));   // progreso 0→1 entre a y b con la curva e

// ---------- texto como cortes ----------
const TXT = {};
const JOST = { f: 'JOST', w: 600 }, JOSTB = { f: 'JOST', w: 800 }, MONO = { f: 'MONO' };
// imagen de texto en crema (o color), con rayas finas; hatch = relleno rayado diagonal (titulares grandes); clean = sin rayas
function txtImg(str, font, px, col = CREAM, o = {}){
  const key = [str, font.f, font.w, px, col, o.hatch ? 1 : 0, o.clean ? 1 : 0].join('|'); if (TXT[key]) return TXT[key];
  const c0 = mk(10, 10).getContext('2d'); c0.font = `${font.w || ''} ${px}px ${font.f}`;
  const tw = Math.ceil(c0.measureText(str).width) + 24, th = Math.ceil(px * 1.4);
  const c = mk(tw, th), g = c.getContext('2d');
  g.font = c0.font; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(str, 12, px * 1.08);
  const q = rng(str.length * 31 + px);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < (o.hatch || o.clean ? 0 : 10); i++){ g.globalAlpha = .2 + q() * .3; g.lineWidth = .6 + q() * 1.0; const y = q() * th; g.beginPath(); g.moveTo(0, y); g.lineTo(tw, y + (q() - .5) * 18); g.stroke(); }
  if (o.hatch){
    g.globalAlpha = 1; const st = Math.max(6, px * .022);
    for (let x = -th; x < tw + th; x += st + q() * st * .5){ g.lineWidth = st * .3 + q() * st * .25; g.beginPath(); g.moveTo(x, th + 4); g.lineTo(x + th * .55, -4); g.stroke(); }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  return (TXT[key] = c);
}
// la punta caliente de la aguja (aparece donde algo se está cortando)
function tipSpark(x, y, dn, r = 50){
  glow(x, y, r * 2.2, 'rgba(255,240,200,1)', .8);
  disc(x, y, r * .12, '#ffffff', .95);
  const q = rng(dn * 13 + 5 + Math.round(x));
  for (let i = 0; i < 12; i++){ const a = -Math.PI * q() - .2, d = r * (.3 + q() * 1.6), s = 2 + q() * r * .12; const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .8; G.globalAlpha = .85; G.fillStyle = q() < .7 ? CREAM : '#3a2a1c'; G.beginPath(); G.moveTo(px, py); G.lineTo(px + s, py + s * .3); G.lineTo(px + s * .2, py + s); G.closePath(); G.fill(); }
  G.globalAlpha = 1;
}

// ---------- cámara 2D: una sola hoja; S() pasa de coordenadas de mundo a pantalla ----------
let CZ = 1, KZ = 0, CF = [540, 960], CSC = [540, 960];
const S = (x, y) => [CSC[0] + (x - CF[0]) * CZ, CSC[1] + (y - CF[1]) * CZ];
// camara(k, foco, zoom, centro): k = 0 vista entera … 1 empuje completo hacia «foco» (mundo), que queda en «centro» (pantalla)
function camara(k, foco, zoom = 2.6, centro = [540, 860]){
  KZ = k; CZ = lerp(1, zoom, k); CF = foco; CSC = [lerp(foco[0], centro[0], k), lerp(foco[1], centro[1], k)];
}
// texto en coordenadas de mundo, cortado de izquierda a derecha (prog), con escala sc
function wText(img, x, y, sc, prog, dn, o = {}){
  if (prog <= 0 || (o.a ?? 1) <= 0.003) return;
  const p = S(x, y), s = sc * CZ, w = img.width * s, h = img.height * s;
  const jx = (h1(dn * 1.3 + x) - .5) * .8, jy = (h1(dn * 2.1 + y) - .5) * .8;
  G.save(); G.globalAlpha = o.a ?? 1;
  G.beginPath(); G.rect(p[0] - 4, p[1] - 4, (w + 8) * clamp(prog, 0, 1), h + 8); G.clip();
  G.drawImage(img, p[0] + jx, p[1] + jy, w, h); G.restore();
  if (prog < 1 && o.tip !== false) tipSpark(p[0] + w * prog, p[1] + h * .62, dn, (o.tipR ?? 40) * Math.min(1.6, CZ));
}
// línea de aguja en coordenadas de mundo, con progreso de corte; devuelve el punto final (pantalla)
function wLine(A, B, prog, dn, seed, o = {}){
  if (prog <= 0) return null;
  const n = Math.max(2, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 30)), P = [];
  for (let k = 0; k <= n * prog; k++){ const u = k / n; P.push(S(lerp(A[0], B[0], u), lerp(A[1], B[1], u) + (o.wave ?? 1.2) * Math.sin(u * 9 + seed))); }
  const end = S(lerp(A[0], B[0], prog), lerp(A[1], B[1], prog)); P.push(end);
  rs(seed * 991 + dn * 7);
  scratch(P, { w: (o.w ?? 3) * CZ, a: o.a ?? 1, col: o.col ?? CREAM, tail: o.tail });
  if (prog < 1 && o.tip !== false) tipSpark(end[0], end[1], dn, (o.tipR ?? 34) * Math.min(1.6, CZ));
  return end;
}
// subrayado de tinte (rojo = la cuenta sigue abierta; amarillo, azul…) bajo un texto, cortado de izquierda a derecha
function subrayado(x0, x1, y, prog, dn, col = RED, seed = 77){
  if (prog <= 0) return;
  const A = S(x0, y), B = S(lerp(x0, x1, prog), y + 3);
  rs(seed + dn); dye([A, B], { col, w: 14 * CZ, a: .85, n: 7 });
  rs(seed + 1 + dn); scratch([A, B], { w: 3 * CZ, tail: false });
  if (prog < 1) tipSpark(B[0], B[1], dn, 30);
}

// ---------- piezas de datos (cada una es un dato real; nunca decorativas) ----------
// marca: un trazo vertical = una unidad (una persona, un caso). Base en (x, yb).
function marca(i, x, yb, prog, dn, o = {}){
  if (prog <= 0) return;
  const lean = (h1(i * 7.1) - .5) * 9, hh = (o.alto ?? 60) + h1(i * 3.3) * 8, p = clamp(prog, 0, 1);
  const A = S(x, yb), B = S(x + lean * p, yb - hh * p);
  if (o.col && o.col !== CREAM){ rs(i * 131 + dn); dye([A, B], { col: o.col, w: 12 * CZ, a: .6, n: 5 }); }
  rs(i * 977 + dn * 13); scratch([A, B], { w: (o.w ?? 5.4) * CZ, a: o.a ?? 1 });
  if (p < 1) tipSpark(B[0], B[1], dn, 16 * Math.min(1.6, CZ));
  if (o.brillo > 0){ const m = S(x + lean * .5, yb - hh * .5); glow(m[0], m[1], 44 * CZ, 'rgba(255,240,200,1)', .65 * o.brillo); }
}
// luz: un punto encendido (amarillo = testimonios, familias, personas que hablaron). age = segundos desde que se encendió
function luz(x, y, r, age, a = 1, col = YEL){
  if (age < 0 || a <= .01) return;
  const p = S(x, y), b = 1 + 2.2 * Math.exp(-age * 7);
  glow(p[0], p[1], 26 * b * CZ, 'rgba(255,200,28,1)', .55 * a);
  disc(p[0], p[1], r * CZ, col, .9 * a);
  disc(p[0], p[1], r * .38 * CZ, CREAM, a);
}
// recorte de prensa / documento: contorno cortado, banda de tinte (titular) y renglones
function recorte(cx, cy, w, h, rot, a, seed, dn, col = BLUE, prog = 1){
  if (a <= .01) return;
  const c = Math.cos(rot), s = Math.sin(rot);
  const R2 = (x, y) => S(cx + x * c - y * s, cy + x * s + y * c);
  const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2]].map(p => R2(p[0], p[1]));
  const n = Math.max(2, Math.round(pts.length * prog));
  rs(seed * 131 + dn * 3);
  scratch(pts.slice(0, n), { w: 2.2 * CZ, a, tail: false });
  const bh = Math.min(18, h * .22);
  dye([R2(-w / 2 + 10, -h / 2 + 8 + bh / 2), R2(w / 2 - 10, -h / 2 + 8 + bh / 2)], { col, w: bh * CZ, a: .75 * a, n: 7 });
  rs(seed * 17 + dn * 5);
  scratch([R2(-w / 2 + 12, -h / 2 + 8 + bh / 2), R2(w * .25, -h / 2 + 8 + bh / 2)], { w: 2.6 * CZ, a: .9 * a, tail: false });
  const rows = h > 70 ? 4 : 1;
  for (let k = 0; k < rows; k++){
    const y = rows === 1 ? 6 : -h / 2 + 8 + bh + 14 + k * ((h - bh - 30) / (rows - 1 || 1));
    const x1 = w / 2 - 14 - (h1(seed * 3 + k) * w * .35);
    rs(seed * 7 + k * 13 + dn); scratch([R2(-w / 2 + 12, y), R2(x1, y)], { w: 1.4 * CZ, a: .7 * a, tail: false });
  }
}
// barra: un rectángulo rayado que crece desde la base (para comparar cantidades; la altura es proporcional al dato)
function barra(x, yb, ancho, alto, prog, dn, col = CREAM, seed = 1){
  if (prog <= 0) return;
  const h = alto * clamp(prog, 0, 1), P = [S(x, yb), S(x + ancho, yb), S(x + ancho, yb - h), S(x, yb - h)];
  rs(seed + dn); hatch(P, col, { gap: 7, a: .9, ang: .6, lw: [1.4, 3] });
  rs(seed * 3 + dn); scratch([P[0], P[3], P[2], P[1]], { w: 2.4 * CZ, tail: false });
  if (prog < 1) tipSpark(...S(x + ancho / 2, yb - h), dn, 26);
}
// anillo sin cerrar alrededor de un punto (señalar UN dato: «un joven», «el último caso»)
function anillo(cx, cy, rx, ry, prog, dn, seed = 501){
  if (prog <= 0) return; const P = [];
  for (let k = 0; k <= 30 * prog; k++){ const a = -1.9 + k / 30 * Math.PI * 1.82; P.push(S(cx + Math.cos(a) * rx * (1 + .06 * Math.sin(k)), cy + Math.sin(a) * ry)); }
  if (P.length > 1){ rs(seed + dn); scratch(P, { w: 2.2 * CZ, tail: false, a: .9 }); }
}
// «?» como una sola línea de aguja + su punto; devuelve el punto (pantalla)
function pregunta(cx, cy, sc, prog, dn){
  const P = [[-70, -60], [-62, -105], [-20, -132], [35, -128], [72, -95], [70, -45], [30, -12], [2, 22], [0, 70]].map(p => [cx + p[0] * sc, cy + p[1] * sc]);
  const n = Math.max(2, Math.ceil(P.length * clamp(prog / .85, 0, 1)));
  const Q = P.slice(0, n).map(p => S(p[0], p[1]));
  rs(4242 + dn * 3); scratch(Q, { w: 13 * sc * CZ, tail: false });
  if (prog < .85) tipSpark(...Q[Q.length - 1], dn, 40);
  if (prog >= .9){ const d = S(cx, cy + 120 * sc); rs(dn); hatch([[d[0] - 14 * sc, d[1] - 14 * sc], [d[0] + 14 * sc, d[1] - 14 * sc], [d[0] + 14 * sc, d[1] + 14 * sc], [d[0] - 14 * sc, d[1] + 14 * sc]], CREAM, { gap: 3, a: .95, ang: .6, lw: [1.4, 3] }); }
  return S(cx, cy + 120 * sc);
}
// celda vacía: el lugar del dato que todavía falta (rojo punteado) con la punta flotando encima
function celdaVacia(x, yb, prog, t, dn, dip = 0){
  if (prog <= 0) return;
  for (let k = 0; k < 4; k++){
    const a = k / 4, b = a + .14; if (prog < a) break;
    const A = S(x, yb - 66 * a), B = S(x, yb - 66 * Math.min(b, a + (prog - a)));
    rs(900 + k + dn); dye([A, B], { col: RED, w: 12 * CZ, a: .6, n: 5 }); scratch([A, B], { w: 2 * CZ, a: .7, tail: false });
  }
  const hov = S(x + 2, yb - 98 + Math.sin(t * 5.2) * 7 + dip);
  if (prog >= 1) tipSpark(hov[0], hov[1], dn, 20 + 6 * h1(dn));
}
// firma de cierre: dirección + elTOQUE, abajo a la izquierda (donde iban los subtítulos)
function firma(url, t0, t, dn){
  if (url) wText(txtImg(url, MONO, 40, CREAM), 64, 1418, 1, K(t, t0, t0 + .6, E.in), dn, { tipR: 26 });
  wText(txtImg('elTOQUE', JOSTB, 72, CREAM, { hatch: true }), 64, 1480, 1, K(t, t0 + .45, t0 + .95, E.in), dn, { tipR: 34 });
}

// ---------- tiempos: todo sale de las palabras del off (timeline.json) ----------
let TL = null, T = {};
const wt = (li, wi) => TL.lines[li].words[wi].t0;      // cuándo empieza la palabra wi de la línea li
const wEnd = (li, wi) => TL.lines[li].words[wi].t1;
const lineStart = i => TL.lines[i].start, lineEnd = i => TL.lines[i].end;

// ---------- subtítulos (opcionales: ?subs=1 → render con --q subs=1): abajo a la izquierda, crema, dos renglones ----------
let CAPS = [];
const spoken = tok => /^\d{4}/.test(tok) ? 22 : /^\d+/.test(tok) ? 13 : tok.length + 1;
function buildCaps(){
  CAPS = [];
  TL.lines.forEach((L, li) => {
    const toks = L.sub.split(' '), rows = []; let cur = '';
    for (const tk of toks){ if (cur && (cur + ' ' + tk).length > 33){ rows.push(cur); cur = tk; } else cur = (cur + ' ' + tk).trim(); }
    if (cur) rows.push(cur);
    const blocks = []; for (let i = 0; i < rows.length; i += 2) blocks.push(rows.slice(i, i + 2));
    const wts = blocks.map(b => b.join(' ').split(' ').reduce((s, t) => s + spoken(t), 0)), tot = wts.reduce((a, b) => a + b, 0);
    const next = TL.lines[li + 1] ? TL.lines[li + 1].start - .04 : L.end + .5;
    let acc = 0;
    blocks.forEach((b, k) => {
      const t0 = L.start + (L.end - L.start) * acc / tot; acc += wts[k];
      const t1 = k < blocks.length - 1 ? L.start + (L.end - L.start) * acc / tot : Math.min(next, L.end + .45);
      CAPS.push({ t0, t1, rows: b });
    });
  });
}
const SUBS = new URLSearchParams(location.search).get('subs') === '1';
const CAPX = 72, CAPY = 1412;
function captions(t){
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const imgs = c.rows.map(r => txtImg(r, JOST, 48, CREAM));
  const p = E.in(seg(t, c.t0, c.t0 + .3)), out = 1 - seg(t, c.t1 - .12, c.t1);
  const wmax = Math.max(...imgs.map(i => i.width));
  setG(ctx);
  ctx.save(); ctx.globalAlpha = out;
  ctx.beginPath(); ctx.rect(CAPX - 14, CAPY - 10, (wmax + 20) * p, 150); ctx.clip();
  imgs.forEach((im, k) => ctx.drawImage(im, CAPX - 12, CAPY + k * 60));
  ctx.restore();
}

// ---------- render: emulsión, escena (15 dibujos/s), pasada de luz, subtítulos ----------
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');
const SC = mk(W, H), sctx = SC.getContext('2d');
window.READY = false;
window.render = (t) => {
  if (!TL) return;
  const dn = Math.floor(t * 15 + 1e-6), tq = dn / 15;
  setG(sctx);
  sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalAlpha = 1; sctx.globalCompositeOperation = 'source-over'; sctx.filter = 'none';
  sctx.drawImage(EM[dn % 4], 0, 0);
  camara(0, [540, 960]);                                   // cada cuadro arranca con la vista entera; la escena la mueve
  scene(tq, dn);
  setG(sctx); sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalAlpha = 1;
  const wx = Math.sin(dn * 1.7) * .9, wy = Math.cos(dn * 1.3) * 1.1;   // vaivén del proyector
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(SC, wx, wy);
  ctx.save(); ctx.filter = 'blur(9px)'; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .4; ctx.drawImage(SC, wx, wy); ctx.restore();
  ctx.save(); ctx.filter = 'blur(28px)'; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .2; ctx.drawImage(SC, wx, wy); ctx.restore();
  ctx.drawImage(DUST[dn % DUST.length], 0, 0);
  const vg = ctx.createRadialGradient(W / 2, H / 2, W * .45, W / 2, H / 2, H * .75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = `rgba(0,0,0,${.05 * h1(dn * 3.3)})`; ctx.fillRect(0, 0, W, H);
  // con zoom, los trazos pasan por debajo de los subtítulos: se oscurece la franja
  if (SUBS && KZ > .01){ const g = ctx.createLinearGradient(0, 1250, 0, 1420); g.addColorStop(0, 'rgba(3,2,2,0)'); g.addColorStop(1, `rgba(3,2,2,${.9 * KZ})`); ctx.fillStyle = g; ctx.fillRect(0, 1250, W, H - 1250); }
  if (SUBS) captions(t);
  setG(sctx);
};
window.TEXTS = () => [];

// ---------- arranque ----------
(async () => {
  for (let i = 0; i < 4; i++){ EM.push(makeEmulsion(9 + i * 17)); DUST.push(makeDust(55 + i * 13)); }
  for (const [fam, url, d] of [['JOST', 'fonts/Jost.ttf', { weight: '100 900' }], ['MONO', 'fonts/PlexMono-SemiBold.ttf', {}]]){ const f = new FontFace(fam, `url('${url}')`, d); await f.load(); document.fonts.add(f); }
  TL = await (await fetch('timeline.json')).json();
  buildT(); T.DUR = TL.DUR; buildCaps();
  window.DUR = T.DUR;
  window.EV = buildEV();
  window.READY = true;
  if (!navigator.webdriver){ const t0 = performance.now(); const loop = () => { const t = ((performance.now() - t0) / 1000) % T.DUR; window.render(t); requestAnimationFrame(loop); }; loop(); }
})();
