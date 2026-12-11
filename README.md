# Skills de elTOQUE (Claude, con versión para ChatGPT)

Herramientas de la redacción para usar con Claude (Claude Code o la app de escritorio, pestaña Code). Cada carpeta es un skill: se llama escribiendo `/<nombre>` en la charla.

| Skill | Qué hace |
|---|---|
| [`video-investigacion`](video-investigacion/SKILL.md) | De un artículo, link, Drive o video de YouTube a un video vertical de 40–80 s con off en voz cubana. Primero propone el texto y espera tu OK. |

## Instalar (una sola vez por computadora)

1. Instalar lo que hace falta:
   - **Node 20 o más:** nodejs.org
   - **ffmpeg:** en Windows, `winget install Gyan.FFmpeg`; en Mac, `brew install ffmpeg`
   - **Git** (en Windows trae `sh`, que también hace falta): git-scm.com
2. Bajar este repositorio:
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

## Dos versiones: Claude y ChatGPT

El skill está hecho para **Claude**. Para **ChatGPT** hay una versión aparte, en la carpeta [`chatgpt/`](chatgpt/). No son iguales: ChatGPT no entiende los skills de Claude.

| | Claude (`video-investigacion/`) | ChatGPT (`chatgpt/`) |
|---|---|---|
| Cómo se llama | `/video-investigacion` y listo | no hay comando: se pegan instrucciones o se usa `AGENTS.md` |
| Archivo principal | `video-investigacion/SKILL.md` | `chatgpt/AGENTS.md` (Codex / agentes) o `chatgpt/INSTRUCCIONES-GPT.md` (chat o GPT personalizado) |
| Sigue el flujo solo | sí, con sus dos esperas | `AGENTS.md` sí; el chat normal solo escribe el texto |
| Arma el video | sí | solo con Codex o un agente con Node, ffmpeg y permiso para correr comandos |
| La voz | conector de ElevenLabs, automática | a mano: se pega el texto en elevenlabs.io y se baja el MP3 |
| Probado | sí, es el que hizo «89 marcas» y «Antonio» | no, es una adaptación sin probar |

**Si la persona que lo usa no es técnica:** pasarle [`chatgpt/PEGAR-EN-CODEX.md`](chatgpt/PEGAR-EN-CODEX.md). Tiene un texto para pegar en Codex que baja e instala todo solo.

Los scripts, el motor y las plantillas son los mismos para las dos versiones; viven en `video-investigacion/`. Para usar `AGENTS.md`, cópialo a la raíz de la carpeta donde trabajas.

## Licencias

- El motor de video (`video-investigacion/motor/`) y el dibujo (`plantilla/js/base.js`) vienen de [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar), licencia MIT. Ver `motor/LICENSE-MIT-lemo-opuscar.txt`.
- Curvas de movimiento: [text-to-lottie](https://github.com/diffusionstudio/lottie), MIT.
- Fuentes Jost e IBM Plex Mono: OFL (textos en `plantilla/fonts/`).
- La voz de ElevenLabs: el plan gratis no permite uso comercial. Para publicar, hace falta un plan pago.
- Los videos que se hacen con esto son de elTOQUE.
