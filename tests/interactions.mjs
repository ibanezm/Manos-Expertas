// Prueba lógica con elementos simulados. No depende de servicios externos.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const elements = new Map();
function get(key) {
  if (!elements.has(key)) elements.set(key, {
    dataset:{}, value:'', classes:new Set(),
    classList: { toggle(c,on){if(on)get(key).classes.add(c);else get(key).classes.delete(c)},
      contains(c){return get(key).classes.has(c)}, add(){} },
    setAttribute(k,v){this[k]=v}, toggleAttribute(){}, focus(){this.focused=true},
    addEventListener(k,fn){this[k]=fn}, querySelector:get, querySelectorAll:all,
    appendChild(){}, checkValidity(){return !this.invalidFields},
    closest(){return this}, showModal(){this.open=true}, close(){this.open=false}
  });
  return elements.get(key);
}
const photos=[get('A'),get('B'),get('C')];
photos.forEach((p,i)=>p.dataset={cat:i===1?'res':'ind',cap:String(i)});
const filter=get('industrial');
filter.value='ind';
function all(q){
  return ({'.zoom':photos,'.filtro':[filter],'input, select':[get('#c-largo')]})[q]||[];
}
const document=get('document');
document.documentElement=get('html');
document.createElementNS=()=>get('svg');
const form=get('form.form');
form.elements={tipo:{},mensaje:{value:'Pintura'}};
form.reset=()=>{form.didReset=true};
let ok=false;
const env=vm.createContext({document, URLSearchParams,location:{search:'?tipo=Industrial'},
  FormData:class {},setTimeout,clearTimeout,AbortController,fetch:async()=>({ok})});
vm.runInContext(readFileSync('script.js','utf8'),env);
const toggle=get('#menu-btn');
toggle.onclick();
assert.equal(toggle['aria-expanded'],'true');
document.keydown({key:'Escape'});
assert.equal(toggle['aria-expanded'],'false');
assert(toggle.focused);
filter.onclick();
assert(photos[1].hidden);
photos[0].onclick();
get('#visor').onkeydown({key:'ArrowRight'});
assert.equal(get('img').alt,'2');
get('.visor-x').onclick();
assert(!get('#visor').open);
assert.equal(form.elements.tipo.value,'Industrial');
await form.onsubmit({preventDefault(){}});
assert(!form.didReset && !get('button').disabled);
ok=true;
await form.onsubmit({preventDefault(){}});
assert(form.didReset);
const html = readFileSync('src/calculadora.html','utf8');
for (const [tag,id] of html.matchAll(/<input[^>]*id="([^"]+)"[^>]*>/g)) {
  get('#'+id).value=tag.match(/value="([^"]+)"/)?.[1]||'';
  get('#'+id).checked=tag.includes('checked');
}
get('#c-manos').value=get('#c-capas').value='2';
const calc=get('#calc');
let outbound='';
env.window={open(url){outbound=decodeURIComponent(url)}};
vm.runInContext(readFileSync('calculadora.js','utf8'),env);
assert.equal(get('#r-total').textContent,'46,7 m²');
assert.equal(get('#r-litros').textContent,'10,28 L');
assert.match(get('#calc-svg').innerHTML, /Largo 4 m/);
assert.match(get('#calc-svg').innerHTML, /Ancho 3,5 m/);
assert.match(get('#calc-svg').innerHTML, /Altura de los muros: 2,4 m/);
assert.match(get('#supuestos').textContent, /2 manos/);
get('#c-cielo').checked=false;
calc.input();
assert.equal(get('#r-total').textContent,'32,7 m²');
get('#c-muros').checked=false;
calc.input();
assert(get('#calc-enviar').disabled);
get('#c-cielo').checked=true;
get('#c-cantidad').value='2';
get('#c-precio').value='12345';
calc.input();
assert.equal(get('#r-total').textContent,'28 m²');
assert(get('#altura-campo').hidden && get('#aberturas').hidden);
assert.match(get('#calc-svg').innerHTML, /Solo cielo/);
assert.equal(get('#r-litros').textContent,'6,16 L');
assert.match(get('#r-precio').textContent,/76.045/);
calc.submit({preventDefault(){}});
assert(outbound.includes('Cielo: 28 m²') && !outbound.includes('12345'));
get('#c-muros').checked=true;
get('#c-puertas').value='40';
calc.input();
assert(get('#calc-enviar').disabled);
get('#c-puertas').value='1';
calc.invalidFields=true;
calc.input();
assert(get('#calc-enviar').disabled);
console.log('OK menú, visor, formulario, cielo, muros, precio, reserva, recintos, validación y WhatsApp simulado');
