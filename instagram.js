// Widget original de la empresa. Solo cargar cuando la sección esté cerca.
(() => {
  const widget = document.querySelector('behold-widget');
  if (!widget) return;
  function load() {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://w.behold.so/widget.js';
    script.onerror = () => { widget.hidden = true; };
    document.head.appendChild(script);
  }
  if (!('IntersectionObserver' in window)) return load();
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      load();
    }
  }, {rootMargin: '500px'});
  observer.observe(widget.closest('section'));
})();
