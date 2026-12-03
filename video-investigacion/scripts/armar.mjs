// Arma el video completo de un proyecto, de punta a punta:
//   eventos de sonido → video sin y con subtítulos → sonido → mezcla → videos finales (−14 LUFS) → .srt
//   node armar.mjs <proyecto> [--solo-sonido] [--fx <dB plenos> <dB bajo el off>] [--workers 6]
//     --solo-sonido  no vuelve a renderizar la imagen (para retocar la mezcla)
// Necesita: timeline.json y out/voz.wav (timeline.mjs), js/film.js, y el motor instalado (instalar.mjs).
// Salida en <proyecto>/: <nombre>.mp4, <nombre>-con-subtitulos.mp4, <nombre>.srt
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MOTOR = path.join(HERE, '..', 'motor');
const args = process.argv.slice(2);
const opt = (k, n = 1) => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, n + 1).slice(1); };
const soloSonido = opt('--solo-sonido', 0) !== null, fx = opt('--fx', 2) || ['-8', '-20'], workers = (opt('--workers') || ['6'])[0];
const PROJ = path.resolve(args[0] || '.'), NAME = path.basename(PROJ);
const run = (cmd, a, cwd = MOTOR) => { console.log('›', path.basename(a[0] || cmd), a.slice(1).filter(x => !x.includes(path.sep)).join(' ')); execFileSync(cmd, a, { cwd, stdio: 'inherit' }); };
const out = f => path.join(PROJ, 'out', f);
for (const f of ['timeline.json', 'index.html', 'js/film.js', 'out/voz.wav']) if (!fs.existsSync(path.join(PROJ, f))) { console.error(`Falta ${f} en ${PROJ}`); process.exit(1); }
if (!fs.existsSync(path.join(MOTOR, 'node_modules', 'playwright-core'))) { console.error('El motor no está instalado: node ' + path.join(HERE, 'instalar.mjs')); process.exit(1); }

const R = p => path.join(MOTOR, 'core', 'render', p);
run('node', [R('events.mjs'), PROJ, '--size', '1080x1920']);
if (!soloSonido) {
  run('node', [R('video.mjs'), PROJ, '--fps', '30', '--workers', workers, '--size', '1080x1920', '--out', out('video.mp4')]);
  run('node', [R('video.mjs'), PROJ, '--fps', '30', '--workers', workers, '--size', '1080x1920', '--q', 'subs=1', '--out', out('video-subs.mp4')]);
}
run('node', [path.join(HERE, 'sonido.mjs'), PROJ, ...fx]);
// mezcla: la voz con un poco de compresión; música y efectos a 0,55
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', out('voz.wav'), '-i', out('musica.wav'), '-filter_complex',
  '[0:a]highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=4dB,aformat=channel_layouts=stereo[v];[1:a]volume=0.55[m];[v][m]amix=inputs=2:normalize=0:duration=longest',
  out('mix.wav')], { stdio: 'inherit' });
// videos finales: normaliza a −14 LUFS (redes) y agrega grano; necesita sh (en Windows, el de Git)
for (const [v, name] of [['video.mp4', NAME + '.mp4'], ['video-subs.mp4', NAME + '-con-subtitulos.mp4']])
  run('sh', [R('mux.sh'), out(v), out('mix.wav'), path.join(PROJ, name), '30', '2']);
// subtítulos .srt (con el texto de «sub»)
const TL = JSON.parse(fs.readFileSync(path.join(PROJ, 'timeline.json'), 'utf8'));
const ts = s => { const ms = Math.round(s * 1000), p = (n, l = 2) => String(n).padStart(l, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
fs.writeFileSync(path.join(PROJ, NAME + '.srt'), TL.lines.map((L, i) => `${i + 1}\n${ts(L.start)} --> ${ts(L.end + .15)}\n${L.sub}\n`).join('\n'));
console.log(`\nListo:\n  ${NAME}.mp4\n  ${NAME}-con-subtitulos.mp4\n  ${NAME}.srt\n(${TL.DUR} s, 1080×1920, 30 fps)`);
