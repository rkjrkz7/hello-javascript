# Dos artículos para After Keynote (23 dic 2026)

Copiar `X/index.html` a `public/actualidad/<slug>/index.html` y `X/medio/*` a `public/actualidad/medio/`.

1. `metr` → `anthropic-50000-equipos-agentes-ia`
2. `apple` → `apple-busqueda-apps-inteligencia-artificial` (fragmentos en `apple/PUBLICAR.md`)

METR es el más reciente: su hora de publicación debe quedar un minuto o más por delante de la de Apple.
Poner la hora real en `article:published_time`, `datePublished` y `dateModified` de los dos.

## METR, fragmentos
- `indice.js`: `{"path":"/actualidad/anthropic-50000-equipos-agentes-ia/","cat":"Anthropic","groups":["ia"],"img":"amodei-portada-720","time":"7 min","title":"50.000 equipos de inteligencia artificial trabajan dentro de Anthropic. ¿Qué está pasando realmente en la empresa que creó Claude?"}`
- Portada: pieza principal (`.feature`), con `amodei-portada.webp` (1440 × 810) y `amodei-portada-720.webp`, meta «Inteligencia artificial · 7 min de lectura», entradilla igual a `.stand` y firma «Edu González», 23 de diciembre de 2026.
- Columna `.trio`: Apple, Instinct (con `instinct-iphone-720.webp`) y Quitar Muse. Los otros dos siguen en el archivo y el buscador.
- `feed.xml`: descripción igual a la meta description; categoría «Inteligencia artificial».
- JSON-LD `hasPart` de la portada, `sitemap.xml`, `site-map.json` y novedades de la portada de EG: añadir los dos.
