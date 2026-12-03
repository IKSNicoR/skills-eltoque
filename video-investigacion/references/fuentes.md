# Cómo leer cada fuente

La persona pega algo después de `/video-investigacion`. Primero hay que entenderlo entero. Nunca se arranca a escribir con la fuente a medias.

## Qué puede llegar y cómo se lee

| Llega | Cómo se lee | Si falla |
|---|---|---|
| Texto pegado (un artículo, notas, un resumen) | Ya está en la charla. Leerlo completo. | — |
| Link a un artículo (eltoque.com u otro sitio) | Herramienta de lectura web (WebFetch o el agente `web-fetch`). Pedir el texto completo del artículo, con título, autor, fecha y cifras. | Pedirle a la persona que pegue el texto. |
| Link de Google Drive / Docs | Conector de Google Drive: `read_file_content` con el id del link. Si es una carpeta, `search_files` y leer los documentos que importan. | Pedir que lo compartan o lo peguen. |
| Video de YouTube | **Leer, nunca reproducir.** Pedir la transcripción con una herramienta de transcripción (por ejemplo `get_video_transcript` o `vidiq_video_transcript`, cargándolas con ToolSearch) y los datos del video (título, canal, fecha). | Abrir la página con `get_page_text` sin darle play, buscar «Mostrar transcripción». Cerrar la pestaña al terminar. Si no hay transcripción, pedirla. |
| PDF o archivo local | Leerlo con Read (los PDF largos, por páginas). | — |
| Varias cosas juntas | Leer todas. La principal es la que la persona nombra primero. | — |

Nunca inventar el contenido de una fuente que no se pudo leer. Decirlo en una línea y pedir otra forma.

## Qué sacar de la fuente

Antes de escribir el texto en prosa, anotar para uno mismo:

1. **La idea central** en una oración. Si no entra en una oración, el video va a ser confuso.
2. **Las cifras** que importan, con su unidad, su fecha de corte y de dónde salen.
3. **Quién dice qué.** Las opiniones van atribuidas («según…», «para el autor…»).
4. **Qué falta o está abierto** («al menos», «hasta la fecha», «todavía no se sabe»). Suele ser el mejor cierre.
5. **El link** a la investigación o la base de datos, si hay. Va en la firma del final.
6. **Lo sensible**: nombres de víctimas, menores, fuentes que hablan desde Cuba. No se exponen. Ante la duda, se pregunta.

Todo esto va después a `FACTS.md` del proyecto: una línea por dato, con la frase de la fuente que lo respalda. Lo que no está en la fuente se marca `[verificar dato]` y no entra al off hasta que la persona lo confirme.
