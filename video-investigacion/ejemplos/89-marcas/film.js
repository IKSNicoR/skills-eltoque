// «89 marcas» — elTOQUE, «Morir en uniforme». Ejemplo completo sobre kit.js (video aprobado por la redacción, 03/12/2026).
// Estructura: «Dos fuentes que se juntan». Tintes: crema = cada joven · azul = medios · amarillo = familias · rojo = «al menos».
// Guion: guion.json (10 líneas). Plenos: tras la línea 1 (el 89 viaja a titular) y tras la 6 (aparecen las 89 marcas).
'use strict';

// ---------- tiempos: cada gesto se ata a una palabra del off ----------
function buildT(){
  T = {
    alm0: .5, alm1: .95, n0: .95, n1: 1.75,                        // «AL MENOS» y «89» cortados
    hz0: wt(0, 14), hz1: wt(0, 20) + .45,                          // horizonte 2016 → 2026 («entre … veintiséis»)
    hd0: lineEnd(0) + .06, hd1: lineEnd(0) + .91,                  // PLENO 1: el 89 viaja a titular
    q0: wt(1, 0) + .3, q1: wt(1, 6) - .05, qx0: lineEnd(1) + .22, qx1: lineEnd(1) + .62,   // «?»
    cl0: wt(2, 0) + .1, clStep: .5,                                // recortes de prensa (azul)
    clLab0: wt(2, 15) - .2, clLab1: wt(2, 17) + .3,                // «periodistas y medios»
    fam0: wt(3, 9), famLab1: wt(3, 9) + .7,                        // primera luz: «familias»
    li0: wt(4, 2) - .1, li1: wt(4, 10) + .05,                      // 45 luces más hasta «cuarenta y seis»
    db0: wt(5, 0), db1: wt(5, 0) + 1.0,                            // convergencia a la tabla
    rl0: wt(5, 2), rl1: wt(5, 7) + .1,                             // reglas de la tabla
    dbLab0: wt(5, 7) - .1, dbLab1: wt(5, 10) + .2,                 // «base de datos pública»
    url0: wt(5, 10), url1: wt(5, 10) + .7,
    tx0: lineEnd(5) + .14, tx1: lineEnd(5) + .64,                  // PLENO 2: la tabla sale…
    bl0: lineEnd(5) + .19, bl1: lineEnd(5) + .99,                  // …las reglas se vuelven renglones…
    mk0: lineEnd(5) + .34, mk1: wt(6, 4) + .25,                    // …y caen las 89 marcas hasta «marcas»
    push0: wt(6, 6) - .25, push1: wt(6, 8) + .35,                  // empuje a una marca: «un joven»
    ring0: wt(6, 8) + .05, ring1: wt(6, 8) + .5,
    back0: wt(6, 14) - .1, back1: wt(6, 14) + .75,                 // vuelta a la vista entera: «documentar»
    nt0: wt(7, 2) - .05, nt1: wt(7, 8) + .5,                       // nota fijada «AL 28·09·2026»
    wv0: wt(7, 12), wv1: wt(7, 14) + .2,                           // ola de luz: «ochenta y nueve»
    rg0: wt(7, 15) - .1, rg1: wt(7, 15) + .4,                      // anillo en la marca 89: «casos»
    sil0: lineEnd(7) + .1, sil1: wt(8, 3),                         // silencio antes de «al menos»
    red0: wt(8, 3) - .02, red1: wt(8, 4) + .45,                    // subrayado rojo
    slot0: lineStart(9) + .2, slot1: lineStart(9) + .7,            // la celda vacía
    dip: wt(9, 6),                                                 // «nombres»: la punta baja hacia la celda
    end0: lineEnd(9) + .25,
  };
}

// ---------- geometría ----------
const HZ_Y = 1180, HZ_X0 = 90, HZ_X1 = 990;
const markPos = i => [135 + (i % 10) * 90, 560 + Math.floor(i / 10) * 96];   // base de la marca i (10 por renglón)
const tableRuleY = r => 545 + r * 70, gridRuleY = r => 560 + r * 96 + 4;
const CLIPS = [[215, 640, -.07], [345, 760, .05], [205, 875, .03], [350, 990, -.05], [235, 1090, .06]];
const lightPos = i => [628 + (i % 6) * 64, 600 + Math.floor(i / 6) * 64];
const lightRow = i => [640 + (i % 6) * 56, tableRuleY(Math.floor(i / 6)) + 35];
const lightOn = i => i === 0 ? T.fam0 : lerp(T.li0, T.li1, Math.pow((i - 1) / 44, .92));
const markOn = i => lerp(T.mk0, T.mk1 - .15, i / 88);

