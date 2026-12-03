// Sonido del video, sintetizado por código: sin muestras, sin descargas, sin derechos de terceros.
//   node sonido.mjs <proyecto> [dB en plenos] [dB bajo el off]      (por defecto -8 y -20)
// Efectos (events.json, los arma buildEV() de film.js):
//   cut     raspado de aguja (algo se corta/dibuja)        { t, dur, v, pan0, pan1 }
//   tick    tic seco (una marca, una unidad)              { t, v, pan }
//   paper   papel (recorte, documento)                     { t, v, pan }
//   light   nota de lámina (una luz, una persona)          { t, i, v, pan }   i = 0 → nota larga; i > 0 → melodía pentatónica
//   bloom   lámina suave (ola de luz)                      { t, i, v }
//   whoosh  soplido (algo viaja, la cámara se mueve)       { t, dur, v }
//   hover   tono «dibujado» que tiembla a 24 pasos/s       { t, dur }
// Cama (dos o tres notas graves sostenidas, como vibráfono frotado):
//   chord   pasa al acorde siguiente                       { t }
//   silence la cama calla (el silencio es el acento más fuerte)  { t, dur }
// Reglas de mezcla: con off encima, los efectos van muy abajo; en los plenos suben. Si un efecto se repite
// más de 2 veces en 3,5 s, cambia de tono. Lee events.json, timeline.json y out/voz.wav; escribe out/musica.wav.
import fs from 'node:fs'; import path from 'node:path';
const HERE = path.resolve(process.argv[2] || '.');
if (!fs.existsSync(path.join(HERE, 'events.json'))) { console.error('Uso: node sonido.mjs <proyecto>  (falta events.json: corré antes events.mjs)'); process.exit(1); }
const SR = 48000;
const evj = JSON.parse(fs.readFileSync(path.join(HERE, 'events.json'), 'utf8'));
const EV = evj.ev || evj.events || evj, DUR = evj.DUR || evj.dur || 40.93;
const N = Math.ceil((DUR + .5) * SR), L = new Float32Array(N), R = new Float32Array(N);
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const PLENO_DB = +(process.argv[3] ?? -8), VOZ_DB = +(process.argv[4] ?? -20);
const SL = new Float32Array(N), SR2 = new Float32Array(N);              // los efectos se dibujan aparte de la cama
const add = (i, v, pan = 0) => { if (i < 0 || i >= N) return; const a = (1 - pan) / 2, b = (1 + pan) / 2; SL[i] += v * Math.sqrt(a) * 1.41; SR2[i] += v * Math.sqrt(b) * 1.41; };
const midi = m => 440 * Math.pow(2, (m - 69) / 12);

