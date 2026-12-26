"""Comprobaciones locales sin red."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json, re, xml.etree.ElementTree as ET

class Check(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.ids, self.stack, self.images = set(), [], set()
        self.links = []
        self.html = page.read_text()
        if page.name == 'index.html' and page.parent != Path('.'):
            self.html = self.html.replace('../', '')
        self.feed(self.html)
        assert not self.stack
        assert self.html.count('<h1>') == 1
        assert self.html.count('<title>') == self.html.count('name="description"') == 1
        assert 'POR CONFIRMAR' not in self.html and 'pages.dev' not in self.html
        for script in re.findall(r'<script type="application/ld\+json">(.*?)</script>',self.html):
            assert json.loads(script)['@graph'][0]['telephone']=='+56984251879'
        assert 'href="tel:+56984251879"' in self.html and 'mailto:contacto@manos-expertas.cl' in self.html
        assert 'phone=56984251879' in self.html

    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag not in 'meta img link input br hr source'.split():
            self.stack.append(tag)
        if 'id' in a:
            assert a['id'] not in self.ids
            self.ids.add(a['id'])
        if tag=='a':
            self.links.append(urlsplit(a['href']))
        if tag=='link' and a['rel']=='canonical':
            self.canonical=a['href']
        if tag=='link' and a['rel']!='canonical':
            assert Path(urlsplit(a['href']).path).is_file()
        if tag=='script' and 'src' in a:
            if a['src']=='https://cdn.featurable.com/widget/v2/embed.js':
                assert 'defer' in a
            else:
                assert not urlsplit(a['src']).netloc and Path(urlsplit(a['src']).path).is_file()
        if tag=='img':
            if 'data-full' in a:
                assert Path(a['data-full']).is_file()
            assert 'alt' in a
            if 'src' in a:
                assert a['width'] and a['height'] and a['sizes']
                self.images.add(a['src'])
                for item in a['srcset'].split(','):
                    assert Path(item.split()[0]).is_file(), item
        if tag in ('input','select','textarea'):
            assert 'label' in self.stack
        if a.get('name')=='consentimiento':
            assert 'required' in a and 'checked' not in a
        if tag=='form' and a.get('class')=='form':
            assert a['action']=='https://formspree.io/f/xkorokqo' and a['method']=='post'

    def handle_endtag(self,tag):
        assert self.stack.pop()==tag,tag

pages={p.name:Check(p) for p in Path('.').glob('*.html')}
pages['contact/'] = Check(Path('contact/index.html'))
assert len(pages)==11
assert {p.canonical for p in pages.values()}=={n.text for n in ET.parse('sitemap.xml').findall('.//{*}loc')}
for alias, source in [('about','empresa'),('privacy','privacidad')]:
    copy = Check(Path(alias, 'index.html'))
    assert copy.html == pages[source+'.html'].html
    pages[alias+'/'] = copy
for name,p in pages.items():
    if name.endswith('/'):
        main = p.html.split('<main')[1].split('</main>')[0]
        assert len(' '.join(re.sub('<[^>]*>', '', main).split())) >= 500
    company = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',p.html)[1])['@graph'][0]
    assert 'HousePainter' in company['@type'] and company['description'].strip()
    for link in p.links:
        if not link.scheme:
            dest=pages[link.path or name]
            assert not link.fragment or link.fragment in dest.ids,link
    print(name,len(p.links),'enlaces',len(p.images),'imágenes únicas')
home=pages['index.html']
print('Bytes de portada con src base (sin srcset ni Instagram)',sum(Path(f).stat().st_size for f in home.images|{'style.css','script.js','instagram.js','index.html','img/favicon.png'}))

for page in pages.values():
    assert 'manos_expertas_spa' not in page.html
    assert 'https://www.instagram.com/manosexpertas_chile/' in page.html
assert home.html.count('class="frente-fotos"') == 3
css=Path('style.css').read_text()
assert '.frente:nth-child(even) .frente-fotos { order: 2; }' in css
assert not re.search(r'\.frente-fotos[^{}]*\{[^}]*position:\s*absolute',css)

for name,page in pages.items():
    expected = int(name in ('index.html','empresa.html','about/','proyectos.html'))
    assert page.html.count('https://cdn.featurable.com/widget/v2/embed.js') == expected
    assert page.html.count('id="featurable-462d477e-86ac-4ae2-a5a1-1a51bca47c3b" data-featurable-async data-location-code="es"') == expected

for name in ('index.html','empresa.html','about/'):
    strip = pages[name].html.split('class="marcas-cinta">')[1].split('</div>')[0]
    first, copy, _ = strip.split('</ul>')
    assert first.split('<ul>')[1] == copy.split('<ul aria-hidden="true">')[1]
    assert len(set(re.findall(r'src="img/clientes/([^"]+)"', first))) == 8
for page in pages.values():
    assert 'agenda.html">Agendar reunión' in page.html
booking = pages['agenda.html'].html
assert 'Videollamada por Zoom' in booking
assert 'zoom.us/j/' not in booking
assert ('id="cita"' in booking) != ('reserva-directa' in booking)
booking_url = json.loads(Path('src/empresa.json').read_text()).get('booking_url', '')
if 'manosexpertas.zohobookings.com/portal-embed' in booking_url:
    assert re.fullmatch(r'https://manosexpertas\.zohobookings\.com/portal-embed#/[0-9]+', booking_url)
    assert booking.count('<iframe ') == 1 and f'src="{booking_url}"' in booking
    assert f'href="{booking_url}"' in booking
    assert 'agenda.js?' not in booking and 'Bookings.buttonModal' not in booking
    assert 'Zoho Bookings' in pages['privacy/'].html