// ---------- la escena: una sola hoja, función del tiempo ----------
function scene(t, dn){
  // cámara: empuje hacia la primera marca («un joven») y vuelta («documentar»)
  const kz = E.travel(seg(t, T.push0, T.push1)) * (1 - E.travel(seg(t, T.back0, T.back1)));
  const m0 = markPos(0);
  camara(kz, [m0[0], m0[1] - 32], 2.6, [540, 860]);

  // ── titular: «AL MENOS» y «89» (lead: 89; follow: AL MENOS) ──
  const almI = txtImg('AL MENOS', JOSTB, 132, CREAM, { hatch: true }), nI = txtImg('89', JOSTB, 600, CREAM, { hatch: true });
  const hA = K(t, T.hd0 + .2, T.hd1 + .2, E.travel), hN = K(t, T.hd0, T.hd1, E.travel);
  const sA = lerp(1, .5, hA), sN = lerp(1, .3, hN);
  const almBig = [540 - almI.width / 2, 300], nBig = [540 - nI.width / 2, 400];
  const almHd = [70, 168], nHd = [70 + almI.width * .5 + 4, 168 + (almI.height * .5 - nI.height * .3) * .62];
  const popA = t >= T.red0 ? 1 + .1 * Math.sin(Math.PI * E.pop(seg(t, T.red0, T.red0 + .45))) : 1;
  wText(almI, lerp(almBig[0], almHd[0], hA), lerp(almBig[1], almHd[1], hA), sA * popA, K(t, T.alm0, T.alm1, E.in), dn, { tipR: 46 });
  wText(nI, lerp(nBig[0], nHd[0], hN), lerp(nBig[1], nHd[1], hN), sN, K(t, T.n0, T.n1, E.in), dn, { tipR: 70 });
  if (t > T.wv1 - .3 && t < T.wv1 + 1){ const p = S(nHd[0] + nI.width * .15, nHd[1] + nI.height * .17); glow(p[0], p[1], 170 * CZ, 'rgba(255,240,200,1)', .5 * Math.exp(-(t - T.wv1 + .3) * 3)); }
  // «al menos» en rojo: la cuenta sigue abierta
  if (t >= T.red0){ const y = almHd[1] + almI.height * .5 * .92; subrayado(almHd[0] + 6, almHd[0] + almI.width * .5 - 10, y, K(t, T.red0, T.red1, E.in), dn, RED); }
  // nota fijada al dato: corte de la base
  wText(txtImg('AL 28·09·2026', MONO, 40, CREAM), 70, 330, 1, K(t, T.nt0, T.nt1, E.in), dn, { tipR: 26 });

  // ── horizonte 2016 → 2026 que después es la primera regla de la tabla y el primer renglón ──
  const up = K(t, T.db0, T.db1 - .1, E.travel), toGrid = K(t, T.bl0, T.bl1, E.travel);
  const hzY = lerp(lerp(HZ_Y, tableRuleY(0), up), gridRuleY(0), toGrid);
  const ruleA = lerp(1, .38, K(t, T.bl1, T.bl1 + .6));
  wLine([HZ_X0, hzY], [HZ_X1, hzY], K(t, T.hz0, T.hz1, E.in), dn, 11, { w: 4.2 - 2.4 * toGrid, a: ruleA });
  const yrA = 1 - K(t, T.db0, T.db0 + .35, E.exit);
  if (yrA > 0){
    const y16 = txtImg('2016', MONO, 40, CREAM), y26 = txtImg('2026', MONO, 40, CREAM), ph = seg(t, T.hz0, T.hz1);
    wText(y16, HZ_X0 - 10, HZ_Y + 22, 1, K(t, T.hz0 + .1, T.hz0 + .5, E.in), dn, { tip: false, a: yrA });
    wText(y26, HZ_X1 - y26.width + 12, HZ_Y + 22, 1, ph >= .98 ? K(t, T.hz1 - .05, T.hz1 + .35, E.in) : 0, dn, { tip: false, a: yrA });
    [HZ_X0, HZ_X1].forEach((x, k) => { if (ph > k * .98) wLine([x, HZ_Y - 18], [x, HZ_Y + 14], 1, dn, 30 + k, { w: 3, a: yrA, tip: false, tail: false, wave: 0 }); });
  }

  // ── «?»: se corta, la punta queda flotando, y se cierra sobre su punto ──
  if (t >= T.q0 && t < T.qx1){
    const sc = 1.25 * (1 - K(t, T.qx0, T.qx1, E.exit));
    const dot = pregunta(540, 700, Math.max(.02, sc), seg(t, T.q0, T.q1), dn);
    if (t > T.q1 && t < T.qx0){ const bob = Math.sin((t - T.q1) * 6) * 8; tipSpark(dot[0] + 40, dot[1] - 60 + bob, dn, 22); }
  }

  // ── fuente 1: periodistas y medios (azul) ──
  const tExit = K(t, T.tx0, T.tx1, E.exit), conv = i => K(t, T.db0 + i * .07, T.db0 + i * .07 + .8, E.travel);
  CLIPS.forEach((c, i) => {
    const t0 = T.cl0 + i * T.clStep; if (t < t0) return;
    const e = K(t, t0, t0 + .75, E.settle), k = conv(i);
    const x = lerp(lerp(-260, c[0], e), 330, k), y = lerp(c[1], tableRuleY(i) + 35, k);
    const w = lerp(240, 400, k), h = lerp(140, 44, k), rot = lerp(c[2] * (1 + (1 - e) * 2), 0, k);
    recorte(x, y, w * (1 - tExit), h * (1 - tExit), rot, 1 - tExit, i + 3, dn, BLUE);
  });
  for (let r = 5; r < 8; r++){                                     // la tabla sigue más allá de lo publicado
    const p = K(t, T.db1 - .2 + (r - 5) * .12, T.db1 + .25 + (r - 5) * .12, E.in); if (p <= 0) continue;
    recorte(330, tableRuleY(r) + 35, 400 * p * (1 - tExit) + .01, 44 * (1 - tExit), 0, (1 - tExit) * p, r + 3, dn, BLUE);
  }
  // ── fuente 2: las familias (amarillo): 46 luces, una por una ──
  for (let i = 0; i < 46; i++){
    const on = lightOn(i); if (t < on) continue;
    const k = K(t, T.db0 + .15 + Math.abs(i - 23) * .012, T.db0 + .95 + Math.abs(i - 23) * .012, E.travel);
    const a = lightPos(i), b = lightRow(i);
    luz(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(9, 7, k) * (1 - tExit), t - on, 1 - tExit);
  }
  // rótulos de las dos fuentes y contador de familias
  const labOut = 1 - K(t, T.db0, T.db0 + .3, E.exit);
  wText(txtImg('PERIODISTAS Y MEDIOS', MONO, 30, CREAM), 70, 470, 1, K(t, T.clLab0, T.clLab1, E.in), dn, { tipR: 22, a: labOut });
  if (t >= T.fam0){
    const n = Math.min(46, 1 + [...Array(45).keys()].filter(i => t >= lightOn(i + 1)).length);
    const famI = txtImg('FAMILIAS', MONO, 30, YEL), numI = txtImg(String(n).padStart(2, '0'), MONO, 30, CREAM);
    wText(numI, 610, 470, 1, 1, dn, { a: labOut, tip: false });
    wText(famI, 610 + numI.width - 8, 470, 1, K(t, T.fam0, T.famLab1, E.in), dn, { tipR: 22, a: labOut });
  }
  // ── la tabla: reglas, divisor y rótulo (base de datos pública) ──
  for (let r = 1; r < 9; r++){
    const p = K(t, T.rl0 + (r - 1) * .1, T.rl0 + (r - 1) * .1 + .55, E.in); if (p <= 0) continue;
    const y = lerp(tableRuleY(r), gridRuleY(r), toGrid);
    wLine([100, y], [980, y], p, dn, 40 + r, { w: 2.4 - .9 * toGrid, a: ruleA, tipR: 22 });
  }
  const dv = K(t, T.rl1 - .2, T.rl1 + .25, E.in);
  if (dv > 0 && tExit < 1) wLine([560, tableRuleY(0)], [560, tableRuleY(8)], dv, dn, 60, { w: 2, a: 1 - tExit, wave: 0, tipR: 22 });
  wText(txtImg('BASE DE DATOS PÚBLICA', MONO, 30, CREAM), 70, 470, 1, K(t, T.dbLab0, T.dbLab1, E.in), dn, { tipR: 22, a: 1 - tExit });
  wText(txtImg('smo-fallecidos.eltoque.com', MONO, 28, '#e6d8b8'), 100, 1122, 1, K(t, T.url0, T.url1, E.in), dn, { tipR: 20, a: 1 - tExit });

  // ── 89 marcas: cada una, un joven (orden de lectura); la ola las enciende una por una ──
  for (let i = 0; i < 89; i++){
    const t0 = markOn(i); if (t < t0) continue;
    const [x, yb] = markPos(i), wv = lerp(T.wv0, T.wv1 - .2, i / 88);
    marca(i, x, yb, K(t, t0, t0 + .15, E.in), dn, { brillo: t >= wv && t < wv + 1.2 ? Math.exp(-(t - wv) * 3.2) : 0 });
  }
  // anillo sin cerrar en la marca 1 («un joven») y en la 89 («casos»)
  anillo(markPos(0)[0], markPos(0)[1] - 32, 34, 50, K(t, T.ring0, T.ring1, E.in), dn, 501);
  anillo(markPos(88)[0], markPos(88)[1] - 32, 34, 50, K(t, T.rg0, T.rg1, E.in), dn, 502);

  // ── la celda vacía: la marca que falta ──
  if (t >= T.slot0){ const [x, yb] = markPos(89); celdaVacia(x, yb, K(t, T.slot0, T.slot1, E.in), t, dn, Math.exp(-Math.pow((t - T.dip - .35) / .25, 2)) * 34); }

  // ── cierre ──
  firma('smo-fallecidos.eltoque.com', T.end0, t, dn);
}

