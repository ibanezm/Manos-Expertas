/* Manos Expertas · comportamiento del sitio. Sin terceros ni cookies. */
(function () {
  'use strict';
  var doc = document;
  doc.documentElement.classList.add('js');
  var FONO = '56984251879';
  var SALUDO = 'Hola Manos Expertas, ';

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  // window.open con noopener devuelve null y duplica la navegación: se abre con un enlace temporal.
  function abrir(url, nueva) {
    var a = doc.createElement('a');
    a.href = url;
    if (nueva) { a.target = '_blank'; a.rel = 'noopener'; }
    doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
  }
  function whatsapp(texto) { abrir('https://api.whatsapp.com/send?phone=' + FONO + '&text=' + encodeURIComponent(texto), true); }
  /* calculadora de superficie: desplegado de los cuatro muros (+ cielo) con cotas */
  var calc = $('#calc'), lienzo = $('#calc-svg');
  if (calc && lienzo) {
    var NS = 'http://www.w3.org/2000/svg';
    var PUERTA = 0.9 * 2.0, VENTANA = 1.5, REND = 10, GALON = 3.785;
    var num = function (n, d) { return n.toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d }); };
    var leer = function (id, min, max, def) {
      var v = parseFloat(String($(id).value).replace(',', '.'));
      if (!isFinite(v)) { v = def; }
      return Math.min(max, Math.max(min, v));
    };
    var el = function (tag, at, txt) {
      var e = doc.createElementNS(NS, tag);
      Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); });
      if (txt) { e.textContent = txt; }
      lienzo.appendChild(e); return e;
    };
    var estado = {};
    var dibujar = function () {
      calc.hidden = false;
      var valid = calc.checkValidity();
      $("#calc-enviar").disabled = !valid;
      $(".res").hidden = lienzo.hidden = !valid;
      lienzo.toggleAttribute("hidden", !valid);
      if (!valid) { $("#r-galones").textContent = "Revisa las medidas ingresadas."; return; }
      var L = leer('#c-largo', 1, 80, 4), W = leer('#c-ancho', 1, 80, 3.5), H = leer('#c-alto', 2, 12, 2.4);
      var P = Math.round(leer('#c-puertas', 0, 20, 1)), V = Math.round(leer('#c-ventanas', 0, 40, 1));
      var cielo = $('#c-cielo').checked, manos = parseInt($('#c-manos').value, 10) || 2;
      var VW = 720, pad = 34;
      var per = 2 * (L + W);
      var altoM = H + (cielo ? W : 0);
      var s = Math.min((VW - 2 * pad) / per, 300 / altoM);
      var VH = Math.round(altoM * s + 2 * pad + 26);
      lienzo.setAttribute('viewBox', '0 0 ' + VW + ' ' + VH);
      var x0 = (VW - per * s) / 2;
      var yBase = pad + altoM * s;
      while (lienzo.firstChild) { lienzo.removeChild(lienzo.firstChild); }
      var muros = [['A', L], ['B', W], ['C', L], ['D', W]];
      var x = x0;
      var txt = { fill: '#0F2B3B', 'font-family': 'PT Sans Narrow, Arial Narrow, sans-serif', 'font-weight': 700, 'font-size': 15, 'text-anchor': 'middle' };
      // reparto de puertas y ventanas: puertas en A y C, ventanas en B y D (aprox.)
      var reparto = function (n, a, b) { return [Math.ceil(n / 2), Math.floor(n / 2)]; };
      var pu = reparto(P), ve = reparto(V);
      var vanos = { A: { p: pu[0], v: 0 }, B: { p: 0, v: ve[0] }, C: { p: pu[1], v: 0 }, D: { p: 0, v: ve[1] } };
      muros.forEach(function (m) {
        var w = m[1] * s, h = H * s, top = yBase - h;
        el('rect', { x: x, y: top, width: w, height: h, fill: '#FFFFFF', stroke: '#18425A', 'stroke-width': 1.6 });
        var vn = vanos[m[0]];
        var huecos = vn.p + vn.v;
        if (huecos) {
          var paso = w / (huecos + 1);
          for (var i = 0; i < huecos; i++) {
            var cx = x + paso * (i + 1);
            if (i < vn.p) {
              var pw = Math.min(0.9 * s, paso * 0.8), ph = Math.min(2.0, H - 0.1) * s;
              el('rect', { x: cx - pw / 2, y: yBase - ph, width: pw, height: ph, fill: '#EEF2F4', stroke: '#18425A', 'stroke-width': 1.2 });
            } else {
              var vw = Math.min(1.2 * s, paso * 0.8), vh = Math.min(1.25, H * 0.45) * s;
              el('rect', { x: cx - vw / 2, y: top + h * 0.28, width: vw, height: vh, fill: '#DCE8EF', stroke: '#18425A', 'stroke-width': 1.2 });
            }
          }
        }
        // franja de pintura (la "línea de corte")
        el('rect', { x: x, y: top, width: w, height: 4, fill: '#E45412' });
        el('text', Object.assign({ x: x + w / 2, y: yBase + 18 }, txt), 'Muro ' + m[0] + ' · ' + num(m[1], 1) + ' m');
        if (m[0] === 'A' && cielo) {
          el('rect', { x: x, y: top - W * s, width: w, height: W * s, fill: '#F6F8F9', stroke: '#18425A', 'stroke-width': 1.2, 'stroke-dasharray': '5 4' });
          el('text', Object.assign({ x: x + w / 2, y: top - W * s / 2 + 5 }, txt), 'Cielo ' + num(L * W, 1) + ' m²');
        }
        x += w;
      });
      // cota de altura
      var xl = x0 - 14;
      el('line', { x1: xl, y1: yBase, x2: xl, y2: yBase - H * s, stroke: '#C9480B', 'stroke-width': 1.2 });
      el('text', Object.assign({}, txt, { x: xl - 6, y: yBase - H * s / 2, fill: '#C9480B', transform: 'rotate(-90 ' + (xl - 6) + ' ' + (yBase - H * s / 2) + ')' }), 'Alto ' + num(H, 2) + ' m');
      var bruto = per * H, desc = P * PUERTA + V * VENTANA;
      var mur = Math.max(0, bruto - desc), cie = cielo ? L * W : 0, tot = mur + cie;
      var litros = tot * manos / REND, gal = litros / GALON;
      $('#r-muros').textContent = num(mur, 1) + ' m²';
      $('#r-cielo').textContent = cielo ? num(cie, 1) + ' m²' : 'No incluido';
      $('#r-total').textContent = num(tot, 1) + ' m²';
      $('#r-pintura').textContent = num(litros, 0) + ' L';
      $('#r-galones').textContent = '≈ ' + num(Math.ceil(gal * 2) / 2, 1) + ' galones para ' + manos + (manos === 1 ? ' mano' : ' manos');
      estado = { L: L, W: W, H: H, P: P, V: V, mur: mur, cie: cie, tot: tot, manos: manos, litros: litros };
    };
    $$('input, select', calc).forEach(function (c) { c.addEventListener('input', dibujar); c.addEventListener('change', dibujar); });
    calc.addEventListener('submit', function (e) { e.preventDefault(); });
    dibujar();
    $('#calc-enviar').addEventListener('click', function () {
      var t = SALUDO + 'quiero un presupuesto de pintura.\n\n' +
        'Recinto: ' + $('#c-tipo').value + '\n' +
        'Medidas aprox.: ' + num(estado.L, 1) + ' × ' + num(estado.W, 1) + ' m, alto ' + num(estado.H, 2) + ' m\n' +
        'Puertas: ' + estado.P + ' · Ventanas: ' + estado.V + '\n' +
        'Superficie aprox.: ' + num(estado.tot, 1) + ' m² (muros ' + num(estado.mur, 1) + (estado.cie ? ' + cielo ' + num(estado.cie, 1) : '') + ')\n' +
        'Manos: ' + estado.manos;
      whatsapp(t);
    });
  }
})();
