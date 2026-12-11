# Para quien usa Codex: un solo texto para pegar

No hace falta bajar nada ni abrir una terminal. Copia **todo** el bloque de abajo, pégalo en Codex y cambia la última línea por tu fuente (un link, un texto o una nota).
Codex baja las herramientas, las instala y te va preguntando lo que falte.

## Bloque para pegar

```
Vas a ayudarme a hacer un video de investigación de elTOQUE. No soy técnica ni técnico: háblame en español, con «tú», frases cortas y sin jerga. Haz tú todo lo técnico y no me pidas que abra terminales ni baje cosas.

Paso 1 — Preparar las herramientas (hazlo tú, solo la primera vez):
1. Baja este repositorio en una carpeta nueva llamada skills-eltoque: https://github.com/IKSNicoR/skills-eltoque (git clone). Si ya está, actualízalo.
2. Trabaja dentro de esa carpeta. Lee el archivo chatgpt/AGENTS.md y síguelo como tus reglas para todo lo que sigue. Las rutas «video-investigacion/...» de ese archivo son relativas a esa carpeta.
3. Revisa que haya Node 20 o más, ffmpeg y sh. Si falta algo, instálalo tú si puedes; si no puedes, dime con palabras simples qué falta y qué debo hacer.
4. Corre: node video-investigacion/scripts/instalar.mjs

Paso 2 — El video:
Sigue el flujo de chatgpt/AGENTS.md: primero propón el texto del off en un párrafo y ESPERA mi OK. No hagas la voz ni armes el video sin mi OK al texto. Para la voz, cuando llegue el momento, dame el texto listo para pegar en elevenlabs.io y dime exactamente qué botones tocar.

Mi fuente es:
[PEGA AQUÍ EL LINK, EL TEXTO O LA NOTA]
```

## Qué esperar
- La primera vez Codex tarda unos minutos preparando todo.
- Te va a mostrar un texto de unos 50 segundos para que lo corrijas. Hasta que digas «OK», no gasta nada.
- La voz se genera en elevenlabs.io con una cuenta (la del equipo o una gratis). Codex te guía.
- Si Codex dice que no puede instalar o correr programas, hay que activarle permiso para ejecutar comandos o pasar el trabajo a quien arma los videos.
