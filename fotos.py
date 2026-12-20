"""Regenera variantes de alta resolución desde las fotos originales con cwebp."""
from pathlib import Path
import subprocess

groups = {
    'comercial': 'local-pasillo local-cornisa local-ladrillo',
    'industrial': 'bodega-nave bodega-pasillo bodega-portico',
    'interiores': 'casa-living casa-doble-altura casa-ventanal casa-bano-papel casa-cocina casa-entrepiso',
    'exteriores': 'exteriores-1 puerta-madera',
    'cubiertas': 'cubiertas-1 cubiertas-2',
    'diseno': 'bano-mural'
}
photos = {'local-salon':Path('images/hero-background.jpg')}
for group, names in groups.items():
    for i, name in enumerate(names.split(),1):
        photos[name]=Path(f'images/proyectos/proyecto-{group}/foto-{i}.jpg')
for name, source in photos.items():
    width = {'casa-bano-papel':960,'casa-cocina':960,'casa-entrepiso':720,'casa-doble-altura':1195}.get(name,1200)
    if name.startswith(('local-', 'exteriores-', 'puerta-', 'bano-')):
        width=1440
    for size, quality, suffix in [(width,80,'hd'), (min(width-120,800),82,'800'), (360,82,'360')]:
        subprocess.run(['cwebp','-quiet','-q',str(quality),'-sharp_yuv','-resize',str(size),'0',
                        str(source),'-o',f'img/{name}-{suffix}.webp'],check=True)
