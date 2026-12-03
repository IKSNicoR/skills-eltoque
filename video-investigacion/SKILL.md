---
name: video-investigacion
description: Convierte una investigación o artículo de elTOQUE en un video vertical de 40 a 80 segundos con off en voz cubana, en la estética de película rayada a mano con datos (la del video «89 marcas»). Acepta cualquier fuente después del comando - texto pegado, link de un artículo, documento de Google Drive o video de YouTube. Primero propone el texto del off en prosa y espera la edición de la persona; recién con el OK arma voz, imagen, sonido y subtítulos. Usar siempre que alguien de la redacción escriba /video-investigacion, o pida "un video de esta investigación", "un reel con off de este artículo", "contar esta nota en video", aunque no nombre el skill.
---

# Video de investigación · elTOQUE

Hace un video vertical (1080×1920, 30 fps, 40–80 s) a partir de una fuente de la redacción. Off con voz cubana (ElevenLabs), imagen dibujada como cortes en película, cada trazo es un dato real, música y efectos sintetizados. Sale en dos versiones (con y sin subtítulos) y un `.srt`.

Quien lo usa es periodista, no técnico. Hablar en español, con **tú**, frases cortas y sin jerga (nada de «render», «JSON», «timeline»: decir «armar el video», «el guion», «los tiempos»).

`<skill>` = la carpeta de este archivo. Los videos se guardan en `videos-investigacion/<AAAA-MM-DD>-<tema-corto>/` dentro de la carpeta de trabajo, salvo que la persona diga otra.

## El flujo: tres pasos, dos esperas

```
1. Leer la fuente → proponer el texto en prosa          ⏸ esperar edición u OK
2. Ronda de edición: énfasis, aclaraciones, cambios     ⏸ esperar OK final
3. Armar el video → revisar cuadros → entregar
```

**No arrancar el paso 3 sin un OK explícito al texto.** La voz gasta créditos y el texto es lo que la redacción firma.

### Paso 1 — Leer y proponer

1. Leer la fuente completa según su tipo → `references/fuentes.md`. YouTube y cualquier video se leen por transcripción, nunca se reproducen.
2. Escribir **un párrafo en prosa** de 40–80 s (100–200 palabras), como se va a escuchar → `references/guion.md` §1.
3. Mostrar debajo, en lista corta: los datos con su fuente, la idea visual por momento, los plenos propuestos y las preguntas que quedaron.
4. Decir cuántas palabras son y cuánto dura más o menos.
5. Preguntar qué cambiar, qué subrayar o qué falta aclarar. Parar acá.

### Paso 2 — Ronda de edición

- Si la persona edita el texto, se respeta tal cual (solo avisar si choca con un dato o una regla).
- Si pide énfasis o aclara algo, reescribir y mostrar el párrafo entero otra vez.
- Repetir hasta que diga que está bien. Ver `references/guion.md` §2.

### Paso 3 — Armar

La primera vez en una máquina: `node <skill>/scripts/instalar.mjs` (revisa Node, ffmpeg y sh, e instala el motor; unos minutos).

1. **Carpeta:** `node <skill>/scripts/nuevo.mjs <proyecto>`.
2. **Tratamiento:** `<proyecto>/TREATMENT.md` corto: tres estructuras posibles y la elegida con su motivo, tintes (qué significa cada color en este video), capítulos (frase del off → qué se ve → cómo se mueve), plenos. → `references/estetica.md`.
3. **Guion y datos:** `<proyecto>/guion.json` (una línea por frase, `tts` con números en letras, `sub` con cifras, `pausa` en los plenos) y `<proyecto>/FACTS.md`. → `references/guion.md` §3–4.
4. **Voz:** generar el off con Yenisel por el conector de ElevenLabs, cortarlo por líneas y armar los tiempos. → `references/voz.md`. Una sola generación; nunca repetirla para reintentar.
5. **Escenas:** escribir `<proyecto>/js/film.js` (`buildT`, `scene`, `buildEV`) usando las piezas del kit. Leer antes `ejemplos/89-marcas/film.js` y `references/escenas.md`. Sonido de cada gesto y reglas de mezcla → `references/montaje-y-sonido.md`.
6. **Revisar sin armar todo:** `node <skill>/scripts/cuadros.mjs <proyecto> l1 p1 l4 p2 … --subs` y mirar `out/control.png`. Corregir hasta que cada momento muestre su dato, nada tape los subtítulos y los plenos tengan algo pasando.
7. **Armar:** `node <skill>/scripts/armar.mjs <proyecto>` (en segundo plano; tarda unos minutos). Deja `<nombre>.mp4`, `<nombre>-con-subtitulos.mp4` y `<nombre>.srt`.
8. **Créditos:** completar `<proyecto>/CREDITS` (fuente, voz, modelo).
9. **Entregar:** mandar el video (con SendUserFile si está disponible), la hoja de control y, en pocas líneas: duración, voz usada, créditos de ElevenLabs gastados, datos con `[verificar dato]` si quedó alguno, y el aviso de licencia de la voz si el plan es gratis.

### Cambios después de entregar

- «Cambiá esta frase» → editar `guion.json`, avisar el costo y rehacer el off entero (el corte necesita un solo off con todas las palabras), `voz-cortar.mjs`, `timeline.mjs`, ajustar en `film.js` los índices de palabra que cambiaron, revisar cuadros, `armar.mjs`.
- «Este momento no se entiende» → tocar solo esa parte de `film.js`, revisar cuadros, `armar.mjs`.
- «Los efectos están muy fuertes / muy bajos» → `armar.mjs <proyecto> --solo-sonido --fx <plenos> <bajo el off>` (sin rehacer la imagen).

## Reglas de elTOQUE (no se negocian)

- **No inventar datos.** Todo lo del off sale de la fuente o lo confirma la persona. Lo dudoso va `[verificar dato]` y no entra al video sin confirmación.
- Las opiniones van atribuidas a quien las dice.
- No exponer a nadie que hable desde Cuba, ni a víctimas o menores sin que la fuente ya lo haga. Ante la duda, preguntar.
- Nada de insultos ni palabras gruesas en el off ni en pantalla.
- Nunca se dibuja un reparto de datos que la fuente no da.
- Nunca pedir ni manejar una clave de API en la charla. Si el conector pide sesión: `/mcp`.

## Qué hay en este skill

| Carpeta | Qué es |
|---|---|
| `plantilla/` | lo que copia `nuevo.mjs`: página, `js/base.js` (dibujo), `js/kit.js` (estética fija), `js/film.js` de arranque, fuentes |
| `ejemplos/89-marcas/` | el video aprobado: `film.js`, `guion.json`, `TREATMENT.md`, `CREDITS` |
| `scripts/` | `instalar`, `nuevo`, `voz-texto`, `voz-cortar`, `voz-cortar-web`, `timeline`, `cuadros`, `sonido`, `armar` (cada uno explica su uso en la primera línea) |
| `motor/` | el que convierte la página en video (copiado de Lemo-Opuscar, licencia MIT) |
| `references/` | `fuentes`, `guion`, `voz`, `estetica`, `escenas`, `montaje-y-sonido` |

De dónde sale cada cosa: la música y los efectos los sintetiza `scripts/sonido.mjs` por código (sin muestras ni derechos de terceros); la voz, ElevenLabs; el dibujo, el estilo Scratch Film de Lemo-Opuscar (MIT); las curvas, text-to-lottie de diffusionstudio (MIT); las fuentes, Jost e IBM Plex Mono (OFL).
