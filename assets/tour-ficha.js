(() => {
  const requested = new URLSearchParams(location.search).get('lang');
  let saved = 'en';
  try { saved = localStorage.getItem('milemundo_lang') || 'en'; } catch {}
  function language(lang){
    document.documentElement.lang = lang;
    for(const node of document.querySelectorAll('[data-en]')) node.textContent = node.getAttribute('data-' + lang);
    for(const node of document.querySelectorAll('[data-alt-en]')) node.alt = node.getAttribute('data-alt-' + lang);
    for(const node of document.querySelectorAll('[data-href-en]')) node.href = node.getAttribute('data-href-' + lang);
    for(const node of document.querySelectorAll('[data-lang]')) node.setAttribute('aria-pressed', String(node.dataset.lang === lang));
    document.title = document.querySelector('h1').textContent + ' | Milemundo';
    try { localStorage.setItem('milemundo_lang', lang); } catch {}
  }
  for(const button of document.querySelectorAll('[data-lang]')) button.addEventListener('click', () => language(button.dataset.lang));
  language((requested === 'es' || requested === 'en') ? requested : saved === 'es' ? 'es' : 'en');
  const source = document.currentScript;
  if (source?.src) {
    const helper = document.createElement('script');
    helper.src = new URL('asesor-tours.js', source.src).href;
    helper.async = true;
    document.head.append(helper);
  }
})();
