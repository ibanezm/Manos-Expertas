# Manos Expertas

Sitio estático en español de Chile. Rama de revisión `redisenio-integral-web`. Base local `6cf7802b69478602382cd360e15fcc0ca0eacd42`. El dominio de CNAME se mantiene. No hay despliegue automático añadido.

## Vista previa y edición

Para una revisión rápida abre index.html. Para probar navegación y rutas en HTTP ejecuta desde la raíz del repositorio

```sh
python3 build.py
python3 tests/check.py
node --check script.js
node --check calculadora.js
node tests/interactions.mjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Abre [la portada local](http://127.0.0.1:8080/) y [la matriz de anchos](http://127.0.0.1:8080/tests/responsive.html). El formulario apunta al servicio real, incluso en local. Usa un endpoint de pruebas antes de enviar.

- Edita los fragmentos en src/, la información de servicios y preguntas en contenido.json, y la entidad estructurada en empresa.json. Si cambia el contacto revisa también cabecera, pie, privacidad, calculadora y pruebas.
- build.py usa Python 3.9+ estándar. Genera las nueve páginas, robots y sitemap. Incluye los HTML regenerados en el commit. El servidor no necesita Python ni Node.
- style.css y script.js son compartidos. calculadora.js se carga solo en presupuesto. No se requiere npm. Pruebas con Node 24.
- img/ contiene WebP grandes y pequeños de 360 px. Al agregar fotos incluye ambas variantes según el patrón nombre-800.webp y nombre-360.webp. El generador lee el ancho real. images/ conserva los originales históricos y no forma parte del paquete web.
- En contenido.json los arreglos casos, reseñas y clientes aceptan objetos con nombre, detalle y publicar (booleano). Solo se renderizan las entradas aprobadas con publicar en true. Para casos incluye en detalle la comuna, superficie, plazo, intervención y resultado comprobado. Para reseñas conserva texto literal, atribución y evidencia de autorización. Los dos testimonios publicados se editan en testimonios.html.

## Revisión y despliegue

1. Revisa AUDITORIA.md, el borrador legal y el funcionamiento real del contacto en un entorno de ensayo. Comprueba en GitHub la fuente de Pages, el dominio y las reglas de publicación antes de integrar. Un merge en main podría publicar el sitio.
2. Para subir únicamente la rama y abrir un PR de revisión desde una sesión autorizada usa
   ```sh
   git fetch origin
   git log --oneline main..origin/main
   git push -u origin redisenio-integral-web
   gh pr create --draft --base main --head redisenio-integral-web --title "Rediseño integral de Manos Expertas" --body-file PR.md
   ```
   Si main remoto avanzó, revisa diferencias y resuelve conflictos en la rama antes de aprobar. No fuerces el push.
3. Tras la aprobación, publica solo los nueve HTML de la raíz, style.css, ambos JS, img/, robots.txt, sitemap.xml y CNAME en el dominio raíz. Si se usa Pages desde rama, verifica que no se publiquen archivos internos innecesarios. No subas tests, documentos ni originales al paquete de despliegue. El archivo heredado htaccess no está activo como .htaccess y GitHub Pages no aplica reglas Apache.
4. Verifica HTTPS, redirección al host www, rutas, canonical, formularios y Search Console. Configura en el alojamiento compresión, revalidación de HTML, CSS y JS, y caché de imágenes con versionado al cambiarlas. Revisa en ensayo una CSP que permita Formspree en connect-src y form-action, recursos locales y bloqueo de marcos externos. No se asume control del servidor.
5. Para comparar la versión anterior sin tocar la rama actual usa `git worktree add --detach ../manos-expertas-anterior 6cf7802`. Ante una regresión tras publicar, restaura el artefacto anterior o revierte el merge mediante otro PR.
