// El navegador solo consulta Behold después de una elección explícita.
const social = document.querySelector('#instagram');
const consent = social.querySelector('#ig-switch');
const grid = social.querySelector('.social-grid');
const statusLine = social.querySelector('[role=status]');
const localPhotos = [...grid.children];
const preference = 'me-instagram-v1';
let pending;
let observer;

function postLink(post) {
  const link = new URL(post.permalink);
  const picture = new URL(post.sizes.medium.mediaUrl);
  if (link.origin !== 'https://www.instagram.com' ||
      picture.protocol !== 'https:' || !/(^|\.)behold\.pictures$/.test(picture.hostname)) {
    throw new Error('Origen inesperado');
  }
  const anchor = document.createElement('a');
  anchor.href = link.href;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  const img = document.createElement('img');
  img.alt = 'Ver en Instagram · ' + (post.caption || 'Obra de Manos Expertas').slice(0,110);
  img.referrerPolicy = 'no-referrer';
  img.src = picture.href;
  anchor.append(img);
  return anchor;
}

async function loadPosts() {
  if (!consent.checked) return;
  const controller = new AbortController();
  pending = controller;
  const timeout = setTimeout(() => controller.abort(), 9000);
  statusLine.textContent = 'Buscando publicaciones…';
  try {
    const response = await fetch('https://feeds.behold.so/jsQwVyVIfwgZnzj6XYbA', {
      credentials: 'omit', signal: controller.signal, referrerPolicy: 'no-referrer'
    });
    if (!response.ok) throw new Error();
    const feed = await response.json();
    if (pending !== controller || !consent.checked) return;
    if (feed.username !== 'manos_expertas_spa' || !feed.posts.length) throw new Error();
    const links = feed.posts.slice(0,6).map(postLink);
    await Promise.all(links.map(a => a.firstChild.decode()));
    if (pending !== controller || !consent.checked) return;
    grid.replaceChildren(...links);
    statusLine.textContent = 'Publicaciones de @manos_expertas_spa';
  } catch {
    if (pending === controller) statusLine.textContent = 'Mostramos la galería local. Puedes ver las novedades desde el enlace al perfil.';
  } finally {
    clearTimeout(timeout);
  }
}

social.querySelector('.ig-options').hidden = false;
try { consent.checked = localStorage.getItem(preference) === 'yes'; } catch {}
consent.onchange = () => {
  observer?.disconnect();
  pending?.abort();
  pending = null;
  try {
    if (consent.checked) localStorage.setItem(preference,'yes');
    else localStorage.removeItem(preference);
  } catch {}
  grid.replaceChildren(...localPhotos);
  statusLine.textContent = 'Selección de fotos de nuestra galería.';
  if (consent.checked) loadPosts();
};
if (consent.checked) {
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        loadPosts();
      }
    });
    observer.observe(social);
  } else loadPosts();
}
