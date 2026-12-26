"""Genera HTML estático sin dependencias externas."""
from pathlib import Path
from html import escape
import re
import hashlib
from urllib.parse import urlsplit
import json

src = Path('src')
base = 'https://www.manos-expertas.cl/'
data = json.loads((src/'contenido.json').read_text())
company = json.loads((src/'empresa.json').read_text())
company.update({'@type':['HousePainter','GeneralContractor'], '@id':base+'#empresa',
                'logo':base+'img/logo-manos-expertas.webp'})
urls = []
css_version = hashlib.sha256(Path('style.css').read_bytes()).hexdigest()[:10]

def part(name):
    return (src/(name+'.html')).read_text()

def dimensions(path):
    buf = Path(path).read_bytes()
    if buf[12:16] == b'VP8X':
        w,h = [int.from_bytes(buf[n:n+3],'little')+1 for n in (24,27)]
    elif buf[12:16] == b'VP8L':
        bits = int.from_bytes(buf[21:25],'little')
        w,h = (bits & 16383)+1, ((bits>>14)&16383)+1
    else:
        w,h = [int.from_bytes(buf[n:n+2],'little') for n in (26,28)]
    return w,h

def image(match):
    tag, path = match[0], match[1]
    if 'srcset="' in tag:
        return tag
    w,h = dimensions(path)
    small = path.replace('-800','').replace('.webp','-360.webp')
    sizes = '172px' if 'logo-' in path else '(max-width: 640px) 95vw, 52vw'
    if 'loading="eager"' in tag:
        sizes = '(max-width: 640px) 43vw, (max-width: 1080px) 36vw, 420px'
    if "data-thumb" in tag:
        sizes = '(max-width: 960px) 48vw, 290px'
    if 'data-social' in tag:
        sizes = '(max-width: 960px) 32vw, 220px'
    hd = path.replace('-800.webp','-hd.webp')
    candidates = f'{small} 360w, {path} {w}w'
    if hd != path and Path(hd).exists():
        candidates += f', {hd} {dimensions(hd)[0]}w'
        if 'data-thumb' in tag:
            tag = tag[:-1]+f' data-full="{hd}">'
    tag = tag.replace(' data-social','')
    tag = re.sub(r' (width|height)="[^"]+"| data-thumb','',tag)
    return tag[:-1]+f' width="{w}" height="{h}" srcset="{candidates}" sizes="{sizes}">'

# Only a public scheduling page belongs here. Never publish personal meeting links.
booking_url = company.pop('booking_url', '').strip()
def agenda():
    html = part('agenda')
    if not booking_url:
        return html
    url = urlsplit(booking_url)
    if (url.scheme != 'https' or url.username is not None or
        not ((url.hostname or '').endswith('.zohobookings.com') or
             (url.hostname == 'scheduler.zoom.us' and url.path.strip('/')))):
        raise ValueError('Se requiere un enlace público de reservas de Zoho Bookings o Zoom Scheduler')
    link = escape(booking_url, quote=True)
    if url.hostname == 'manosexpertas.zohobookings.com' and url.path == '/portal-embed':
        if not re.fullmatch(r'/[0-9]+', url.fragment):
            raise ValueError('Falta el identificador del servicio de Zoho Bookings')
        return html.split('<div class="agenda-card">')[0]+f'''<div class="agenda-zoho">
<iframe title="Elige día y hora en Zoho Bookings" src="{link}" referrerpolicy="no-referrer"></iframe>
<p>¿No ves los horarios? <a href="{link}" class="reserva-directa" target="_blank" rel="noopener noreferrer">Abrir la agenda en otra pestaña</a> o <a href="https://wa.me/56984251879" target="_blank" rel="noopener noreferrer">consultar por WhatsApp</a>.</p>
</div></div></section>'''
    return html.split('<div class="agenda-card">')[0]+f'''<div class="agenda-card">
<h2>Elige día y hora</h2>
<a class="btn btn-naranjo reserva-directa" href="{link}" rel="noreferrer">Ver horarios disponibles</a>
</div></div></section>'''

def nested_page(html):
    # Keep fragment-only links on the current page, including the skip link.
    html = re.sub(r'((?:href|src|data-full)=")(?![a-z]+:|/|#)', r'\1../', html)
    return re.sub(r'(srcset="|, )img/', r'\1../img/', html)

