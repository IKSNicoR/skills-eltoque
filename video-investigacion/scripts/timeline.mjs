// Ubica cada línea del off en el tiempo y arma <proyecto>/timeline.json + <proyecto>/out/voz.wav.
//   node timeline.mjs <proyecto> [escala de pausas]      (1 = normal; 0.8 = pausas un 20 % más cortas)
// Lee <proyecto>/guion.json: [{ "tts": "...", "sub": "...", "pausa": 1.6 }, ...]
//   tts   = lo que lee la voz (números y siglas en letras)
//   sub   = cómo se escribe en pantalla y en el .srt (cifras, «elTOQUE»)
//   pausa = (opcional) segundos de PLENO después de esta línea: el off calla y la imagen cuenta sola. No se escala.
// y <proyecto>/voz/lineas/lNN.mp3 + lNN.json (de voz-cortar.mjs o voz-cortar-web.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const PROJ = path.resolve(process.argv[2] || '.'), K = +(process.argv[3] || 1);
const dir = path.join(PROJ, 'voz', 'lineas');
const guion = JSON.parse(fs.readFileSync(path.join(PROJ, 'guion.json'), 'utf8'));
// pausa normal después de cada línea: una pregunta respira más que una frase que sigue
const baseGap = L => (/\?\s*$/.test(L.tts) ? .5 : /[.!]\s*$/.test(L.tts) ? .38 : .28);
const HEAD = .6, TAIL = 1.8, PRE = .04, POST = .12;

let t = HEAD;
const lines = [];
for (let i = 0; i < guion.length; i++) {
  const id = 'l' + String(i + 1).padStart(2, '0');
  const w = JSON.parse(fs.readFileSync(path.join(dir, id + '.json'), 'utf8'));
  const a = Math.max(0, w[0].t0 - PRE), b = w.at(-1).t0 + w.at(-1).d + POST;
  lines.push({
    id, start: +t.toFixed(3), end: +(t + b - a).toFixed(3), clipIn: a, clipLen: b - a,
    sub: guion[i].sub, pleno: guion[i].pausa || 0,
    words: w.map(x => ({ w: x.w, t0: +(t + x.t0 - a).toFixed(3), t1: +(t + x.t0 - a + x.d).toFixed(3) })),
  });
  if (i < guion.length - 1) t += b - a + (guion[i].pausa ?? baseGap(guion[i]) * K);
}
const DUR = +(lines.at(-1).end + TAIL).toFixed(2);
fs.writeFileSync(path.join(PROJ, 'timeline.json'), JSON.stringify({ DUR, lines }, null, 1));

fs.mkdirSync(path.join(PROJ, 'out'), { recursive: true });
const args = ['-y', '-v', 'error'];
lines.forEach(L => args.push('-i', path.join(dir, L.id + '.mp3')));
const f = lines.map((L, i) =>
  `[${i}:a]atrim=start=${L.clipIn.toFixed(3)}:duration=${L.clipLen.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${(L.clipLen - 0.05).toFixed(3)}:d=0.05,aresample=48000,adelay=${Math.round(L.start * 1000)}:all=1[v${i}]`
).join(';') + ';' + lines.map((_, i) => `[v${i}]`).join('') + `amix=inputs=${lines.length}:normalize=0,apad=whole_dur=${DUR}[out]`;
args.push('-filter_complex', f, '-map', '[out]', '-ac', '1', '-ar', '48000', path.join(PROJ, 'out', 'voz.wav'));
execFileSync('ffmpeg', args, { stdio: ['ignore', 'ignore', 'inherit'] });
console.log(`Duración ${DUR} s · ${lines.length} líneas · plenos: ${lines.filter(L => L.pleno).map(L => `tras ${L.id} (${L.pleno} s)`).join(', ') || 'ninguno'}`);
lines.forEach(L => console.log(`  ${L.id}  ${L.start.toFixed(2)}–${L.end.toFixed(2)}  ${L.sub.slice(0, 70)}`));
