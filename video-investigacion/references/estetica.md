# La estética: cómo se ve y cómo se mueve

Vertical 1080×1920, 30 fps. Es la del video «89 marcas», aprobado por la redacción. El kit (`plantilla/js/kit.js`) ya trae todo lo fijo; acá están las reglas para inventar las escenas de cada video nuevo.

## Tres capas, tres reglas

**1. La imagen: película rayada a mano.**
- Fondo negro de emulsión, con polvo, parpadeo y un leve vaivén de proyector. Lo pone el kit.
- Todo lo claro está **cortado** en la película: líneas crema que tiemblan, dibujadas 15 veces por segundo (el «hervor»).
- Cuando algo se está dibujando, aparece la **punta caliente** (una chispa) en el extremo del corte.
- Nada de fotos, íconos, logos de terceros ni degradados de pantalla. Si hace falta una figura, se dibuja con líneas.

**2. Los datos: cada trazo es un dato real.**
- Una marca = una persona o un caso. Una luz = alguien que habló. Un recorte = algo publicado. Nunca se dibujan «de adorno».
- Si la cifra es 89, se dibujan 89. Si es 4.000, se dibuja otra cosa (barras, un número grande, un bloque rayado proporcional), nunca 4.000 marcas.
- **Nunca se inventa un reparto** que la fuente no da (por año, por provincia, por fuente). Si no está, no se dibuja.
- Las notas van **pegadas al dato** que explican (una fecha de corte junto al número, un rótulo sobre su grupo).
- El paso de una escena a otra es **una operación sobre los datos**: los recortes se ordenan en filas de una tabla, la tabla se vuelve marcas, el número sube a titular. Nunca un fundido a negro.

**3. El movimiento: curvas con intención.**

| Curva (`E.`) | Para qué |
|---|---|
| `in` | entra rápido y aterriza suave: textos, marcas, líneas |
| `settle` | aterrizaje hondo, sin rebote: datos serios, cosas que se acomodan |
| `travel` | un objeto o la cámara viaja de un lugar a otro |
| `exit` | sale lento y termina rápido |
| `pop` | el **único** gesto fuerte de un momento (un subrayado, un golpe) |

- Cada capítulo hace: **aparece → se acomoda → se queda** quieto mientras la voz termina.
- Los grupos entran escalonados desde un origen con sentido (el borde de donde vienen, el centro de la tabla, el orden de lectura).
- Un solo gesto fuerte por capítulo. Una idea por capítulo.
- La cámara se mueve poco: un empuje hacia **un** dato («un joven») y la vuelta. Nada de paneos sin motivo.

## Tintes (uno por cosa, todo el video)

| Color | Constante | Uso fijo |
|---|---|---|
| crema `#FFF4DC` | `CREAM` | lo principal: cada caso, cada persona, el texto |
| azul `#2F86FF` | `BLUE` | lo publicado antes (otros medios, documentos, prensa) |
| amarillo `#FFC81C` | `YEL` | testimonios, familias, gente que habló |
| rojo `#FF3220` | `RED` | lo que sigue abierto o falta («al menos», la celda vacía) |

Si un video necesita otro significado, se reasignan **en el tratamiento** y se mantienen todo el video. Máximo cuatro tintes. También existen `GREEN` y `TEAL` en el kit; usarlos solo si hay un quinto significado imprescindible.

## Tipografía

- Titulares: Jost 800 con relleno rayado (`JOSTB`, `{ hatch: true }`), 120–600 px.
- Rótulos y fechas: IBM Plex Mono (`MONO`), 28–40 px, en MAYÚSCULAS para rótulos.
- Subtítulos: Jost 600, 48 px, abajo a la izquierda (los pone el kit).

## Zonas de la pantalla (1080×1920)

- **Arriba (y 120–360):** titular y nota de corte. Libre de botones en Reels/TikTok.
- **Centro (y 400–1250):** los datos. Márgenes laterales de 70–100 px.
- **Abajo (y 1400–1560):** subtítulos y, al final, la firma (dirección + elTOQUE). No poner datos ahí.
- **Debajo de y 1600 y a la derecha (x > 900):** tapado por los botones de las redes. Nada importante.

## Estructura: tres opciones antes de elegir

En el tratamiento, proponer tres estructuras y elegir una con su motivo. Por ejemplo:
1. Una cuenta que se arma (las unidades aparecen y después se explica de dónde salen).
2. Fuentes que se juntan (dos o tres orígenes con su tinte que convergen en el dato final). *Es la del ejemplo.*
3. Un solo plano largo (una línea de tiempo o un mapa que se corta de punta a punta).

Descartar la que necesite datos que la fuente no tiene.
