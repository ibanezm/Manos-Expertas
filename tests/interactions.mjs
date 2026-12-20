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
    appendChild(){}, checkValidity(){return !this.invalid},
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
vm.runInContext(readFileSync('calculadora.js','utf8'),env);
assert.equal(get('#r-total').textContent,'32,7 m²');
get('#c-cielo').checked=true;
get('#c-largo').input();
assert.equal(get('#r-total').textContent,'46,7 m²');
get('#calc').invalid=true;
get('#c-largo').input();
assert(get('#calc-enviar').disabled);
console.log('OK menú, Escape, filtros, visor, formulario simulado y cálculo');
