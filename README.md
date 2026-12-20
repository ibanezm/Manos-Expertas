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
node tests/instagram.mjs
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
3. Tras la aprobación, publica solo los nueve HTML de la raíz, style.css, script.js, calculadora.js, instagram.js, img/, robots.txt, sitemap.xml y CNAME en el dominio raíz. Si se usa Pages desde rama, verifica que no se publiquen archivos internos innecesarios. No subas tests, documentos ni originales al paquete de despliegue. El archivo heredado htaccess no está activo como .htaccess y GitHub Pages no aplica reglas Apache.
4. Verifica HTTPS, redirección al host www, rutas, canonical, formularios y Search Console. Configura en el alojamiento compresión, revalidación de HTML, CSS y JS, y caché de imágenes con versionado al cambiarlas. Revisa en ensayo una CSP que permita Formspree en connect-src y form-action, recursos locales y bloqueo de marcos externos. No se asume control del servidor.
5. Para comparar la versión anterior sin tocar la rama actual usa `git worktree add --detach ../manos-expertas-anterior 6cf7802`. Ante una regresión tras publicar, restaura el artefacto anterior o revierte el merge mediante otro PR.

## Integración de la propuesta B

La portada conserva los tres enlaces de servicio. Se adaptaron la tipografía editorial y el barrido de pintura del ZIP original. El trazo sobre las etapas usa CSS con animation-timeline cuando está disponible. No necesita dependencias ni altera el desplazamiento. El comparador queda pendiente de fotografías equivalentes.

Para regenerar las variantes desde los originales ejecuta `python3 fotos.py` con cwebp instalado y después `python3 build.py`. El sufijo -800 indica la variante intermedia. Se usa el ancho real de cada WebP. El visor solicita -hd al ampliar cuando existe.

La portada usa instagram.js y el identificador de Behold del sitio original. La cuadrícula inicial usa seis fotos propias. La casilla permite cargar el feed y recordar la preferencia en localStorage. Desmarcarla restaura la galería local. Al regresar con permiso, se consulta el feed cuando entra en pantalla. La frecuencia de actualización de origen depende de Behold. Verificar el perfil, la cuota y la respuesta desde HTTPS antes de lanzar. Con CSP se debe permitir https://feeds.behold.so en connect-src y https://behold.pictures y sus subdominios en img-src.

### Calculadora de pintura
El modelo considera recintos rectangulares idénticos, cuatro muros y cielo plano seleccionables. Descuenta puertas y ventanas únicamente de los muros. Para cada superficie multiplica área neta por manos, divide por el rendimiento y añade la reserva. Los valores iniciales son ejemplos. El costo usa el total de litros redondeado hacia arriba a centésimas y el precio ingresado por el visitante. No incluye redondeo a envases comerciales. El precio no se envía a WhatsApp. Las preferencias del feed están en el desplegable Actualizaciones de Instagram.

### Compatibilidad y reseñas
Las fotos secundarias de cada servicio ocupan la mitad del alto disponible menos 2 px para el espacio central. La prueba tests/responsive.html revisa el encuadre de los tres mosaicos tras decodificar las imágenes en 15 anchos. Ejecutarla con el servidor local y comprobar también Safari iOS y Chrome Android. Regenerar el sitio tras cada cambio de style.css para actualizar la versión de caché.

La sección de reseñas de Google enlaza la ficha de Maps proporcionada por la empresa sin cargar recursos externos automáticamente. El texto de reseñas verificadas y autorizadas puede añadirse manualmente en src/contenido.json. La sincronización automática no está habilitada.
