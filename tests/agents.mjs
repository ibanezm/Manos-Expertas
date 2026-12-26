import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {handle} from '../edge/worker.mjs';
const read = file => readFileSync(file,'utf8');
const guide = read('llms.txt');
assert.match(guide,/^# Manos Expertas SpA\n\n> .+\n\n## When to use this\n\n.+GET/);
const paths = new Set(['/','/robots.txt','/sitemap.xml','/llms.txt','/index.html','/about','/privacy','/contact']);
for (const [,link] of guide.matchAll(/^- \[.+?\]\(([^)]+)\)/gm)) {
  const url = new URL(link);
  assert.equal(url.origin,'https://www.manos-expertas.cl');
  paths.add(url.pathname);
  const html = read('.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
  if (url.hash) assert(html.includes('id="'+url.hash.slice(1)+'"'));
}
for (const [,link] of read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)) paths.add(new URL(link).pathname);
async function origin(req) {
  const path = new URL(req.url).pathname;
  const file = '.'+path+(path.endsWith('/')?'index.html':path.includes('.')?'':'/index.html');
  return existsSync(file) ? new Response(read(file),{headers:{'Content-Type':'text/html',Vary:'Accept-Encoding'}})
    : new Response('Missing',{status:404});
}
for (const host of ['manos-expertas.cl','www.manos-expertas.cl']) {
  const request = (path,Accept,method='GET') => handle(new Request('https://'+host+path,{method,headers:{Accept}}), origin);
  for (const [accept,type] of [['text/markdown','md'],['text/html','html'],['*/*','html'],
    ['text/markdown;q=0, */*','html'],['text/html, text/markdown','md'],['text/html;q=0.8,text/markdown;q=0.5','html']]) {
    const r = await request('/',accept);
    assert.equal(r.status,200);
    assert.match(r.headers.get('vary'),/\bAccept(?:,|$)/);
    assert.equal(await r.text(),type==='md'?guide:read('index.html'));
    assert.equal(r.headers.get('content-type').split(';')[0],type==='md'?'text/markdown':'text/html');
  }
  assert.equal((await request('/','application/json')).status,406);
  assert.equal(await (await request('/','text/markdown','HEAD')).text(),'');
  const error = await request('/missing','text/markdown');
  assert.equal(error.status,404);
  assert.match(error.headers.get('content-type'),/^text\/markdown/);
  assert.match(await error.text(),/404.*\n\n.{20,}[\s\S]+llms\.txt/);
  assert.equal((await request('/missing','text/html')).status,404);
  assert.equal(await (await request('/empresa.html','text/markdown')).text(),read('empresa.html'));
}
console.log('OK local negotiation, errors, guide and links');
function checkRobots(body) {
  const original = read('robots.txt').trim();
  const served = body.replaceAll('\r\n','\n').trim();
  if (served === original) return;
  assert(served.startsWith('# As a condition of accessing this web'), 'Unexpected robots prefix');
  assert(served.endsWith('\n'+original), 'Missing original crawl policy or sitemap');
  const prefix = served.slice(0,-original.length);
  let agent;
  for (const line of prefix.split('\n')) {
    const [key, value] = line.split('#')[0].split(':').map(s=>s.trim());
    if (key.toLowerCase()==='user-agent') agent=value;
    if (key.toLowerCase()==='disallow' && value) {
      console.log('Managed restriction', agent, value);
      assert(agent && agent!=='*', 'General access restricted');
    }
  }
}
const prefix = '# As a condition of accessing this website\nUser-agent: ';
checkRobots(prefix+'ExampleBot\nDisallow: /\n'+read('robots.txt'));
assert.throws(()=>checkRobots(prefix+'*\nDisallow: /\n'+read('robots.txt')));
assert.throws(()=>checkRobots(prefix+'ExampleBot'));
if (process.argv.includes('--live')) {
  let errors = 0;
  for (const host of ['www.manos-expertas.cl','manos-expertas.cl']) {
    const checks = [...paths].map(p=>[p,p.endsWith('.txt')||p.endsWith('.xml')?'*/*':'text/html']);
    const probe = '/__ora-404-probe-'+Date.now();
    checks.push(['/','text/markdown'],[probe,'text/markdown'],[probe,'text/html']);
    for (const [path,Accept] of checks) {
      try {
        const r = await fetch('https://'+host+path,{headers:{Accept},signal:AbortSignal.timeout(15000)});
        const body = await r.text(), mime = r.headers.get('content-type')||'';
        console.log(host,path,Accept,r.status,mime,r.headers.get('vary'),body.length);
        assert.equal(r.status,path===probe?404:200);
        if (Accept==='text/markdown') {
          assert.match(mime,/^text\/markdown\b/);
          assert.match(body,path===probe?/.{20,}[\s\S]*llms\.txt/:/^# Manos Expertas/);
        } else if (Accept==='text/html') {
          assert.match(mime,/^text\/html\b/);
          if (path!==probe) {
            assert(body.includes('agenda.html">Agendar reunión'));
            if (path==='/agenda.html') {
              const booking=JSON.parse(read('src/empresa.json')).booking_url;
              assert(body.includes('src="'+booking+'"') && body.includes('href="'+booking+'"'));
            }
            if (path==='/' || path==='/empresa.html') {
              const logos=new Set(Array.from(body.matchAll(/src="(img\/clientes\/[^"]+)"/g), m=>m[1]));
              assert.equal(logos.size,8);
              if (path==='/') for (const logo of logos) {
                const asset=await fetch(new URL(logo,r.url),{signal:AbortSignal.timeout(10000)});
                assert(asset.ok && asset.headers.get('content-type')?.startsWith('image/'),logo);
                assert((await asset.arrayBuffer()).byteLength>0,logo);
              }
            }
            const graph=JSON.parse(body.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
            assert(graph.some(e=>e['@type'].includes('HousePainter') && e.description));
            if (/^\/(about|contact|privacy)\/?$/.test(path)) assert(body.split('<main')[1].split('</main>')[0].replace(/<[^>]*>/g,'').trim().length>=500);
          }
        } else if (path==='/robots.txt') checkRobots(body);
        else assert.equal(body.trim(),read('.'+path).trim());
        if (path==='/' || path===probe) assert.match(r.headers.get('vary')||'',/(^|,)\s*accept\s*(,|$)/i);
      } catch (err) { errors++; console.error(host,path,err.cause?.code || err.message.slice(0,100)); }
    }
  }
  if (errors) process.exitCode=1;
}
