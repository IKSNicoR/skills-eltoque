// Crea la carpeta de un video nuevo a partir de la plantilla.
//   node nuevo.mjs <carpeta-del-video>        p. ej. videos-investigacion/2026-12-03-apagones
// Deja: index.html, js/ (base, kit, film de arranque), fonts/, guion.json vacío, voz/, out/, CREDITS.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const dst = process.argv[2];
if (!dst) { console.error('Uso: node nuevo.mjs <carpeta-del-video>'); process.exit(1); }
const D = path.resolve(dst);
if (fs.existsSync(path.join(D, 'index.html'))) { console.error(`Ya hay un video en ${D}. Elegí otra carpeta.`); process.exit(1); }
fs.cpSync(path.join(HERE, '..', 'plantilla'), D, { recursive: true });
for (const d of ['voz/lineas', 'out']) fs.mkdirSync(path.join(D, d), { recursive: true });
console.log(`Listo: ${D}`);
