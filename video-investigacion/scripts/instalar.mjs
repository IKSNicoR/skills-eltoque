// Instalación de una sola vez: revisa Node, ffmpeg y sh, e instala el motor de render (playwright-core + navegador sin ventana).
//   node instalar.mjs
import { execFileSync, execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MOTOR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'motor');
const has = (cmd, a = ['-version']) => spawnSync(cmd, a, { encoding: 'utf8' }).status === 0;
let ok = true;
const major = +process.versions.node.split('.')[0];
console.log(`Node ${process.versions.node}`, major >= 20 ? '✓' : '✗ (hace falta 20 o más: nodejs.org)'); ok &&= major >= 20;
const ff = has('ffmpeg'); console.log('ffmpeg', ff ? '✓' : '✗ (Windows: winget install Gyan.FFmpeg · Mac: brew install ffmpeg)'); ok &&= ff;
const sh = has('sh', ['-c', 'exit 0']); console.log('sh', sh ? '✓' : '✗ (Windows: instalá Git, que trae sh: git-scm.com)'); ok &&= sh;
if (!ok) { console.error('\nFalta algo de la lista. Instalalo y volvé a correr este paso.'); process.exit(1); }
if (!fs.existsSync(path.join(MOTOR, 'node_modules', 'playwright-core'))) {
  console.log('\nInstalando el motor de render…');
  execSync('npm install --no-audit --no-fund', { cwd: MOTOR, stdio: 'inherit' });
}
console.log('Instalando el navegador sin ventana (una sola vez, ~100 MB)…');
execFileSync('node', [path.join(MOTOR, 'node_modules', 'playwright-core', 'cli.js'), 'install', 'chromium-headless-shell'], { cwd: MOTOR, stdio: 'inherit' });
console.log('\nListo. El motor está instalado.');
