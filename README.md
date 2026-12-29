# Frontera

Juego de estrategia en tiempo real ambientado en la Reconquista. Tres campañas históricas (catorce capítulos que se juegan desde los dos bandos), enciclopedia con fuentes y partida libre con ocho reinos, contra la máquina o en línea con amigos.

Funciona en el navegador, sin instalar nada. Pensado para ordenador con ratón o trackpad.

## Jugar en línea

Partida libre → **Jugar en línea** → **Crear una sala** → **Copiar enlace**. De dos a cuatro personas; los sitios libres los lleva la máquina.

- Quien pierda la conexión tiene un minuto para volver con el mismo enlace, incluso si ha recargado la página. Después la máquina ocupa su sitio.
- Si se van todos a la vez, la partida se pierde. Publicar una versión nueva también corta las partidas que estén en marcha.
- Todos deben tener la misma versión: basta con recargar.

## Publicarlo en Cloudflare

El repositorio ya trae la configuración (`wrangler.jsonc`) y el juego compilado (`web/`). En Cloudflare: *Workers & Pages* → *Create application* → *Import a repository*, elegir este repositorio, dejar el nombre `frontera`, sin orden de compilación y con `npx wrangler deploy` como orden de despliegue. Cada cambio en la rama principal se publica solo.

## Desarrollo

```
python3 build.py              # compila dist/Frontera.html (un archivo, sin conexión) y web/ (para publicar)
npx wrangler dev              # servidor local con salas
node pruebas/alianzas.js      # hay más pruebas en pruebas/
python3 pruebas/red_ui.py 8787    # dos navegadores en red (necesita Playwright)
```

| Carpeta | Qué hay |
|---|---|
| `src/` | El juego: motor, campañas, textos, dibujos e interfaz, en JavaScript sin dependencias |
| `servidor/` | Las salas en línea (Cloudflare Workers y Durable Objects) |
| `web/` | Lo que se publica. Lo genera `build.py`: no se edita a mano |
| `pruebas/` | Pruebas automáticas. Algunas llevan rutas del ordenador donde se escribieron |
| `DISENO.md` | Reglas, decisiones y notas técnicas |

## Créditos

Idea y dirección: Javier Grau. Programado con Claude. Los retratos de los reyes están hechos con inteligencia artificial y las figuras, con Blender. Tipografía Almendra, con licencia OFL (`src/recursos/Almendra-LICENSE.txt`). Las fuentes históricas están en la enciclopedia del juego.
