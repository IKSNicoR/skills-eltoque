# «89 marcas» · tratamiento

Video vertical 1080×1920, 30 fps, 48,5 s. Off de elTOQUE sobre «Morir en uniforme».
Voz: Yenisel (ElevenLabs, eleven_v4, acento cubano), +8 % sin cambiar el tono. (Antes: Belkys de Microsoft, descartada.)
Los tiempos de la tabla de capítulos son de la primera versión (40,9 s): ahora todo se calcula desde las palabras del off.

## Tres reglas que mandan

| Capa | Manda | Qué tomo |
|---|---|---|
| Cómo se ve la imagen | Scratch Film | fondo negro de emulsión, todo lo claro es un corte crema `#FFF4DC`, línea que hierve a 15 dibujos/s, halo, polvo, parpadeo |
| Cómo se ven los datos | Data Storytelling | cada marca es un dato real; la cifra nunca se estira; notas fijadas a los datos; la transición es una operación del gráfico (morph, crecimiento de eje), nunca un fundido a negro |
| Cómo se mueve todo | text-to-lottie (diffusionstudio) | curvas por comportamiento: `entrance-sharp`, `settle-soft`, `travel-balanced`, `exit-accelerate`; stagger desde el origen con sentido; build → settle → hold; un solo gesto fuerte por capítulo; capítulos con una sola idea |

Tintes, uno por cosa, todo el video:
- crema = cada joven (las 89 marcas)
- azul `#2F86FF` = casos que ya habían publicado otros periodistas y medios
- amarillo `#FFC81C` = las familias
- rojo `#FF3220` = «al menos» (la cuenta sigue abierta)

## Reglas de montaje y sonido (pedidas por Nico, 03/12/2026)

1. **Plenos.** El off no va de corrido. En uno o dos momentos se abre una pausa larga (1 a 2 s) y la imagen cuenta sola, con su efecto de sonido.
   - Acá: tras «…entre 2016 y 2026» (el 89 viaja a titular) y tras «…base de datos pública» (la tabla se desarma y aparecen las 89 marcas). El silencio antes de «al menos» también es un pleno.
   - Se definen en `voz/timeline.mjs` → `PLENO` (línea → segundos de pausa).
2. **Volumen de los efectos según el off.** Mientras habla la locutora, los efectos van muy abajo (−20 dB). En los plenos y en el cierre, suben (−8 dB).
   - Lo hace `sonido.mjs` solo, con los tiempos de `timeline.json`. Para cambiarlo: `node sonido.mjs <dB plenos> <dB bajo el off>`.
3. **Repetición.** Si un efecto se repite más de 2 veces en 3,5 s, cambia de tono (sube y baja por un contorno).

## Tres estructuras posibles

1. **Cuenta regresiva de luces**: arrancar con 89 marcas ya cortadas e ir explicando de dónde sale cada una. Fuerte, pero la cifra llega antes de la pregunta.
2. **Dos fuentes que se juntan** (elegida): la cifra, la pregunta, las dos fuentes (azul y amarillo) que convergen en una tabla, la tabla que se vuelve 89 marcas, y la celda vacía del final. Sigue el off frase por frase.
3. **Un solo largo plano**: una línea de tiempo 2016–2026 que se corta de punta a punta y junta marcas por año. Descartada: no tenemos el número exacto por año, y el estilo de datos no deja inventarlo.

## Capítulos (tiempos del off)

| s | Off | Imagen | Movimiento |
|---|---|---|---|
| 0–7,0 | «Al menos 89 jóvenes… entre 2016 y 2026» | «AL MENOS» y un «89» enorme cortados por la punta caliente; un horizonte 2016 → 2026 cortado de izquierda a derecha | corte en vivo, cámara quieta; `entrance-sharp` |
| 7,1–9,1 | «¿Cómo llegó elTOQUE a esa cifra?» | el 89 sube y se achica hasta ser titular; un «?» se corta, la punta queda flotando sobre el vacío | continuidad: el 89 no desaparece, viaja (`travel-balanced`) |
| 9,3–14,5 | «…otros periodistas y medios independientes» | marcas azules entran desde la izquierda y se agrupan | stagger desde el borde, `settle-soft` |
| 14,6–21,7 | «…las familias… 46 familias» | 46 luces amarillas se encienden una a una; contador 46 | luces una por una; conteo casi lineal y aterrizaje suave |
| 21,8–25,2 | «…una base de datos pública» | azul y amarillo convergen y se ordenan en filas de una tabla | morph escalonado desde el centro |
| 25,3–34,4 | «Cada una de estas marcas… 89 casos» | las filas se vuelven 89 marcas crema (10 × 9); contador 89; nota fijada «al 28/09/2026» | marcas cortadas en orden de lectura; nota después de que el número aterriza |
| 34,6–36,4 | «Por eso decimos “al menos”» | «al menos» se corta otra vez, subrayado rojo | único gesto fuerte del capítulo |
| 36,6–40,9 | «Las familias todavía pueden acercar otros nombres» | una celda vacía punteada después de la marca 89, la punta caliente esperando; cierre con la dirección de la base | la última marca queda hasta que se asienta el polvo |

Subtítulos abajo a la izquierda, crema sobre negro, palabra por palabra, fuera de la zona de botones de Instagram.

## Datos (FACTS)

Todo sale del off y de `../resumen-investigacion.md`: al menos 89 muertes, 2016–2026, 46 familias, base pública en smo-fallecidos.eltoque.com, corte al 28/09/2026. No se reparte el 89 entre fuentes ni por año: ese dato no está.
