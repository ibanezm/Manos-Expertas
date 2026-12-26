import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const elements={};
function element(){
  return {removeAttribute(k){delete this[k]},scrollIntoView(){},focus(){},select(){this.selected=true},children:[],setAttribute(k,v){this[k]=v},appendChild(child){this.children.push(child);this.firstElementChild=this.children[0]},click(){this.onclick()}};
}
const context={document:{getElementById:id=>elements[id]??=element(),createElement:element}};
vm.runInNewContext(readFileSync('agenda.js','utf8'),context);
const {dias,horas,detalle,cita,aviso}=elements;
assert.equal(dias.children.length,7);
assert.equal(context.diasLaborales(new Date('2026-12-26T01:00:00Z'))[0].toISOString().slice(0,10),'2026-12-28');
horas.children[2].click();
assert(!detalle.hidden);
context.FormData=class extends Map {
  constructor(){super([['nombre','Prueba'],['telefono',''],['email','test@example.org'],['proyecto','Pintura & más #1']])}
};
const submit=()=>cita.onsubmit({preventDefault(){}});
cita.reportValidity=()=>false;
submit();
assert(elements.revision.hidden);
cita.reportValidity=()=>true;
submit();
const email=new URL(elements['pedir-email'].href);
const chat=new URL(elements['pedir-wa'].href);
assert.equal(email.pathname,'contacto@manos-expertas.cl');
assert.equal(chat.href.split('?')[0],'https://wa.me/56984251879');
assert.equal(chat.searchParams.get('text'),email.searchParams.get('body'));
assert.match(email.searchParams.get('body'),/Zoom.*30 minutos.*10:00.*Pintura & más #1/s);
assert(!elements.revision.hidden);
await elements['copiar-cita'].click();
assert(elements['texto-cita'].selected);
cita.oninput();
assert(elements.revision.hidden && !elements['pedir-email'].href);
submit();
dias.children[1].click();
assert(detalle.hidden && !aviso.textContent && !elements['pedir-wa'].href);
assert(horas.children.every(b=>b['aria-pressed']==='false'));
const css=readFileSync('style.css','utf8');
assert(!/^#dias button\s*\{[^}]*background/m.test(css));
assert.match(css,/button\[aria-pressed=true\].*background:var\(--azul\).*color:white/);
console.log('OK agenda, correo, WhatsApp, copia y cambio de selección');
