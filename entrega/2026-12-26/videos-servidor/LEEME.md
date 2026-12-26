# Vídeos de la web, al día solos

`subpixel-videos.py` lee las listas públicas de YouTube del canal, baja las miniaturas y escribe `videos.json`. No usa claves ni envía datos.

1. Crear `/opt/subpixel/releases/eg-novedades/actualidad` (dueño `www-data`, 755).
2. Copiar `subpixel-videos.py` a `/usr/local/lib/` (root, 644) y las dos unidades a `/etc/systemd/system/`. Son iguales en permisos a `subpixel-novedades`; si algo difiere, manda la que ya funciona.
3. `systemctl daemon-reload`, `systemctl start subpixel-videos.service` y comprobar que aparecen `videos.json` y `videos/`.
4. Con copia de `nginx.conf`, añadir `nginx-videos.conf` junto a la regla de `/actualidad/ultimos.json`, `nginx -t` y recargar.
5. `systemctl enable --now subpixel-videos.timer`.

Deshacer: `systemctl disable --now subpixel-videos.timer` y volver a la copia de `nginx.conf`. La web sigue enseñando los vídeos de la versión publicada.
