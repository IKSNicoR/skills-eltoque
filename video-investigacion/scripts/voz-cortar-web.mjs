// Respaldo cuando no hay tiempos por palabra (MP3 bajado de la web, o el conector no los trajo):
// corta el off en las líneas de guion.json y estima cuándo empieza cada palabra (error típico 0,07–0,2 s).
// Mismo formato que voz-cortar.mjs.
//
//   node voz-cortar-web.mjs <proyecto> <archivo.mp3> [velocidad]      velocidad: 1 = natural · 1.08 = +8 % sin cambiar el tono
//   node timeline.mjs <proyecto>
//
// El off tiene que tener una pausa entre frase y frase (voz/texto-para-elevenlabs.txt las separa con una línea en blanco).
// Cómo corta: entre todas las pausas del audio, elige las N−1 que dejan cada línea con el largo que piden sus sílabas.
// Dentro de cada línea, las pausas cortas marcan las comas; las palabras se reparten por sílabas.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const PROJ = path.resolve(process.argv[2] || "."), TEMPO = +(process.argv[4] || 1);
let SRC = process.argv[3];
if (!SRC || !fs.existsSync(SRC)) { console.error("Uso: node voz-cortar-web.mjs <proyecto> <archivo.mp3> [velocidad]"); process.exit(1); }
if (TEMPO !== 1){
  const tmp = path.join(PROJ, "voz", `off-x${TEMPO}.mp3`);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", SRC, "-af", "atempo=" + TEMPO, "-b:a", "192k", tmp]); SRC = tmp;
}
const guion = JSON.parse(fs.readFileSync(path.join(PROJ, "guion.json"), "utf8"));
const N = guion.length;
const outDir = path.join(PROJ, "voz", "lineas");
fs.mkdirSync(outDir, { recursive: true });

// --- silencios (ffmpeg silencedetect) ---
function silences(file, db, minDur, from = 0, len) {
  const a = ["-hide_banner", "-nostats"];
  if (from) a.push("-ss", String(from));
  if (len) a.push("-t", String(len));
  a.push("-i", file, "-af", `silencedetect=noise=${db}dB:d=${minDur}`, "-f", "null", "-");
  const err = spawnSync("ffmpeg", a, { encoding: "utf8" }).stderr;
  const S = []; let s0 = null;
  for (const l of err.split("\n")) {
    let m = l.match(/silence_start: ([\d.]+)/); if (m) s0 = +m[1];
    m = l.match(/silence_end: ([\d.]+)/); if (m && s0 !== null) { S.push({ a: s0 + from, b: +m[1] + from }); s0 = null; }
  }
  if (s0 !== null) S.push({ a: s0 + from, b: Infinity });
  return S;
}
const dur = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", SRC], { encoding: "utf8" }).trim();

// Busca un umbral que dé bastantes pausas candidatas (el doble de las que hacen falta, si se puede).
let S = [], db = -40;
for (const [d, m] of [[-40, .3], [-38, .22], [-38, .18], [-35, .16], [-32, .14], [-30, .12]]) {
  S = silences(SRC, d, m); db = d;
  if (S.filter(s => s.a > .05 && s.b < dur - .05).length >= 2 * (N - 1)) break;
}
const lead = S.find(s => s.a <= .05), tail = S.find(s => s.b >= dur - .05);
const inner = S.filter(s => s !== lead && s !== tail);
if (inner.length < N - 1) { console.error(`Encontré ${inner.length} pausas y necesito ${N - 1}. ¿El MP3 tiene todas las frases con una pausa entre cada una?`); process.exit(1); }