// ---------- eventos de sonido (sonido.mjs los convierte en efectos) ----------
function buildEV(){
  const ev = [], cut = (t, dur, v = .8, pan0 = 0, pan1 = 0) => ev.push({ t, type: 'cut', dur, v, pan0, pan1 });
  cut(T.alm0, T.alm1 - T.alm0, .7, -.3, .3); cut(T.n0, T.n1 - T.n0, 1, -.4, .4);
  cut(T.hz0, T.hz1 - T.hz0, .9, -1, 1);
  ev.push({ t: T.hd0, type: 'whoosh', dur: T.hd1 - T.hd0 + .2, v: .6 });
  cut(T.q0, T.q1 - T.q0, .8, 0, .2);
  ev.push({ t: T.q1 + .05, type: 'tick', v: .7 });
  CLIPS.forEach((_, i) => ev.push({ t: T.cl0 + i * T.clStep + .45, type: 'paper', v: .7, pan: -.5 }));
  cut(T.clLab0, T.clLab1 - T.clLab0, .45, -.6, -.2);
  for (let i = 0; i < 46; i++) ev.push({ t: lightOn(i), type: 'light', i, v: i === 0 ? 1 : .55, pan: .45 });
  ev.push({ t: T.db0, type: 'whoosh', dur: 1.0, v: .55 });
  for (let r = 1; r < 9; r++) cut(T.rl0 + (r - 1) * .1, .5, .35, -.8, .8);
  cut(T.dbLab0, T.dbLab1 - T.dbLab0, .45, -.6, 0);
  ev.push({ t: T.tx0, type: 'whoosh', dur: .5, v: .4 });
  ev.push({ t: T.mk0, type: 'chord' });                            // la cama cambia de acorde cuando aparecen las marcas
  for (let i = 0; i < 89; i++) ev.push({ t: markOn(i), type: 'tick', i, v: .45, pan: lerp(-.6, .6, (i % 10) / 9) });
  ev.push({ t: T.push0, type: 'whoosh', dur: T.push1 - T.push0, v: .5 });
  cut(T.ring0, T.ring1 - T.ring0, .5, -.4, -.2);
  ev.push({ t: T.back0, type: 'whoosh', dur: T.back1 - T.back0, v: .45 });
  cut(T.nt0, T.nt1 - T.nt0, .5, -.6, .2);
  for (let i = 0; i < 89; i += 4) ev.push({ t: lerp(T.wv0, T.wv1 - .2, i / 88), type: 'bloom', i, v: .5 });
  cut(T.rg0, T.rg1 - T.rg0, .5, .4, .5);
  ev.push({ t: T.sil0, type: 'silence', dur: T.sil1 - T.sil0 });  // la cama calla antes de «al menos» y vuelve en otro acorde
  ev.push({ t: T.sil1, type: 'chord' });
  cut(T.red0, T.red1 - T.red0, 1, -.5, .1);
  cut(T.slot0, T.slot1 - T.slot0, .5, .6, .6);
  ev.push({ t: T.slot1, type: 'hover', dur: T.DUR - T.slot1 });
  cut(T.end0, .6, .5, -.6, 0); cut(T.end0 + .45, .5, .6, -.6, -.2);
  return ev;
}
