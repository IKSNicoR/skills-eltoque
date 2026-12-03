# Skills de elTOQUE para Claude

Herramientas de la redacción para usar con Claude (Claude Code o la app de escritorio, pestaña Code). Cada carpeta es un skill: se llama escribiendo `/<nombre>` en la charla.

| Skill | Qué hace |
|---|---|
| [`video-investigacion`](video-investigacion/SKILL.md) | De un artículo, link, Drive o video de YouTube a un video vertical de 40–80 s con off en voz cubana. Primero propone el texto y espera tu OK. |

## Instalar (una sola vez por computadora)

1. Instalar lo que hace falta:
   - **Node 20 o más:** nodejs.org
   - **ffmpeg:** en Windows, `winget install Gyan.FFmpeg`; en Mac, `brew install ffmpeg`
   - **Git** (en Windows trae `sh`, que también hace falta): git-scm.com
2. Bajar este repositorio (es privado: hace falta que te den acceso):
   ```
   git clone https://github.com/IKSNicoR/skills-eltoque.git
   ```
   Cuando el repositorio pase a la cuenta de elTOQUE, la dirección cambia a la de la organización. La vieja sigue funcionando, porque GitHub redirige.
3. Hacer que Claude vea los skills. Copiar (o enlazar) cada carpeta en la carpeta de skills de Claude:
   - Windows: `C:\Users\<tu-usuario>\.claude\skills\`
   - Mac: `~/.claude/skills/`
4. Instalar el motor de video:
   ```
   node skills-eltoque/video-investigacion/scripts/instalar.mjs
   ```
5. Conectar ElevenLabs para la voz: en una charla con Claude, escribir `/mcp`, elegir **elevenlabs** e iniciar sesión con la cuenta de elTOQUE.

## Usar

```
/video-investigacion https://eltoque.com/…
```

Después del comando va cualquier fuente: un link, un documento de Drive, un video de YouTube o el texto pegado. Claude lee, te propone el texto del off y espera tus cambios antes de hacer el video.

## Licencias

- El motor de video (`video-investigacion/motor/`) y el dibujo (`plantilla/js/base.js`) vienen de [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar), licencia MIT. Ver `motor/LICENSE-MIT-lemo-opuscar.txt`.
- Curvas de movimiento: [text-to-lottie](https://github.com/diffusionstudio/lottie), MIT.
- Fuentes Jost e IBM Plex Mono: OFL (textos en `plantilla/fonts/`).
- La voz de ElevenLabs: el plan gratis no permite uso comercial. Para publicar, hace falta un plan pago.
- Los videos que se hacen con esto son de elTOQUE.