// Elige las N−1 pausas que separan las líneas: no las más largas, sino las que dejan cada línea con un largo
// parecido al esperado por sus sílabas (las líneas con punto o dos puntos adentro también tienen pausas largas).
const sylW = w => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length) + .25;
const sylL = guion.map(L => L.tts.split(/\s+/).filter(Boolean).reduce((x, w) => x + sylW(w), 0));
const sp0 = lead ? lead.b : 0, sp1 = tail ? tail.a : dur;
const rate = (sp1 - sp0 - inner.reduce((x, s) => x + (s.b - s.a), 0) * .5) / sylL.reduce((x, y) => x + y, 0);
const segCost = (len, k) => { const ex = sylL[k] * rate; return Math.pow((len - ex) / ex, 2); };
const M = inner.length, INF = 1e18;
const f = Array.from({ length: N - 1 }, () => new Array(M).fill(INF)), from = Array.from({ length: N - 1 }, () => new Array(M).fill(-1));
const bonus = s => -.4 * Math.min(s.b - s.a, .6);
for (let j = 0; j < M; j++) f[0][j] = segCost(inner[j].a - sp0, 0) + bonus(inner[j]);
for (let k = 1; k < N - 1; k++) for (let j = k; j < M; j++) for (let p = k - 1; p < j; p++) {
  if (f[k - 1][p] >= INF) continue;
  const c = f[k - 1][p] + segCost(inner[j].a - inner[p].b, k) + bonus(inner[j]);
  if (c < f[k][j]) { f[k][j] = c; from[k][j] = p; }
}
let best = -1, bc = INF;
for (let j = N - 2; j < M; j++) { const c = f[N - 2][j] + segCost(sp1 - inner[j].b, N - 1); if (c < bc) { bc = c; best = j; } }
const cuts = []; for (let k = N - 2, j = best; k >= 0; k--) { cuts.unshift(inner[j]); j = from[k][j]; }

// --- sílabas aproximadas (grupos de vocales) ---
const syl = w => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length) + .25;
const breakAfter = w => /[,;:.?!»]$/.test(w);

const PAD0 = .05, PAD1 = .15;
for (let i = 0; i < N; i++) {
  const id = "l" + String(i + 1).padStart(2, "0");
  const s = i === 0 ? (lead ? lead.b : 0) : cuts[i - 1].b;
  const e = i === N - 1 ? (tail ? tail.a : dur) : cuts[i].a;
  const a = Math.max(0, s - PAD0), len = Math.min(dur, e + PAD1) - a;
  execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", a.toFixed(3), "-t", len.toFixed(3), "-i", SRC, "-c:a", "libmp3lame", "-q:a", "2", path.join(outDir, id + ".mp3")]);

  // palabras (del texto que se leyó en voz alta) agrupadas en frases por la puntuación
  const words = guion[i].tts.split(/\s+/).filter(Boolean);
  const phrases = [[]];
  words.forEach((w, k) => { phrases.at(-1).push(w); if (breakAfter(w) && k < words.length - 1) phrases.push([]); });
  // pausas cortas dentro de la línea → límites de frase
  const t0 = s - a, t1 = e - a;
  let pauses = silences(path.join(outDir, id + ".mp3"), db, .09).filter(p => p.a > t0 + .1 && p.b < t1 - .1);
  pauses = pauses.sort((x, y) => (y.b - y.a) - (x.b - x.a)).slice(0, phrases.length - 1).sort((x, y) => x.a - y.a);
  // tramos con voz: uno por frase si las pausas alcanzan; si no, la línea entera
  let spans;
  if (pauses.length === phrases.length - 1) {
    spans = phrases.map((_, k) => [k ? pauses[k - 1].b : t0, k < pauses.length ? pauses[k].a : t1]);
  } else { phrases.splice(0, phrases.length, words); spans = [[t0, t1]]; }
  const out = [];
  phrases.forEach((ph, k) => {
    const [p0, p1] = spans[k], tot = ph.reduce((x, w) => x + syl(w), 0);
    let t = p0;
    for (const w of ph) { const d = (p1 - p0) * syl(w) / tot; out.push({ w, t0: +t.toFixed(3), d: +d.toFixed(3) }); t += d; }
  });
  fs.writeFileSync(path.join(outDir, id + ".json"), JSON.stringify(out, null, 1));
  console.log(`${id}  ${s.toFixed(2)}–${e.toFixed(2)} s  (${(e - s).toFixed(2)} s, ${words.length} palabras, ${phrases.length} frases)`);
}
console.log(`Listo en voz/lineas. Siguiente: node timeline.mjs "${PROJ}"`);
