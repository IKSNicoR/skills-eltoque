# La voz del off (ElevenLabs)

Voz por defecto: **Yenisel** — cubana, mujer, adulta, tono sereno. `voice_id BHLqq06mcM3GS54SV6yo`, modelo `eleven_v4`. La eligió la redacción entre cuatro pruebas.

Otras voces cubanas probadas (para cambiar solo si la persona lo pide): Claudia `tGaqHUoNeMUctS0nje4o`, Liuver Durán `N9oBfGvJMOhmjRantK3L` (hombre), Aaron `iLBKOC6fii4qTYKJeaHK` (hombre). Para buscar otras: `creative_list_voices` con idioma `es` y acento `cuban`. Un `voice_id` sale solo de esa lista o de la persona, nunca de memoria.

## Camino A — Con el conector de ElevenLabs (el normal)

Las herramientas son `mcp__plugin_elevenlabs_elevenlabs__*`. Si están diferidas, cargarlas con ToolSearch. Si piden iniciar sesión, decirle a la persona que escriba `/mcp`, elija **plugin:elevenlabs:elevenlabs** e inicie sesión. Nunca pedir ni tocar una clave de API en la charla.

1. `node scripts/voz-texto.mjs <proyecto>` → arma `voz/texto-para-elevenlabs.txt` (las líneas `tts` separadas por una línea en blanco) y dice cuántos caracteres son. Un carácter ≈ un crédito.
2. `account_get_usage` para ver los créditos que quedan. Si no alcanzan, avisar y pasar al camino B.
3. `creative_create_flow` (un lienzo para el off de este video).
4. `creative_generate_speech` con el `flow_id`, el texto completo del archivo, la voz y el modelo. `generations_count: 1`.
   - **Una sola llamada.** Nunca repetirla para «reintentar»: cada llamada cobra.
5. Cuando termina, `creative_get_flow_run_status` **una vez**. Trae `content_url` (el audio) y `media[0].words` (cada palabra con `start` y `end`).
6. Guardar:
   - el audio: `curl -L -o <proyecto>/voz/off.mp3 "<content_url>"`
   - las palabras: `<proyecto>/voz/off.words.json`, tal cual vienen (`[{ "text", "start", "end" }, …]`).
7. `node scripts/voz-cortar.mjs <proyecto> <proyecto>/voz/off.mp3 <proyecto>/voz/off.words.json 1.08`
   - Corta el off en una pieza por línea, con los tiempos de cada palabra.
   - `1.08` = 8 % más rápido sin cambiar el tono (Yenisel lee pausado). Usar `1` si la persona prefiere el ritmo natural.
   - Si se queja de que no coinciden las palabras, es que `tts` y lo que dijo la voz no cuentan igual: revisar números y siglas.
8. **Si `media[0].words` no viene** (pasa a veces): no generar otra vez. Bajar igual el audio y cortarlo por pausas:
   `node scripts/voz-cortar-web.mjs <proyecto> <proyecto>/voz/off.mp3 1.08`. Los gestos atados a palabras del final de una línea larga pueden correrse unas décimas: en `film.js`, atar esos gestos al inicio o fin de la línea (`lineStart`, `lineEnd`, o un punto intermedio con `lerp`) y revisar con la hoja de control.

## Camino B — Desde la web de ElevenLabs (sin conector)

1. `node scripts/voz-texto.mjs <proyecto>` y pasarle a la persona el texto de `voz/texto-para-elevenlabs.txt`.
2. Ella entra a elevenlabs.io → Text to Speech → elige la voz → pega el texto **completo, con las líneas en blanco** → genera → baja el MP3 a `<proyecto>/voz/`.
3. `node scripts/voz-cortar-web.mjs <proyecto> <proyecto>/voz/<archivo>.mp3 1.08` → corta por las pausas. Es menos exacto (≈0,07–0,2 s por palabra), alcanza.

## Después de la voz

`node scripts/timeline.mjs <proyecto> 0.8` → ubica las líneas, pone los plenos y arma `timeline.json` y `out/voz.wav`. El `0.8` acorta un 20 % los silencios normales (los plenos no se tocan). Dice la duración final: tiene que quedar entre 40 y 80 s más ~2 s de cierre.

## Antes de publicar

- El plan gratis de ElevenLabs **no permite uso comercial** y pide dar crédito. Para publicar en elTOQUE hace falta un plan pago. Avisarlo en la entrega si no se sabe qué plan hay.
- La voz es generada por IA: va en `CREDITS`.
- La mejor opción a futuro: clonar la voz de alguien de elTOQUE, con su permiso por escrito.
