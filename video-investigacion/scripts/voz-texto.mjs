// Texto del off listo para ElevenLabs (conector o web): las líneas «tts» de guion.json separadas por una línea en blanco.
//   node voz-texto.mjs <proyecto>     → imprime el texto y lo guarda en <proyecto>/voz/texto-para-elevenlabs.txt
// La línea en blanco hace que la voz respire entre frases y permite cortar por silencios si hace falta.
import fs from 'node:fs';
import path from 'node:path';
const PROJ = path.resolve(process.argv[2] || '.');
const guion = JSON.parse(fs.readFileSync(path.join(PROJ, 'guion.json'), 'utf8'));
const txt = guion.map(L => L.tts.trim()).join('\n\n');
fs.mkdirSync(path.join(PROJ, 'voz'), { recursive: true });
fs.writeFileSync(path.join(PROJ, 'voz', 'texto-para-elevenlabs.txt'), txt + '\n');
const words = guion.reduce((n, L) => n + L.tts.split(/\s+/).filter(Boolean).length, 0);
console.log(txt);
console.error(`\n${guion.length} líneas · ${words} palabras · ${txt.length} caracteres (≈ créditos de ElevenLabs) · ≈ ${Math.round(words / 2.6)} s de voz`);
