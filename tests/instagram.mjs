import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html = readFileSync('index.html','utf8').split('<section class="social sec"')[1].split('</section>')[0];
assert(html.includes('feed-id="jsQwVyVIfwgZnzj6XYbA"'));
assert(!html.includes('<img'));
assert(html.includes('https://www.instagram.com/manosexpertas_chile/'));
const scripts=[];
let reveal;
const widget={closest:()=>({})};
const document={
  querySelector:()=>widget,
  createElement:()=>({}),
  head:{appendChild:script=>scripts.push(script)}
};
class IntersectionObserver {
  constructor(cb){reveal=cb}
  observe(){}
  disconnect(){}
}
const code=readFileSync('instagram.js','utf8');
vm.runInNewContext(code,{document,window:{IntersectionObserver},IntersectionObserver});
reveal([{isIntersecting:false}]);
assert.equal(scripts.length,0);
reveal([{isIntersecting:true}]);
assert.equal(scripts[0].src,'https://w.behold.so/widget.js');
assert.equal(scripts[0].type,'module');
scripts[0].onerror();
assert(widget.hidden);
console.log('OK enlace, widget Behold original y activación simulada');

assert(html.includes('Síguenos en Instagram'));
assert(!html.includes('Actualizaciones de Instagram'));
assert(!html.includes('ig-switch'));
