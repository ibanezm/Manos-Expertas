'use strict';
(() => {
  const $ = id => document.querySelector('#' + id);
  const form = $('calc');
  const field = key => $('c-' + key);
  const number = key => Number(field(key).value);
  const fmt = value => value.toLocaleString('es-CL', {maximumFractionDigits: 2});
  const area = value => fmt(value) + ' m²';
  const liters = value => fmt(Math.ceil(value * 100 - 1e-8) / 100) + ' L';

  // Planta esquemática. Se acotan las proporciones para que las medidas sean legibles.
  function draw(l, w, h, walls, ceiling) {
    const diagram = $('calc-svg');
    const width = Math.max(116, Math.min(220, 130 * l / w));
    const x = 205 - width / 2;
    const lengthText = 'Largo ' + fmt(l) + ' m';
    const widthText = 'Ancho ' + fmt(w) + ' m';
    const heightText = walls ? 'Altura de los muros: ' + fmt(h) + ' m' : '';
    diagram.setAttribute('aria-label', ['Vista desde arriba', lengthText, widthText, heightText].filter(Boolean).join('. '));
    diagram.innerHTML = `
      <rect x="${x}" y="42" width="${width}" height="100"
        fill="${ceiling ? '#fce6d5' : '#fff'}" stroke="${walls ? '#245975' : '#a9bbc5'}"
        stroke-width="${walls ? 6 : 2}" />
      <path d="M${x} 27v8m0 -4h${width}m0 -4v8 M${x-14} 42h8m-4 0v100m-4 0h8"
        fill="none" stroke="#637e8d" />
      <g text-anchor="middle" fill="#15394d" font-size="15" font-weight="500">
        <text x="205" y="21">${lengthText}</text>
        <text transform="translate(${x-22} 92) rotate(-90)">${widthText}</text>
        <text x="205" y="97" font-size="14">${ceiling ? 'Cielo' : 'Solo muros'}</text>
        <text x="180" y="172">${heightText || 'Solo cielo'}</text>
      </g>`;
  }

  function update() {
    const walls = field('muros').checked, ceiling = field('cielo').checked;
    $('aberturas').hidden = $('aberturas').disabled = !walls;
    field('alto').disabled = field('manos').disabled = !walls;
    $('altura-campo').hidden = !walls;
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
    const coats = [walls && number('manos'), ceiling && number('capas')].filter(Boolean);
    const hands = n => n === 1 ? '1 mano' : n + ' manos';
    const paint = new Set(coats).size === 1 ? hands(coats[0]) :
      hands(coats[0]) + ' en muros y ' + hands(coats[1]) + ' en cielo';
    $('supuestos').textContent = area(wallArea + roofArea) + ' en total · ' + paint +
      ' · ' + fmt(number('rinde')) + ' m²/L por mano · ' + number('margen') + '% de reserva';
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
  form.addEventListener('invalid', event => {
    const group = event.target.closest('details');
    if (group) group.open = true;
  }, true);
  form.addEventListener('reset',()=>setTimeout(update,0));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const message = update();
    if (message) window.open('https://wa.me/56984251879?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
  });
  update();
})();
