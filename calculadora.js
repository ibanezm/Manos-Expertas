'use strict';
(() => {
  const $ = id => document.querySelector('#' + id);
  const form = $('calc');
  const field = key => $('c-' + key);
  const number = key => Number(field(key).value);
  const fmt = value => value.toLocaleString('es-CL', {maximumFractionDigits: 2});
  const area = value => fmt(value) + ' m²';
  const liters = value => fmt(Math.ceil(value * 100 - 1e-8) / 100) + ' L';

  // Vista axonométrica de un recinto. Se limita la proporción para mantener legibles las cotas.
  function draw(l, w, h, walls, ceiling) {
    const diagram = $('calc-svg');
    const x = 246 * l / (l+w) + 38;
    const y = 322 - x;
    const z = Math.min(90, 38 + 50 * h / Math.max(l,w));
    const left = 210 - (x+y)/2;
    const back = left + x;
    const right = left + x + y;
    const front = left + y;
    const top = 129;
    const dx = x * .22, dy = y * .22;
    const a = [left,top-dy], b = [back,top-dx-dy], c = [right,top-dx], d = [front,top];
    const shift = ([u,v], delta) => [u,v+delta];
    const poly = (points,fill) => '<polygon points="'+points.join(' ')+'" fill="'+fill+'"/>';
    const label = (u,v,text) => '<text x="'+u+'" y="'+v+'">'+text+'</text>';
    const roof = [a,b,c,d].map(p=>shift(p,-32));
    diagram.innerHTML = '<g stroke="#497287" stroke-width="1.4" stroke-linejoin="round">'+
      poly([a,b,c,d].map(p=>shift(p,z)), '#edf3f5')+
      poly([a,b,shift(b,z),shift(a,z)], walls?'#80b2c9':'#f4f6f7')+
      poly([b,c,shift(c,z),shift(b,z)], walls?'#bcdce6':'#f4f6f7')+
      (ceiling ? poly(roof,'#ffb47d') : '') + '</g>'+
      '<g fill="#102f43" font-size="15" font-weight="600" text-anchor="middle">'+
      (ceiling ? label(210,17,'Cielo · '+area(l*w)) : '')+
      label(111,251,'Ancho '+fmt(w)+' m') + label(303,251,'Largo '+fmt(l)+' m')+
      (walls ? '<text transform="translate(23 157) rotate(-90)">Alto '+fmt(h)+' m</text>' : '')+'</g>';
  }

  function update() {
    const walls = field('muros').checked, ceiling = field('cielo').checked;
    $('aberturas').hidden = $('aberturas').disabled = !walls;
    field('alto').disabled = field('manos').disabled = !walls;
    field('capas').disabled = !ceiling;
    const l=number('largo'), w=number('ancho'), h=walls?number('alto'):0;
    const count=number('cantidad'), doors=number('puertas'), windows=number('ventanas');
    const pa=number('pa'), ph=number('ph'), va=number('va'), vh=number('vh');
    for (const key of ['pa','ph']) field(key).disabled = !walls || !doors;
    for (const key of ['va','vh']) field(key).disabled = !walls || !windows;
    const discount = walls ? ((doors ? doors*pa*ph : 0)+(windows ? windows*va*vh : 0))*count : 0;
    const wallArea = walls ? 2*(l+w)*h*count-discount : 0;
    const roofArea = ceiling ? l*w*count : 0;
    let error = '';
    if (!walls && !ceiling) error = 'Selecciona muros, cielo o ambos.';
    else if (!form.checkValidity()) error = 'Revisa los campos marcados y sus límites.';
    else if (walls && (wallArea<=0 || (doors && (ph>h || pa>Math.max(l,w))) ||
        (windows && (vh>h || va>Math.max(l,w))))) error = 'Las aberturas no caben en los muros. Revisa sus medidas y cantidades.';
    $('calc-error').textContent = error;
    $('calc-result').hidden = $('calc-enviar').disabled = !!error;
    if (error) return null;

    const factor = (1 + number('margen')/100)/number('rinde');
    const wallLiters = wallArea*number('manos')*factor;
    const roofLiters = roofArea*number('capas')*factor;
    const total = wallLiters + roofLiters;
    draw(l,w,h,walls,ceiling);
    $('r-desc').textContent = area(discount);
    $('r-muros').textContent = walls ? area(wallArea)+' · '+liters(wallLiters) : 'Sin muros';
    $('r-cielo').textContent = ceiling ? area(roofArea)+' · '+liters(roofLiters) : 'Sin cielo';
    $('r-total').textContent = area(wallArea+roofArea);
    $('r-litros').textContent = liters(total);
    $('r-galones').textContent = '≈ '+fmt(total/3.785)+' gal (3,785 L por galón)';
    $('r-precio').textContent = number('precio') ? 'Costo estimado de pintura · $'+
      Math.round(Math.ceil(total*100-1e-8)/100*number('precio')).toLocaleString('es-CL')+' CLP' : '';
    return [
      'Hola Manos Expertas, quisiera cotizar pintura.',
      field('tipo').value+' · Recintos: '+count,
      'Medidas por recinto: '+fmt(l)+' × '+fmt(w)+(walls?' × '+fmt(h):'')+' m',
      walls && 'Puertas: '+doors+' · Ventanas: '+windows+' por recinto. Descuento total: '+area(discount),
      'Muros: '+$('r-muros').textContent+(walls?' · Manos: '+number('manos'):''),
      'Cielo: '+$('r-cielo').textContent+(ceiling?' · Manos: '+number('capas'):''),
      'Total: '+area(wallArea+roofArea)+' · '+liters(total)+' con '+number('margen')+'% de reserva a '+fmt(number('rinde'))+' m²/L'
    ].filter(Boolean).join('\n');
  }
  form.hidden = false;
  form.addEventListener('input',update);
  form.addEventListener('reset',()=>setTimeout(update,0));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const message = update();
    if (message) window.open('https://wa.me/56984251879?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
  });
  update();
})();
