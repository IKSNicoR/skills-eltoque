# El texto del off: de la prosa al guion

## 1. La propuesta en prosa (lo primero que ve la persona)

Un solo párrafo, como se va a escuchar. Entre **40 y 80 segundos** de voz:

- 40 s ≈ 100 palabras · 60 s ≈ 150 · 80 s ≈ 200 (la voz cubana por defecto lee unas 2,6 palabras por segundo).
- Contar palabras y decir la duración estimada.

Cómo se escribe:

- **Arranca con la cifra o el hecho más fuerte**, no con contexto. «Al menos 89 jóvenes murieron…», no «En los últimos años…».
- **Después, cómo se sabe.** Las investigaciones de elTOQUE tienen método: quién habló, qué se revisó, qué base se armó. El video muestra eso.
- **Cierra con lo que sigue abierto** o con lo que la audiencia puede hacer (consultar la base, aportar un caso).
- Frases cortas, de una idea cada una. Voz activa. Nada de adjetivos que opinen si la fuente no opina.
- Las opiniones, atribuidas. Los datos, como los dice la fuente (si dice «al menos», va «al menos»).
- Tú, no usted, si hay que hablarle a la audiencia.
- Nada que exponga a quien habla desde Cuba. Ningún insulto ni palabra gruesa.

Debajo del párrafo, en una lista corta:

1. **Los datos** que usa, cada uno con su fuente (frase o párrafo del original). Los dudosos, con `[verificar dato]`.
2. **La idea visual**: qué se ve, en una línea por momento (ver `estetica.md`). Por ejemplo: «el 89 se corta enorme y después sube a titular; 46 luces amarillas, una por familia».
3. **Los plenos propuestos**: uno o dos momentos donde el off calla 1–2 s y la imagen cuenta sola (ver `montaje-y-sonido.md`).
4. **Preguntas**: lo que no quedó claro de la fuente, o dos caminos posibles para el foco.

Y terminar preguntando qué cambiar, qué subrayar o qué falta aclarar. **No seguir hasta tener el OK.**

## 2. La ronda de edición

La persona puede:

- **Editar el texto ella misma.** Se respeta palabra por palabra. Solo se avisa si algo choca con un dato de la fuente o con una regla de elTOQUE.
- **Pedir énfasis** («que se note más lo de las familias»). Se reescribe y se vuelve a mostrar el párrafo entero con lo cambiado marcado.
- **Aclarar algo** que no se tuvo en cuenta. Se suma a `FACTS.md` como dato de la redacción.

Se vuelve a mostrar hasta que diga que está bien. Recién ahí se pasa a armar.

## 3. Del texto aprobado al guion (`guion.json`)

Una línea del guion = una frase = un gesto visual. Entre 6 y 14 líneas para 40–80 s.

```json
[
  { "tts": "Al menos ochenta y nueve jóvenes murieron…", "sub": "Al menos 89 jóvenes murieron…", "pausa": 1.3 },
  { "tts": "¿Cómo llegó el Toque a esa cifra?", "sub": "¿Cómo llegó elTOQUE a esa cifra?" }
]
```

- `tts`: lo que **lee la voz**. Números en letras («ochenta y nueve», «dos mil dieciséis», «veintiocho de septiembre»). «elTOQUE» se escribe «el Toque» (si no, la voz lo deletrea). Siglas que se leen como palabra, en minúscula; las que se deletrean, separadas («ese eme o»).
- `sub`: lo que **se lee en pantalla** y en el .srt. Números en cifras, «elTOQUE» bien escrito, comillas «».
- Las dos tienen que decir lo mismo. **La cantidad de palabras de `tts` tiene que ser exacta**: el corte de la voz cuenta palabras.
- `pausa` (opcional, en segundos): silencio **después** de esa línea. Es un pleno. Va en 1 o 2 líneas, entre 1 y 2 s.
- Sin `pausa`, el silencio entre líneas sale solo de la puntuación: más largo tras «?» y «.», corto tras «,».

Para ver el texto que va a la voz y su costo: `node scripts/voz-texto.mjs <proyecto>`.

## 4. FACTS.md

En la carpeta del proyecto. Una línea por dato del off:

```
- 89 muertes (2016–2026), corte al 28/09/2026 — fuente: «…frase del artículo…» (eltoque.com/…)
- 46 familias dieron testimonio — fuente: «…»
- [verificar dato] …
```

Si al final quedó algún `[verificar dato]`, se avisa en la entrega.
