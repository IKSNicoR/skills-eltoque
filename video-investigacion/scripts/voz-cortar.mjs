// Corta el off entero de ElevenLabs en las líneas de guion.json, con los tiempos por palabra que devuelve ElevenLabs.
//   node voz-cortar.mjs <proyecto> <off.mp3> <off.words.json> [velocidad]
//     velocidad: 1 = natural · 1.05–1.08 = un poco más rápido sin cambiar el tono (atempo). Más de 1.1 se nota apurado.
//     off.words.json: [[texto, inicio, fin], ...] en el orden leído (sale de creative_get_flow_run_status → media[0].words).
// Escribe <proyecto>/voz/lineas/lNN.mp3 + lNN.json ([{ w, t0, d }], tiempos relativos al archivo de la línea).
// Siguiente: node timeline.mjs <proyecto>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

let [PROJ, SRC, WJ, TEMPO] = process.argv.slice(2); TEMPO = +(TEMPO || 1);
if (!PROJ || !SRC || !WJ) { console.error('Uso: node voz-cortar.mjs <proyecto> <off.mp3> <off.words.json> [velocidad]'); process.exit(1); }
PROJ = path.resolve(PROJ);
const guion = JSON.parse(fs.readFileSync(path.join(PROJ, 'guion.json'), 'utf8'));
const W = JSON.parse(fs.readFileSync(WJ, 'utf8')).map(x => Array.isArray(x) ? x : [x.text, x.start, x.end])
  .filter(([w]) => w && w.trim()).map(([w, a, b]) => ({ w, a: a / TEMPO, b: b / TEMPO }));
const counts = guion.map(L => L.tts.split(/\s+/).filter(Boolean).length);
const total = counts.reduce((x, y) => x + y, 0);
if (total !== W.length) {
  console.error(`El guion tiene ${total} palabras y el audio ${W.length}. ElevenLabs separó distinto alguna palabra.`);
  console.error('Revisá guion.json (números y siglas en letras) o usá voz-cortar-web.mjs, que corta por silencios.');
  process.exit(1);
}
const outDir = path.join(PROJ, 'voz', 'lineas');
fs.mkdirSync(outDir, { recursive: true });
let src = path.resolve(SRC);
if (TEMPO !== 1) {   // acelera el off entero (mantiene el tono) y los tiempos ya quedaron escalados
  const tmp = path.join(outDir, '_tempo.wav');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-af', 'atempo=' + TEMPO, tmp]);
  src = tmp;
}
// el fin de la última palabra de cada frase suele incluir la pausa: se ajusta al silencio real
const err = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', src, '-af', 'silencedetect=noise=-42dB:d=0.12', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const silStarts = [...err.matchAll(/silence_start: ([\d.]+)/g)].map(m => +m[1]);

let k = 0;
guion.forEach((L, i) => {
  const ws = W.slice(k, k + counts[i]); k += counts[i];
  const last = ws.at(-1), s = silStarts.find(t => t > last.a && t < last.b + .1);
  if (s) last.b = Math.max(last.a + .12, s);
  const a = Math.max(0, ws[0].a - .05), b = last.b + .15;
  const id = 'l' + String(i + 1).padStart(2, '0');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', a.toFixed(3), '-t', (b - a).toFixed(3), '-i', src, '-c:a', 'libmp3lame', '-q:a', '2', path.join(outDir, id + '.mp3')]);
  fs.writeFileSync(path.join(outDir, id + '.json'), JSON.stringify(ws.map(x => ({ w: x.w, t0: +(x.a - a).toFixed(3), d: +(x.b - x.a).toFixed(3) })), null, 1));
  console.log(`${id}  ${ws[0].a.toFixed(2)}–${last.b.toFixed(2)} s  «${ws[0].w} … ${last.w}»`);
});
if (TEMPO !== 1) fs.rmSync(path.join(outDir, '_tempo.wav'), { force: true });
console.log(`Listo. Siguiente: node timeline.mjs "${PROJ}"`);
