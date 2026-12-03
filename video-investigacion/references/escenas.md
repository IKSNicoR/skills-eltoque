# Escribir las escenas (`js/film.js`)

Cada video tiene su propio `film.js`. Todo lo demás (dibujo, curvas, cámara, subtítulos, luz, arranque) está en `js/kit.js` y `js/base.js`, que **no se tocan**. El ejemplo completo es `ejemplos/89-marcas/film.js`: leerlo antes de escribir uno nuevo.

## El contrato: tres funciones

```js
function buildT(){ T = { … } }      // los tiempos de cada gesto, atados a palabras del off
function scene(t, dn){ … }           // dibuja el cuadro en el segundo t (dn = número de dibujo, 15 por segundo)
function buildEV(){ return [ … ] }   // los eventos de sonido (ver montaje-y-sonido.md)
```

El kit carga `timeline.json`, llama a `buildT()`, pone `T.DUR`, arma los subtítulos y llama a `buildEV()`. Después llama a `scene(t, dn)` en cada cuadro. Antes de cada cuadro, la cámara vuelve a la vista entera.

`scene` es una **función pura del tiempo**: el mismo `t` dibuja siempre lo mismo. Nada de estado guardado entre cuadros, nada de `Math.random()` (usar `h1(n)` o `rs(seed)` + `R()`).

## Tiempos: siempre desde el off

| Función | Devuelve |
|---|---|
| `wt(línea, palabra)` | cuándo empieza esa palabra (índices desde 0) |
| `wEnd(línea, palabra)` | cuándo termina |
| `lineStart(i)`, `lineEnd(i)` | inicio y fin de la línea i |
| `TL.lines[i].words` | las palabras con `w, t0, t1` (para buscar el índice) |

Reglas:
- **Ningún tiempo fijo** salvo el arranque (0,5 s). Todo lo demás se ata a una palabra o al fin de una línea, así el video sigue funcionando si cambia la voz.
- El gesto empieza un poco **antes** de la palabra que lo nombra (−0,1 a −0,25 s): el ojo llega antes que el oído.
- Para buscar índices: abrir `timeline.json` y contar las palabras de `tts` de esa línea (desde 0).
- El pleno: `lineEnd(i) + .06` … `lineStart(i + 1) - .1`.
- El cierre: `T.end0 = lineEnd(última) + .25`, y la firma.

## Progreso y curvas

- `K(t, a, b, E.in)` → 0 antes de `a`, 1 después de `b`, curva en el medio. Es el «cuánto va» de cada gesto.
- `seg(t, a, b)` → lo mismo pero lineal. `lerp(a, b, k)` mezcla dos valores.
- Curvas: `E.in`, `E.settle`, `E.travel`, `E.exit`, `E.pop` (ver `estetica.md`).

## Coordenadas y cámara

- Todo se dibuja en **coordenadas de mundo** (1080×1920 cuando la cámara está quieta). Las piezas del kit pasan solas por `S(x, y)`.
- `camara(k, foco, zoom = 2.6, centro = [540, 860])`: con `k = 0` vista entera; con `k = 1`, el punto `foco` queda en `centro` agrandado `zoom` veces. Llamarla **al principio** de `scene`, con `k` calculado con `E.travel` (ida y vuelta).
- Si se dibuja algo «a mano» con primitivas de `base.js`, pasar los puntos por `S()` y multiplicar grosores por `CZ`.

## Piezas del kit

Texto y líneas:

| Pieza | Qué dibuja |
|---|---|
| `txtImg(texto, fuente, px, color, { hatch, clean })` | imagen de texto (se guarda sola). Fuentes: `JOSTB` (titular), `JOST`, `MONO` |
| `wText(img, x, y, escala, prog, dn, { a, tip, tipR })` | ese texto cortado de izquierda a derecha según `prog`; `a` = opacidad |
| `wLine([x0, y0], [x1, y1], prog, dn, seed, { w, a, col, wave, tip })` | una línea de aguja que se va cortando |
| `subrayado(x0, x1, y, prog, dn, color, seed)` | subrayado de tinte bajo un texto |
| `tipSpark(x, y, dn, r)` | la punta caliente suelta (en coordenadas de pantalla) |

Datos (cada una es un dato real):

| Pieza | Qué es |
|---|---|
| `marca(i, x, yb, prog, dn, { alto, col, w, a, brillo })` | un trazo vertical = una unidad (persona, caso); base en `yb` |
| `luz(x, y, r, edad, a, color)` | un punto encendido = alguien que habló; `edad` = segundos desde que se prendió (brilla fuerte al nacer) |
| `recorte(cx, cy, w, h, rot, a, seed, dn, color, prog)` | un recorte de prensa o documento, con banda de tinte y renglones |
| `barra(x, yb, ancho, alto, prog, dn, color, seed)` | barra rayada que crece; la altura es proporcional al dato |
| `anillo(cx, cy, rx, ry, prog, dn, seed)` | anillo sin cerrar para señalar **un** dato |
| `pregunta(cx, cy, escala, prog, dn)` | un «?» de una sola línea; devuelve dónde quedó el punto |
| `celdaVacia(x, yb, prog, t, dn, baja)` | el lugar del dato que falta (rojo punteado) con la punta esperando |
| `firma(url, t0, t, dn)` | cierre: dirección + elTOQUE abajo a la izquierda |

Primitivas de `base.js` (para algo que el kit no tenga): `scratch(P, { w, a, col, tail })` línea rayada por puntos de pantalla, `dye(P, { col, w, a, n })` mancha de tinte, `hatch(P, col, { gap, a, ang, lw })` relleno rayado de un polígono, `glow(x, y, r, col, a)` halo, `disc(x, y, r, col, a)` punto. Antes de cada trazo, `rs(seed + dn)` para que el temblor cambie 15 veces por segundo y sea siempre el mismo en el mismo cuadro.

## Patrones que funcionan (del ejemplo)

- **El número viaja**: la cifra se corta enorme en el centro y en el pleno sube y se achica hasta ser titular (`lerp` de posición y escala con `E.travel`). No desaparece nunca.
- **Fuentes que entran por su lado**: los recortes azules desde la izquierda, escalonados; las luces amarillas una por una con un contador al lado.
- **Convergencia**: todo viaja a las filas de una tabla (cada elemento a su fila, escalonado desde el centro).
- **La tabla se vuelve el dato**: las reglas bajan a renglones y caen las marcas en orden de lectura.
- **Empuje a uno**: la cámara se acerca a una sola marca cuando la voz dice «un joven», y un anillo la señala.
- **Ola**: un brillo recorre las marcas cuando la voz dice el número.
- **Lo que falta**: subrayado rojo en «al menos» y una celda vacía con la punta esperando.

## Revisar sin reproducir

`node scripts/cuadros.mjs <proyecto> l1 p1 l4 p2 33.2 --subs` → `out/control.png`, una tira con esos cuadros. `l3` = mitad de la línea 3, `p1` = mitad del primer pleno, o segundos. Mirarla con Read. Revisar: que nada tape los subtítulos, que el texto no se salga de pantalla, que cada dato esté en su lugar, que el pleno tenga algo pasando.
