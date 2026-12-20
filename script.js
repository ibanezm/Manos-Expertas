'use strict';
const menu = document.querySelector('#menu');
const toggle = document.querySelector('#menu-btn');
function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}
toggle.onclick = () => showMenu(!menu.classList.contains('open'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});
for (const type of ['click', 'focusin']) {
  document.addEventListener(type, event => {
    if (!event.target.closest('.hdr')) showMenu(false);
  });
}
menu.onclick = () => showMenu(false);
document.documentElement.classList.add('js');

const dialog = document.querySelector('#visor');
const photos = [...document.querySelectorAll('.zoom')];
const filters = document.querySelectorAll('.filtro');
for (const filter of filters) {
  filter.onclick = () => {
    for (const btn of filters) {
      btn.classList.toggle('activo', btn === filter);
      btn.setAttribute('aria-pressed', String(btn === filter));
    }
    for (const photo of photos) {
      const card = photo.closest('figure');
      card.hidden = filter.value !== 'all' && filter.value !== card.dataset.cat;
    }
  };
}
let active;
function display(button) {
  active = button;
  const image = dialog.querySelector('img');
  const thumbnail = button.querySelector('img');
  image.src = thumbnail.dataset?.full || thumbnail.src;
  image.alt = button.dataset.cap;
  dialog.querySelector('p').textContent = image.alt;
}
function move(step) {
  const visible = photos.filter(photo => !photo.closest('figure').hidden);
  display(visible[(visible.indexOf(active) + step + visible.length) % visible.length]);
}
for (const photo of photos) {
  photo.onclick = () => {
    if (!dialog.showModal) return location.assign(photo.querySelector('img').src);
    display(photo);
    dialog.showModal();
  };
}
dialog.querySelector('.visor-x').onclick = () => dialog.close();
dialog.querySelector('.prev').onclick = () => move(-1);
dialog.querySelector('.next').onclick = () => move(1);
dialog.onkeydown = event => {
  if (event.key === 'ArrowLeft') move(-1);
  if (event.key === 'ArrowRight') move(1);
};
let startX;
dialog.ontouchstart = event => { startX = event.touches[0].clientX; };
dialog.ontouchend = event => {
  const distance = startX - event.changedTouches[0].clientX;
  if (Math.abs(distance) > 60) move(Math.sign(distance));
};

const form = document.querySelector('form.form');
if (form) {
  const category = new URLSearchParams(location.search).get('tipo');
  if (['Industrial', 'Comercial', 'Residencial'].includes(category)) form.elements.tipo.value = category;
  form.onsubmit = async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    const message = form.querySelector('[role=status]');
    if (button.disabled) return;
    if (!form.elements.mensaje.value.trim()) {
      message.textContent = 'Describe brevemente la obra.';
      form.elements.mensaje.focus();
      return;
    }
    button.disabled = true;
    message.textContent = 'Enviando consulta…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(form.action, {
        method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' },
        signal: controller.signal, credentials: 'omit'
      });
      if (!response.ok) throw new Error();
      form.reset();
      message.textContent = 'Solicitud enviada. Gracias por contarnos tu proyecto.';
    } catch {
      message.textContent = 'No pudimos confirmar el envío. Conservamos el texto aquí para que puedas reintentar o escribirnos por WhatsApp.';
    } finally {
      clearTimeout(timer);
      button.disabled = false;
    }
  };
}
