'use strict';
function diasLaborales(now) {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now);
  const {year,month,day} = Object.fromEntries(parts.map(p=>[p.type,Number(p.value)]));
  const date = new Date(Date.UTC(year,month-1,day,12));
  const dates = [];
  while (dates.length < 7) {
    date.setUTCDate(date.getUTCDate()+1);
    if (date.getUTCDay()%6) dates.push(new Date(date));
  }
  return dates;
}

function iniciarAgenda() {
  const el = id=>document.getElementById(id);
  const form = el('cita');
  let day, hour;
  const notice=el('aviso');
  const review=el('revision');
  function clearDraft() {
    review.hidden=true;
    el('solicitar').hidden=false;
    notice.textContent='';
    el('texto-cita').value='';
    for (const id of ['pedir-wa','pedir-email']) el(id).removeAttribute('href');
  }
  form.oninput=clearDraft;
  const format = (date,opts)=>date.toLocaleDateString('es-CL',{timeZone:'America/Santiago',...opts});
  const dates = diasLaborales(new Date());
  const times = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','14:30','15:00','15:30','16:00','16:30','17:00','17:30'];
  function add(group,html,label,select) {
    const button = document.createElement('button');
    button.type='button';
    button.innerHTML=html;
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-pressed','false');
    button.onclick=()=>{
      for(const other of group.children) other.setAttribute('aria-pressed',String(other===button));
      clearDraft();
      select();
    };
    group.appendChild(button);
  }
  for(const date of dates) {
    const full = format(date,{dateStyle:'full'});
    const short = format(date,{weekday:'short'})+'<strong>'+date.getUTCDate()+'</strong>'+format(date,{month:'short'});
    add(el('dias'),short,full,()=>{
      day=date; hour=null;
      el('fecha').textContent=full;
      el('detalle').hidden=true;
      for(const hour of el('horas').children) hour.setAttribute('aria-pressed','false');
    });
  }
  for(const time of times) {
    add(el('horas'),time,time,()=>{
      hour=time;
      el('elegido').textContent=el('fecha').textContent+' · '+time+' h';
      el('detalle').hidden=false;
    });
  }
  function stillValid() {
    if (hour && day >= diasLaborales(new Date())[0]) return true;
    clearDraft();
    notice.textContent='Recarga la página y elige una nueva fecha.';
    return false;
  }
  form.onsubmit=event=>{
    event.preventDefault();
    if (!hour || el('detalle').hidden || !form.reportValidity() || !stillValid()) return;
    const data=new FormData(form);
    const slot=el('elegido').textContent+' (Santiago de Chile)';
    const text=[
      'Hola, quisiera solicitar una videollamada por Zoom de 30 minutos.',
      'Horario propuesto: '+slot,
      'Nombre: '+data.get('nombre').trim(),
      'Correo: '+data.get('email').trim(),
      data.get('telefono').trim() && 'Teléfono: '+data.get('telefono').trim(),
      data.get('proyecto').trim() && 'Proyecto: '+data.get('proyecto').trim(),
      'Quedo pendiente de la confirmación y del enlace de Zoom.'
    ].filter(Boolean).join('\r\n');
    el('texto-cita').value=text;
    el('pedir-wa').href='https://wa.me/56984251879?text='+encodeURIComponent(text);
    el('pedir-email').href='mailto:contacto@manos-expertas.cl?subject='+
      encodeURIComponent('Solicitud de reunión por Zoom · '+slot)+'&body='+encodeURIComponent(text);
    el('solicitar').hidden=true;
    review.hidden=false;
    review.scrollIntoView({block:'nearest'});
    el('pedir-wa').focus();
  };
  for (const id of ['pedir-wa','pedir-email']) {
    el(id).onclick=event=>{ if (!stillValid()) event.preventDefault(); };
  }
  el('copiar-cita').onclick=async()=>{
    if (!stillValid()) return;
    const field=el('texto-cita');
    try {
      await navigator.clipboard.writeText(field.value);
      notice.textContent='Mensaje copiado. Pégalo en tu correo o WhatsApp y envíalo.';
    } catch {
      field.select();
      notice.textContent='Texto seleccionado. Usa la opción Copiar de tu dispositivo.';
    }
  };
  form.hidden=false;
  el('dias').firstElementChild.click();
}
if (typeof document!=='undefined') iniciarAgenda();
