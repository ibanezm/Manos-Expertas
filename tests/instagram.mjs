import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const grid={children:[1,2,3,4,5,6],replaceChildren(...items){this.children=items}};
const input={}, status={};
const nodes={'#ig-switch':input,'.social-grid':grid,'[role=status]':status,'.ig-options':{}};
const document={
  querySelector(){return {querySelector:key=>nodes[key]}},
  createElement(){return {append(node){this.firstChild=node},async decode(){}}}
};
const storage=new Map();
const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
let requests=0;
const post={permalink:'https://www.instagram.com/p/test/',sizes:{medium:{mediaUrl:'https://behold.pictures/test.webp'}}};
const feed={username:'manos_expertas_spa',posts:[post]};
const fetch=async()=>{requests++;return {ok:true,json:async()=>feed}};
const script=readFileSync('instagram.js','utf8');
const run=()=>vm.runInNewContext(script,{document,localStorage,fetch,window:{},URL,AbortController,setTimeout,clearTimeout});
const tick=()=>new Promise(resolve=>setImmediate(resolve));
run();
assert.equal(requests,0);
input.checked=true;
input.onchange();
await tick();
assert.equal(grid.children[0].href,post.permalink);
grid.children=[1,2,3,4,5,6]; // Nueva carga del HTML original
run();
await tick();
assert.equal(requests,2);
input.checked=false;
input.onchange();
assert.equal(storage.size,0);
assert.equal(grid.children.length,6);
post.permalink='https://other.example/';
input.checked=true;
input.onchange();
await tick();
assert.equal(grid.children.length,6);
assert.match(status.textContent,/No se pudo actualizar/);
console.log('OK consentimiento, carga, actualización, revocación y origen no admitido');
