// Routes on both hostnames. Origin remains GitHub Pages.
const base = 'https://www.manos-expertas.cl';
const missing = `# 404 — Página no encontrada

La dirección solicitada no corresponde a una página disponible de Manos Expertas.

Consulta la [guía de servicios](${base}/llms.txt) o el [mapa del sitio](${base}/sitemap.xml).
`;

function negotiate(accept) {
  const types = new Map();
  for (const range of (accept || '*/*').toLowerCase().split(',')) {
    const [type, ...params] = range.split(';').map(s => s.trim());
    const q = params.find(p => /^q\s*=/.test(p));
    const weight = q ? Number(q.split('=')[1]) : 1;
    if (weight >= 0 && weight <= 1) types.set(type, Math.max(weight, types.get(type) || 0));
  }
  const fallback = types.get('text/*') ?? types.get('*/*') ?? 0;
  const md = types.get('text/markdown') ?? fallback;
  const html = types.get('text/html') ?? fallback;
  if (!md && !html) return 'none';
  return md > html || (md === html && types.has('text/markdown')) ? 'md' : 'html';
}

function reply(request, body, status, type='text/markdown') {
  return new Response(request.method === 'HEAD' ? null : body, {
    status, headers: {'Content-Type': type+'; charset=utf-8', Vary:'Accept', 'Cache-Control':'no-store'}
  });
}

export async function handle(request, origin = fetch) {
  if (!['GET','HEAD'].includes(request.method)) return origin(request);
  const url = new URL(request.url);
  const home = ['/', '/index.html'].includes(url.pathname);
  const accept = request.headers.get('Accept');
  const format = negotiate(accept);
  if (home && format === 'none') return reply(request, 'Available: text/html, text/markdown', 406, 'text/plain');
  if (home && format === 'md') {
    // The published guide is Markdown and includes every main service and contact link.
    const guide = await origin(new Request(base+'/llms.txt'));
    const content = guide.ok ? await guide.text() : '';
    if (!content.startsWith('# Manos Expertas')) return reply(request, 'Service unavailable', 503, 'text/plain');
    return reply(request, content, 200);
  }
  const upstream = await origin(request);
  if (upstream.status === 404 && format === 'md') return reply(request, missing, 404);
  if (!home && upstream.status !== 404) return upstream;
  const response = new Response(upstream.body, upstream);
  const vary = (response.headers.get('Vary') || '').toLowerCase().split(/,\s*/);
  if (!vary.includes('*') && !vary.includes('accept')) response.headers.append('Vary', 'Accept');
  return response;
}

export default {fetch: request => handle(request)};
