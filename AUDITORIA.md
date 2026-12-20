## Actualización posterior a 438143b

Las mediciones y la ausencia de feed documentadas abajo corresponden a la primera entrega. La revisión B incorpora 18 imágenes HD derivadas de originales, 2 efectos CSS y un feed opcional. El proveedor recibe la IP solo tras activar la opción. Se guarda la preferencia local me-instagram-v1. Validar con asesoría la retención, la política y las condiciones del proveedor. La conexión real a Behold no se pudo validar por falta de DNS. Se probó la lógica en Node con datos simulados. Faltan navegador real, medición de rendimiento y comparación de encuadres. No se han usado los SVG de ejemplo del ZIP como obras.

# Revisión del 20 de diciembre de 2026

## Fuentes y decisiones

Se trabajó con la copia local de ibanezm/Manos-Expertas, la portada guardada de Canala con sus recursos y las cuatro páginas del análisis de Canala Studio del 15 de diciembre. El remoto no pudo actualizarse. El informe usa una rúbrica de SEO, búsqueda con IA, conversión y contenido. Sus notas y proyecciones comerciales son juicios del estudio. No son resultados de Lighthouse ni estimaciones propias.

| Hallazgo | Implementación y límites |
|---|---|
| Portada única de 11,4 MB según Canala, fotos de 6 y 2,9 MB | WebP local, dos tamaños, dimensiones reservadas, carga diferida salvo elementos iniciales, prioridad de la primera foto. Sin feed, Tailwind ni fuentes remotas. |
| H1 de marca y CTA ambiguo | El titular identifica el trabajo y los recintos. Los accesos principales llevan a presupuesto y proyectos. Teléfono, WhatsApp y presupuesto quedan al alcance del pulgar en móvil. |
| Tres públicos en una sola URL | Páginas de industria y pisos epóxicos, locales y oficinas, casas y departamentos. Contacto con categoría preseleccionada. Cobertura basada en las comunas del sitio original. |
| Trabajo por etapas poco visible | Propuesta en portada, cuatro etapas y guía de continuidad condicionada a accesos, aislamiento y secado. Se evita asegurar apertura permanente, precio gratuito o plazos estándar. |
| Carruseles, fotos y confianza | Galería de 14 imágenes filtrables, visor manual con flechas y gestos. Se prioriza el control del visitante sobre el avance automático y el paralaje. Se conservan las secciones de servicio, anclas, dirección, testimonios y contacto. Se eligió @manos_expertas_spa, coincidente en la sección original y Canala, frente al perfil distinto del pie anterior. |
| Título y descripción extensos, falta de FAQ y archivos de rastreo | Metadatos y canonical por URL, enlaces cruzados, sitemap, robots, entidad de empresa, servicios y FAQ visible con JSON-LD en portada. Sin promesa de resultados enriquecidos. Se omitió llms.txt al ser opcional y carecer de un beneficio SEO establecido. |
| Favicon genérico y ubicación en Maps | Icono extraído de la M del logotipo. Falta verificar dirección y corregir el pin desde el Perfil de Empresa. |
| Widget Behold y falta de consentimiento | Instagram como enlace, sin precarga. Formspree original, teléfono opcional, consentimiento explícito, aviso de proveedor, política de privacidad en borrador y canales alternativos. |

La descarga contenía únicamente un HTML. Sus enlaces internos y varias rutas srcset apuntaban a archivos ausentes. Se reconstruyeron las páginas y se adaptaron el tríptico, los bloques fotográficos alternados, navegación, pie, estilos de 1080, 960 y 640 px y la lógica del plano de pintura. Las fuentes PT Sans Narrow y M PLUS 2 estaban declaradas sin binarios. Se usaron tipografías locales de sistema. Validar derechos de uso del diseño, recursos y fotos antes de publicar.

## Privacidad y revisión pendiente

La fecha de diciembre de 2026 del PDF difiere de la postergación al 15 de octubre de 2027 informada por la [Cámara de Diputadas y Diputados](https://www.camara.cl/cms/2026/11/20/datos-personales-combustibles-y-sala-cuna-en-los-temas-despachados-por-la-camara/). Se tomó esa fecha para planificar. Verificar texto promulgado y vigencia consolidada antes del lanzamiento. Revisar la [Ley 19.628](https://www.bcn.cl/leychile/navegar?idNorma=141599), en particular autorización, finalidad, revocación y derechos, y la [Ley 21.719](https://www.bcn.cl/leychile/Navegar?idNorma=1209272). No se certifica cumplimiento.

La página no programa cookies ni analítica. El alojamiento puede registrar IP. Formspree recibe los campos y la aceptación al enviar. El correo y el proveedor pueden conservar copias. Instagram y WhatsApp reciben la conexión al seguir el enlace. La calculadora agrega medidas a la URL solo al solicitarlo. El formulario no copia datos personales a WhatsApp. No se inspeccionaron las cuentas de proveedores.

Antes de publicar, validar identidad del responsable, responsable interno, bases jurídicas, registro y retiro de autorización, acceso a buzones, transferencias internacionales, contratos, plazos reales de retención y borrado, medidas de seguridad, incidentes, respuesta a titulares y tratamiento de fotos. Revisar la política con asesoría jurídica y sustituir el borrador aprobado.

## Material pendiente del propietario

- Tres a cinco fichas verificadas de obra con autorización para identificar al cliente, comuna, m², plazo y alcance. Clientes, rubros y logos con permiso.
- Tres a cinco reseñas de Google atribuibles. Ratificar los testimonios actuales y las autorizaciones de imagen.
- Fotos del equipo trabajando, antes y después del mismo lugar y video de 15 a 30 segundos de obra por etapas o piso epóxico.
- RUT, inicio de actividades, horarios, domicilio y pin, Instagram definitivo, condiciones de visita, gratuidad y entregables del presupuesto. Confirmar destinatario de Formspree y plazos de conservación.

## Verificaciones

Pasaron la regeneración, revisión de nueve HTML y sus enlaces internos y anclas, estructura de etiquetas, controles etiquetados, identificadores, canonical, sitemap, JSON-LD, existencia de imágenes y variantes, scripts y CSS. Se validó la estructura de los 52 WebP con webpinfo. La suma local de portada con las imágenes grandes únicas, CSS, JS y favicon es aproximadamente 0,77 MB sin compresión HTTP. La cifra de Canala usa otra metodología. No se calculó un porcentaje de mejora ni se midieron LCP, INP o CLS.

Node verificó sintaxis y ejecutó pruebas con elementos y red simulados para menú, Escape, filtro, flechas, cierre del visor, selección de servicio, respuesta HTTP fallida y exitosa y cálculo con y sin cielo. No se hizo ningún envío real.

Chrome falló al iniciar por un símbolo ausente de VideoToolbox. Firefox headless terminó con código 134. Lighthouse no estaba instalado. Quedan sin ejecutar render real, consola, carga por red, teclado físico, lector de pantalla, contraste visual, WhatsApp, llamada, Instagram y entrega Formspree. Ejecutar tests/responsive.html en HTTP local y revisar 320, 390, 768, 1024 y 1440 px, zoom 200 %, orientación horizontal, foco al abrir y cerrar, gestos, teclado móvil y mensajes de error. Medir Lighthouse móvil y escritorio y validar resultados enriquecidos en ensayo. Verificar que la red inicial solo contacte al origen.
