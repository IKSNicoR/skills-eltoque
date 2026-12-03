// Hoja de control: saca cuadros sueltos del video en los tiempos pedidos y los pone en una tira, para revisar
// sin renderizar todo (y sin reproducir video).
//   node cuadros.mjs <proyecto> <t1> <t2> ... [--subs]       tiempos en segundos (o «l3» = mitad de la línea 3, «p2» = mitad del pleno 2)
// Escribe <proyecto>/out/control.png (cada cuadro a 300 px de ancho, con el tiempo).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), MOTOR = path.join(HERE, '..', 'motor');
const args = process.argv.slice(2), subs = args.includes('--subs');
const PROJ = path.resolve(args.shift()), TL = JSON.parse(fs.readFileSync(path.join(PROJ, 'timeline.json'), 'utf8'));
const plenos = TL.lines.filter(L => L.pleno).map(L => L.end + L.pleno / 2);
const times = args.filter(a => a !== '--subs').map(a => /^l\d+$/.test(a) ? (TL.lines[+a.slice(1) - 1].start + TL.lines[+a.slice(1) - 1].end) / 2 : /^p\d+$/.test(a) ? plenos[+a.slice(1) - 1] : +a).map(t => +t.toFixed(2));
if (!times.length) { console.error('Uso: node cuadros.mjs <proyecto> <t1> <t2> ... [--subs]'); process.exit(1); }
const tmp = path.join(PROJ, 'out', '_cuadros'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
execFileSync('node', [path.join(MOTOR, 'core', 'render', 'still.mjs'), PROJ, ...times.map(String), '--size', '1080x1920', '--out', tmp, '--prefix', 'c_', ...(subs ? ['--q', 'subs=1'] : [])], { cwd: MOTOR, stdio: ['ignore', 'ignore', 'inherit'] });
const files = fs.readdirSync(tmp).filter(f => /.(png|jpg)$/.test(f)).sort((a, b) => parseFloat(a.slice(2)) - parseFloat(b.slice(2)));
const inputs = files.flatMap(f => ['-i', path.join(tmp, f)]);
const f = files.map((_, i) => `[${i}:v]scale=300:-1[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + `hstack=inputs=${files.length}`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', files.length > 1 ? f : '[0:v]scale=300:-1', path.join(PROJ, 'out', 'control.png')]);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`out/control.png · tiempos: ${times.join(' · ')}`);