def page(slug,title,desc,body,photo='',service=False,faq=False):
    filename = slug+'.html'
    url = base+('' if slug=='index' else filename)
    if slug == 'contact':
        filename, url = 'contact/index.html', base+'contact/'
    urls.append(url)
    graph = [company]
    if service:
        graph.append({'@type':'Service','name':title,'url':url,'provider':{'@id':company['@id']},
                      'areaServed':[a['name'] for a in company['areaServed']]})
    if faq:
        graph.append({'@type':'FAQPage','mainEntity':[
            {'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}}
            for q,a in data['preguntas']]})
    schema = json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False).replace('<','\\u003c')
    nav = part('header').replace(f'href="{filename}"',f'aria-current="page" href="{filename}"',1)
    footer = part('footer')
    extra = '<script defer src="instagram.js?v=behold2"></script>' if slug=='index' else ''
    if slug=='agenda' and not booking_url:
        version = hashlib.sha256(Path('agenda.js').read_bytes()).hexdigest()[:10]
        extra = f'<script defer src="agenda.js?v={version}"></script>'
    if slug=='presupuesto':
        version = hashlib.sha256(Path('calculadora.js').read_bytes()).hexdigest()[:10]
        extra = f'<script defer src="calculadora.js?v={version}"></script>'
        footer = footer[footer.index('<footer'):].replace('href="presupuesto.html"','href="#contacto"')
        footer = footer.replace('<h3>', '<h2 class="h3">').replace('</h3>', '</h2>')
    intro = f'<p class="migas"><a href="index.html">Inicio</a> / Manos Expertas</p><h1>{title}</h1><p class="bajada">{desc}</p>'
    if photo:
        cat = next((s[1] for s in data['servicios'] if s[0]==slug),'')
        body = f'''<section class="ph-foto"><div class="wrap ph-grid">
<div class="ph-tx">{intro}<div class="acciones">
<a class="btn btn-naranjo" href="presupuesto.html?tipo={cat}#contacto">Pedir presupuesto</a>
<a class="btn btn-linea-claro" href="proyectos.html">Ver obras</a></div></div>
<div class="ph-img"><img src="img/{photo}-800.webp" alt="" fetchpriority="high"></div>
</div></section>'''+body
    elif slug not in ('index','agenda'):
        body = '<section class="ph"><div class="wrap">'+intro+'</div></section>'+body
    title += ' | Manos Expertas'
    html = f'''<!doctype html>
<html lang="es-CL"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="{base}img/{photo or 'bodega-nave'}-800.webp">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="img/favicon.png">
<link rel="stylesheet" href="style.css?v={css_version}">
<script type="application/ld+json">{schema}</script>
<script defer src="script.js"></script>{extra}
</head><body>
{nav}<main id="contenido" tabindex="-1">
{body}
</main>{footer}</body></html>
'''
    if slug == 'contact':
        Path('contact').mkdir(exist_ok=True)

    html = re.sub(r'<img src="([^"]+)"[^>]*>',image,html)
    Path(filename).write_text(nested_page(html) if slug == 'contact' else html)

def optional(key,title):
    cards = ''
    for row in data[key]:
        if not row.get('publicar'):
            continue
        name,detail = escape(row['nombre']),escape(row['detalle'])
        cards += f'<article class="testi"><h3>{name}</h3><p>{detail}</p></article>'
    return f'<section class="sec wrap"><h2>{title}</h2><div class="testis">{cards}</div></section>' if cards else ''

faq = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in data['preguntas'])
contact = f'''<section class="sec"><div class="wrap split arriba">
<div><h2>Preguntas frecuentes</h2><div class="faq">{faq}</div></div>
{part("contacto")}</div></section>'''
def google_reviews():
    cards = []
    for review in data['reseñas']:
        if not review.get('publicar'):
            continue
        stars = review['estrellas']
        if stars not in range(1,6):
            raise ValueError('Puntuación de Google fuera de rango')
        cards.append(f"""<blockquote class="testi">
<p aria-label="{stars} de 5 estrellas">{'★'*stars}{'☆'*(5-stars)}</p>
<p>«{escape(review['detalle'])}»</p>
<footer><b>{escape(review['nombre'])}</b>Google Maps</footer></blockquote>""")
    if not cards:
        return part('featurable')
    return '<section id="resenas-google" class="mt"><h2>Reseñas en Google</h2><div class="testis">'+''.join(cards)+'</div></section>'

trust = part('testimonios').replace('<!-- RESEÑAS -->',google_reviews())+optional('clientes','Clientes')
gallery = part('proyectos').replace('loading="lazy"','data-thumb loading="lazy"')
logos = [
    ('francia.webp', 'Embajada de Francia en Chile', 960, 968, 112),
    ('casa-encanto.png', 'Cafetería Casa Encanto', 364, 219, 144),
    ('renovatek.webp', 'Renovatek', 474, 475, 78),
    ('ahosa.png', 'Ahosa', 500, 124, 166),
    ('la-jodita.png', 'La Jodita Hamburguesería', 328, 269, 106),
    ('cuboluz.png', 'Cuboluz', 1536, 465, 163),
    ('marambio-medina.jpg', 'Marambio &amp; Medina Abogados', 150, 150, 88),
    ('solaris.png', 'Solaris', 128, 99, 109),
]
items = ''
for file, name, width, height, size in logos:
    path = 'img/clientes/' + file
    items += (f'<li><img src="{path}" srcset="{path} {width}w" sizes="{size}px" '
              f'width="{width}" height="{height}" alt="{name}"></li>')
