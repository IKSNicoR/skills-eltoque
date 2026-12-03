# Reglas de montaje y sonido

Las pidió la redacción al aprobar «89 marcas». Valen para todos los videos.

## 1. Plenos: el off no va de corrido

En **uno o dos** momentos, la voz calla **1 a 2 segundos** y la imagen cuenta sola, con su efecto de sonido. Es un respiro y un golpe de montaje.

- Buen lugar para un pleno: justo después de la cifra principal (la cifra viaja a titular), o cuando la escena se transforma (la tabla se vuelve marcas).
- Se marca en `guion.json` con `"pausa": 1.3` en la línea que va **antes** del pleno.
- En `film.js`, el gesto del pleno se ata a `lineEnd(i)`: arranca unas décimas después del fin de esa línea y termina antes de que empiece la siguiente.
- El silencio antes de la frase clave del cierre («al menos») también funciona como pleno: la cama de música calla (evento `silence`).

## 2. El volumen de los efectos depende del off

- **Mientras habla la voz:** efectos muy abajo, **−20 dB**. Son el 90 % del video.
- **En los plenos y el cierre (sin voz):** efectos arriba, **−8 dB**.
- Lo hace `sonido.mjs` solo, mirando cuándo hay voz en `timeline.json`. No hay que marcar nada.
- Para retocar: `node scripts/armar.mjs <proyecto> --solo-sonido --fx -8 -20` (primer número = plenos, segundo = bajo el off).

## 3. Repetición

Si un efecto se repite más de 2 veces en 3,5 s (89 tics, 46 luces), cada repetición cambia un poco de tono. Lo hace `sonido.mjs` solo.

## 4. La música (cama)

- Dos o tres notas graves sostenidas, como un vibráfono frotado. Todo sintetizado por código: sin muestras, sin derechos de terceros.
- Cambia de acorde con el evento `chord` (ponerlo cuando la escena cambia de idea: aparecen los datos, llega el cierre).
- Calla con `silence` (el silencio es el acento más fuerte; usarlo una vez).

## 5. Cada gesto con su sonido

Cada cosa que se dibuja suena. Se arma en `buildEV()` de `film.js`:

| Evento | Suena como | Para | Campos |
|---|---|---|---|
| `cut` | raspado de aguja | algo se corta o se dibuja (texto, línea) | `t, dur, v, pan0, pan1` |
| `tick` | tic seco | una marca, una unidad | `t, v, pan` (`i` opcional) |
| `paper` | papel | un recorte, un documento | `t, v, pan` |
| `light` | nota de lámina | una luz, una persona; `i: 0` = nota larga, `i > 0` = melodía | `t, i, v, pan` |
| `bloom` | lámina suave | una ola de luz que recorre los datos | `t, i, v` |
| `whoosh` | soplido | algo viaja, la cámara se mueve | `t, dur, v` |
| `hover` | tono que tiembla | la punta esperando al final | `t, dur` |
| `chord` | (cama) siguiente acorde | cambio de idea | `t` |
| `silence` | (cama) calla | antes de la frase clave | `t, dur` |

`v` va de 0 a 1 (0,4–0,8 lo normal). `pan` va de −1 (izquierda) a 1 (derecha): que siga la posición del objeto en pantalla.

## 6. Mezcla y entrega (lo hace `armar.mjs`)

- Voz con un poco de compresión; música y efectos a 0,55.
- Todo normalizado a **−14 LUFS** (el volumen de las redes) y con grano de película.
- Dos videos: sin subtítulos y con subtítulos. Más el `.srt` aparte. Los subtítulos son opcionales: la persona elige cuál sube.