function cut(t, dur, v, p0, p1){                      // raspado: ruido en banda + granos + chillido que deambula
  const n = Math.floor(dur * SR), s = Math.floor(t * SR); let hp = 0, lp = 0, prev = 0, ph = 0, f = 3200 + rnd() * 1500;
  for (let k = 0; k < n; k++){
    const x = rnd() * 2 - 1; hp = .92 * (hp + x - prev); prev = x; lp += .35 * (hp - lp);
    const env = Math.min(1, k / 400) * Math.min(1, (n - k) / 1800);
    const grit = rnd() < .02 ? 3 : 1;
    f += (rnd() - .5) * 40; f = Math.min(5200, Math.max(2600, f)); ph += 2 * Math.PI * f / SR;
    const u = k / n;
    add(s + k, (lp * .55 * grit + Math.sin(ph) * .045) * env * v * .5, p0 + (p1 - p0) * u);
  }
}
function tick(t, v, pan = 0){
  const s = Math.floor(t * SR), f = 2000 + rnd() * 600;
  for (let k = 0; k < 900; k++){ const e = Math.exp(-k / 120); add(s + k, ((rnd() * 2 - 1) * (k < 140 ? .8 : 0) + Math.sin(2 * Math.PI * f * k / SR) * .6) * e * v * .5, pan); }
}
function paper(t, v, pan = 0){
  const s = Math.floor(t * SR); let lp = 0;
  for (let k = 0; k < 5000; k++){ lp += .08 * ((rnd() * 2 - 1) - lp); add(s + k, lp * 2.2 * Math.exp(-k / 1100) * v, pan); }
}
function bell(t, f, v, dec = .8, pan = 0){            // lámina (glockenspiel/vibráfono): parciales inarmónicos
  const s = Math.floor(t * SR), n = Math.floor(dec * 4 * SR);
  for (let k = 0; k < n; k++){
    const tt = k / SR, att = Math.min(1, k / 60);
    const y = Math.sin(2 * Math.PI * f * tt) * Math.exp(-tt / dec) + .35 * Math.sin(2 * Math.PI * f * 2.76 * tt) * Math.exp(-tt / (dec * .35)) + .12 * Math.sin(2 * Math.PI * f * 5.4 * tt) * Math.exp(-tt / (dec * .15));
    add(s + k, y * att * v * .22, pan);
  }
}
function whoosh(t, dur, v){
  const s = Math.floor(t * SR), n = Math.floor(dur * SR); let lp = 0;
  for (let k = 0; k < n; k++){ const u = k / n, c = .01 + .12 * Math.sin(Math.PI * u); lp += c * ((rnd() * 2 - 1) - lp); add(s + k, lp * Math.sin(Math.PI * u) * v * .9, (u - .5) * .6); }
}
function hover(t, dur){                                // tono dibujado: seno leído a 24 dibujos/s
  const s = Math.floor(t * SR), n = Math.floor(dur * SR); let amp = .5;
  for (let k = 0; k < n; k++){
    if (k % (SR / 24 | 0) === 0) amp = .35 + rnd() * .65;
    const tt = k / SR, fade = Math.min(1, k / SR / .4) * Math.min(1, (n - k) / (SR * .6));
    add(s + k, Math.sin(2 * Math.PI * 659.3 * tt) * amp * fade * .05, .5);
  }
}
// versiones con variación (rep = cuántas veces sonó lo mismo en los últimos 3,5 s)
function cutV(t, dur, v, p0, p1, rep){
  if (rep < 2) return cut(t, dur, v, p0, p1);
  const s = Math.floor(t * SR), n = Math.floor(dur * SR), k5 = rep % 5;
  const lpc = [.35, .22, .5, .28, .42][k5], hpc = [.92, .86, .95, .88, .9][k5];
  let hp = 0, lp = 0, prev = 0, ph = 0, f = Math.min(6800, 3000 * st(rep));
  for (let k = 0; k < n; k++){
    const x = rnd() * 2 - 1; hp = hpc * (hp + x - prev); prev = x; lp += lpc * (hp - lp);
    const env = Math.min(1, k / 400) * Math.min(1, (n - k) / 1800), grit = rnd() < .02 ? 3 : 1;
    f += (rnd() - .5) * 40; ph += 2 * Math.PI * f / SR;
    add(s + k, (lp * .55 * grit + Math.sin(ph) * .04) * env * v * .5, p0 + (p1 - p0) * k / n);
  }
}
function tickV(t, v, pan, rep){
  const s = Math.floor(t * SR), f = (1900 + rnd() * 200) * st(rep), dec = [120, 90, 160, 105][rep % 4], nz = [.8, .5, .9, .35][rep % 4];
  for (let k = 0; k < 900; k++){ const e = Math.exp(-k / dec); add(s + k, ((rnd() * 2 - 1) * (k < 140 ? nz : 0) + Math.sin(2 * Math.PI * f * k / SR) * .6) * e * v * .5, pan); }
}
function paperV(t, v, pan, rep){
  const s = Math.floor(t * SR), c = .08 * [1, 1.6, .7, 2.1][rep % 4]; let lp = 0;
  for (let k = 0; k < 5000; k++){ lp += c * ((rnd() * 2 - 1) - lp); add(s + k, lp * 2.2 / Math.sqrt(c / .08) * Math.exp(-k / 1100) * v, pan); }
}
function bellV(t, f, v, dec, pan, rep){             // misma melodía, pero el timbre de la lámina rota
  if (rep < 2) return bell(t, f, v, dec, pan);
  const s = Math.floor(t * SR), n = Math.floor(dec * 4 * SR), r2 = [2.76, 3.0, 4.07, 2.0][rep % 4], r3 = [5.4, 6.2, 8.9, 4.2][rep % 4];
  for (let k = 0; k < n; k++){
    const tt = k / SR, att = Math.min(1, k / 60);
    const y = Math.sin(2 * Math.PI * f * tt) * Math.exp(-tt / dec) + .35 * Math.sin(2 * Math.PI * f * r2 * tt) * Math.exp(-tt / (dec * .35)) + .12 * Math.sin(2 * Math.PI * f * r3 * tt) * Math.exp(-tt / (dec * .15));
    add(s + k, y * att * v * .22, pan);
  }
}
const PENTA = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];   // la menor pentatónica, lámina aguda
// Variación por repetición: si el mismo sonido ya sonó 2 o más veces en los últimos 3,5 s,
// cambia de altura y de timbre siguiendo un contorno (sube y baja), para que no suene a ametralladora.
const WIN = 3.5, CONTOUR = [0, 3, 5, 7, 10, 7, 5, 12, 10, 3];      // semitonos
const recent = {};
const repOf = e => { const a = (recent[e.type] ||= []); while (a.length && a[0] < e.t - WIN) a.shift(); const r = a.length; a.push(e.t); return r; };
const st = r => Math.pow(2, (r < 2 ? 0 : CONTOUR[(r - 2) % CONTOUR.length]) / 12);
EV.sort((a, b) => a.t - b.t);
for (const e of EV){
  const rep = repOf(e);
  switch (e.type){
    case 'cut': cutV(e.t, e.dur, (e.v ?? .8) * (rep < 2 ? 1 : .8), e.pan0 ?? 0, e.pan1 ?? 0, rep); break;
    case 'tick': tickV(e.t, (e.v ?? .5) * (rep < 2 ? 1 : .75), e.pan ?? 0, rep); break;
    case 'paper': paperV(e.t, e.v ?? .7, e.pan ?? 0, rep); break;
    case 'light': bellV(e.t, midi(e.i === 0 ? 69 : PENTA[(e.i * 5) % PENTA.length] + 12), e.i === 0 ? .9 : .35, e.i === 0 ? 1.4 : .45, e.pan ?? 0, rep); break;
    case 'bloom': bell(e.t, midi([64, 69, 72, 76][(e.i / 4 | 0) % 4] + 12), .3, 1.0, ((e.i % 10) / 9 - .5)); break;
    case 'whoosh': whoosh(e.t, e.dur, e.v ?? .5); break;
    case 'hover': hover(e.t, e.dur); break;
  }
}
// cama: dos voces graves sostenidas (vibráfono frotado), cambia de acorde con las marcas; silencio antes de «al menos»
const SILS = EV.filter(e => e.type === 'silence');
const CHG = EV.filter(e => e.type === 'chord').map(e => e.t).sort((a, b) => a - b);
const CHORDS = [[45, 52, 57], [41, 48, 57], [45, 52, 60], [43, 50, 55], [40, 47, 55]];   // la menor, fa, la (sube), sol, mi
const chord = t => CHORDS[CHG.filter(c => c <= t).length % CHORDS.length];
const silGain = t => { let g = 1; for (const s of SILS){ const a = s.t, b = s.t + s.dur; if (t >= a && t < b) return 0; if (t < a) g = Math.min(g, Math.min(1, (a - t) / .25)); else g = Math.min(g, Math.min(1, (t - b) / .8)); } return g; };
for (let k = 0; k < N; k++){
  const t = k / SR, sg = silGain(t); if (sg <= 0) continue;
  const fin = Math.min(1, t / 1.5) * Math.min(1, (DUR - t) / 2.5) * sg;
  let y = 0; for (const [j, m] of chord(t).entries()){ const f = midi(m); y += (Math.sin(2 * Math.PI * f * t) + .25 * Math.sin(4 * Math.PI * f * t)) * (.6 + .4 * Math.sin(t * (.7 + j * .23) + j)); }
  const v = y * .018 * Math.max(0, fin); L[k] += v; R[k] += v;
}
// agachar bajo la voz (≈ −9 dB cuando habla), con la envolvente de out/voz.wav
const vb = fs.readFileSync(path.join(HERE, 'out', 'voz.wav'));
let off = 12; while (vb.toString('ascii', off, off + 4) !== 'data') off += 8 + vb.readUInt32LE(off + 4);
const vd = off + 8, vn = Math.min(N, (vb.length - vd) >> 1);
let env = 0;
for (let k = 0; k < N; k++){
  const x = k < vn ? Math.abs(vb.readInt16LE(vd + k * 2)) / 32768 : 0;
  env = x > env ? env + (x - env) * .002 : env * .99995;
  const g = 1 - .65 * Math.min(1, env * 8);
  L[k] *= g; R[k] *= g;
}
// efectos: nivel de pleno o nivel bajo voz, según si el off está sonando (de timeline.json: margen antes y después de cada línea)
const TL = JSON.parse(fs.readFileSync(path.join(HERE, 'timeline.json'), 'utf8'));
const talk = new Uint8Array(N);
for (const Ln of TL.lines) for (let k = Math.max(0, Math.floor((Ln.start - .15) * SR)); k < Math.min(N, Math.ceil((Ln.end + .12) * SR)); k++) talk[k] = 1;
const gP = Math.pow(10, PLENO_DB / 20), gV = Math.pow(10, VOZ_DB / 20), RAMP = 1 / (.08 * SR);   // cambio suave en 80 ms
let gs = talk[0] ? gV : gP;
for (let k = 0; k < N; k++){
  const target = talk[k] ? gV : gP; gs += Math.sign(target - gs) * Math.min(Math.abs(target - gs), (gP - gV) * RAMP);
  L[k] += SL[k] * gs; R[k] += SR2[k] * gs;
}
// WAV estéreo 24 bits
const out = Buffer.alloc(44 + N * 6);
out.write('RIFF', 0); out.writeUInt32LE(36 + N * 6, 4); out.write('WAVE', 8); out.write('fmt ', 12); out.writeUInt32LE(16, 16);
out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 6, 28); out.writeUInt16LE(6, 32); out.writeUInt16LE(24, 34);
out.write('data', 36); out.writeUInt32LE(N * 6, 40);
let peak = 0; for (let k = 0; k < N; k++) peak = Math.max(peak, Math.abs(L[k]), Math.abs(R[k]));
const norm = peak > .9 ? .9 / peak : 1;
for (let k = 0; k < N; k++) for (const [c, A] of [[0, L], [1, R]]){ const v = Math.max(-1, Math.min(1, A[k] * norm)); out.writeIntLE(Math.round(v * 8388607), 44 + k * 6 + c * 3, 3); }
fs.writeFileSync(path.join(HERE, 'out', 'musica.wav'), out);
console.log('musica.wav', DUR.toFixed(2), 's · efectos', PLENO_DB, 'dB en plenos /', VOZ_DB, 'dB bajo el off · eventos', EV.length, '· pico', peak.toFixed(2));