groups = f'<ul>{items}</ul><ul aria-hidden="true">{items}</ul>'
marcas = part('marcas').replace('<!-- LOGOS -->', groups)
home = part('inicio')+marcas+part('servicios')+part('nosotros')+gallery+part('medidas')+trust+part('instagram')+part('zonas')+contact
page('index','Pintura y remodelaciones en Santiago','Pintura y terminaciones para bodegas, locales y viviendas en Santiago, Valparaíso y O’Higgins. Consulta por obras por etapas.',home,faq=True)

photos = re.findall(r'<img [^>]+>',part('servicios'))
for i,(slug,category,title,lead,photo,h2,text,question,answer) in enumerate(data['servicios']):
    link = 'presupuesto.html#calculadora' if i==2 else 'guia-pintar-sin-cerrar.html'
    label = 'Calcular superficie' if i==2 else 'Cómo planificar la obra por etapas'
    strip = ''.join(photos[i*3:i*3+3])
    body = f'''<section class="wrap sec prosa"><h2>{h2}</h2><p>{text}</p>
<h2>{question}</h2><p>{answer}</p><a href="{link}">{label} →</a></section>
<section class="sec sec-sup"><div class="wrap"><h2>Detalles de obra</h2>
<div class="muestra">{strip}</div>
<a class="btn btn-azul" href="presupuesto.html?tipo={category}#contacto">Cotizar mi proyecto</a></div></section>'''
    page(slug,title,lead,body+part('zonas'),photo,True)

filters = '<div class="filtros" role="group" aria-label="Filtrar fotos">'
for key,label in [('all','Todas'),('ind','Industrial'),('com','Comercial'),('res','Residencial'),('det','Detalles')]:
    state = 'activo" aria-pressed="true' if key=='all' else '" aria-pressed="false'
    filters += f'<button class="filtro {state}" value="{key}">{label}</button>'
gallery = gallery.replace('</figure></div>', '</figure>'+part('archivo')+'</div>')
gallery = re.sub(r'<a class="btn btn-linea".*?</a>','',gallery)
gallery = gallery.replace('<div class="grid-fotos">',filters+'</div><div class="grid-fotos">')
page('proyectos','Obras y terminaciones','Explora proyectos industriales, comerciales y residenciales de Manos Expertas. Amplía las fotos para revisar los acabados.',gallery+optional('casos','Casos de obra')+trust)
page('empresa', 'Quiénes somos',
     'Somos Manos Expertas, una constructora con oficina en Providencia. Trabajamos con corredoras de propiedades, empresas y particulares en pintura, remodelaciones y mantención continua.',
     marcas+part('alianzas')+part('nosotros')+part('zonas')+trust, 'obra-pasillo')
page('guia-pintar-sin-cerrar','Cómo pintar por etapas sin cerrar','Una guía para organizar accesos, proteger las áreas de trabajo y evaluar la continuidad de una bodega o local durante la pintura.',part('guia'),'obra-proteccion')
page('presupuesto','Presupuesto de pintura y remodelación','Cuéntanos qué quieres renovar. Si aún no conoces las medidas, usa la calculadora de superficie para estimar la pintura.', '<div class="wrap"><a class="btn btn-azul" href="#calculadora">Ir a la calculadora</a></div>'+contact+part('calculadora'))
page('privacidad','Política de privacidad','Borrador para revisión jurídica. Conoce cómo se utilizan tus datos al solicitar un presupuesto a Manos Expertas.',part('privacidad'))
page('agenda','Agendar reunión','Solicita una videollamada de 30 minutos por Zoom con Manos Expertas.',agenda())
page('contact', 'Contacto', 'Cómo pedir un presupuesto y coordinar una visita con Manos Expertas.', part('contact'))
# Reuse the full Spanish pages and keep their existing canonical URLs.
for alias, original in [('about', 'empresa'), ('privacy', 'privacidad')]:
    Path(alias).mkdir(exist_ok=True)
    html = Path(original+'.html').read_text()
    Path(alias, 'index.html').write_text(nested_page(html))
Path('sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls)+'</urlset>\n')
Path('robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
