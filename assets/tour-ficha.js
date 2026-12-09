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


(() => {
  const lang = () => document.documentElement.lang === 'es' ? 'es' : 'en';
  const dateParts = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const quick = document.querySelector('.tour-fast-inquiry');
  if (quick) {
    const date = quick.elements.namedItem('date');
    const people = quick.elements.namedItem('people');
    const title = document.querySelector('h1');
    if (date && people && title) {
      date.min = dateParts(new Date());
      quick.addEventListener('submit', e => {
        e.preventDefault();
        date.min = dateParts(new Date());
        if (!quick.reportValidity() || !Number.isSafeInteger(Number(people.value)) || Number(people.value) < 1) return;
        const es = lang() === 'es';
        const [y, m, d] = date.value.split('-');
        if (!y || !m || !d) return;
        const shownDate = es ? d + '/' + m + '/' + y : m + '/' + d + '/' + y;
        const message = (es
          ? ['Hola, Milena. Quisiera consultar disponibilidad en Milemundo.', 'Tour: ' + title.textContent.trim(), 'Fecha: ' + shownDate, 'Personas: ' + people.value]
          : ['Hi, Milena. I would like to check availability with Milemundo.', 'Tour: ' + title.textContent.trim(), 'Date: ' + shownDate, 'Group size: ' + people.value]).join('\n');
        location.assign('https://wa.me/17026659598?text=' + encodeURIComponent(message));
      });
      quick.hidden = false;
    }
  }
  const links = Array.from(document.querySelectorAll('.tour-gallery a')).filter(a => (
    a.querySelector('img') && new URL(a.href).origin === location.origin
  ));
  if (!links.length || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  const labels = {
    en: { title:'Tour photos', close:'Close photos', previous:'Previous photo', next:'Next photo', count:(n,total)=>'Photo '+n+' of '+total, error:'This photo could not load.' },
    es: { title:'Fotos del tour', close:'Cerrar fotos', previous:'Foto anterior', next:'Foto siguiente', count:(n,total)=>'Foto '+n+' de '+total, error:'No se pudo cargar esta foto.' }
  };
  const dialog = document.createElement('dialog');
  dialog.className = 'tour-lightbox';
  dialog.setAttribute('aria-labelledby', 'tour-lightbox-title');
  dialog.innerHTML = '<div class="tour-lightbox-top"><h2 id="tour-lightbox-title"></h2><button type="button" class="viewer-close" autofocus>×</button></div><img class="viewer-photo" alt=""><p class="viewer-error" hidden></p><div class="tour-lightbox-controls"><button type="button" class="viewer-prev">‹</button><span class="viewer-count" aria-live="polite"></span><button type="button" class="viewer-next">›</button></div><p class="viewer-caption"></p><div class="viewer-credits"></div>';
  document.body.append(dialog);
  const find = s => dialog.querySelector(s);
  const image = find('.viewer-photo');
  const count = find('.viewer-count');
  const caption = find('.viewer-caption');
  const credits = find('.viewer-credits');
  const error = find('.viewer-error');
  let at = 0;
  let opener = null;
  const setPhoto = index => {
    const words = labels[lang()];
    at = (index + links.length) % links.length;
    const source = links[at].querySelector('img');
    const description = links[at].closest('figure')?.querySelector('figcaption');
    const mainCaption = description?.querySelector('[data-en]') || description;
    count.textContent = words.count(at + 1, links.length);
    caption.textContent = mainCaption?.textContent.trim() || source.alt;
    credits.replaceChildren();
    for (const attribution of description?.querySelectorAll('a[href]') || []) {
      const link = document.createElement('a');
      link.href = attribution.href;
      link.textContent = attribution.textContent;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      credits.append(link);
    }
    error.textContent = words.error;
    error.hidden = true;
    image.hidden = false;
    image.alt = source.alt;
    image.src = links[at].href;
  };
  const openViewer = (link, index) => {
    const words = labels[lang()];
    opener = link;
    find('#tour-lightbox-title').textContent = words.title;
    for (const [selector, name] of [['.viewer-close','close'],['.viewer-prev','previous'],['.viewer-next','next']]) {
      find(selector).setAttribute('aria-label', words[name]);
      find(selector).title = words[name];
    }
    setPhoto(index);
    dialog.showModal();
  };
  links.forEach((a,i) => {
    a.setAttribute('aria-haspopup','dialog');
    a.addEventListener('click', e => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openViewer(a, i);
    });
  });
  image.addEventListener('error', () => { image.hidden = true; error.hidden = false; });
  find('.viewer-close').addEventListener('click', () => dialog.close());
  find('.viewer-prev').addEventListener('click', () => setPhoto(at - 1));
  find('.viewer-next').addEventListener('click', () => setPhoto(at + 1));
  dialog.addEventListener('click', e => { if (e.target === dialog) { const b=dialog.getBoundingClientRect(); if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) dialog.close(); } });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      setPhoto(at + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('close', () => {
    if (opener) opener.focus({preventScroll:true});
    opener = null;
  });
})();


(() => {
  const source = document.currentScript;
  const section = document.querySelector('.tour-reviews');
  if (!section || !source?.src) return;
  const slug = section.dataset.tourSlug;
  const list = section.querySelector('.tour-review-list');
  const form = section.querySelector('.tour-review-form');
  const details = section.querySelector('.tour-review-details');
  const h1 = document.querySelector('h1');
  if (!list || !form || !details || !h1) return;
  const fields = ['alias','rating','comment','consent'].map(name=>form.elements.namedItem(name));
  const [alias, rating, comment, consent] = fields;
  if (fields.some(field=>!field)) return;
  const text = {
    es:{waiting:'Cargando reseñas…',empty:'Todavía no hay reseñas publicadas para este tour.',error:'No se pudieron cargar las reseñas ahora.',score:n=>n+' de 5 estrellas',alias:'Escribe tu nombre o tus iniciales.',comment:'Escribe al menos 10 caracteres sobre tu experiencia.'},
    en:{waiting:'Loading reviews…',empty:'There are no published reviews for this tour yet.',error:'Reviews could not be loaded right now.',score:n=>n+' out of 5 stars',alias:'Enter your first name or initials.',comment:'Write at least 10 characters about your experience.'}
  };
  let state = 'waiting', reviews = [];
  const es = () => document.documentElement.lang === 'es';
  const strings = () => es() ? text.es : text.en;
  const valid = item => item && typeof item.alias==='string' && item.alias.trim().length>=1 && item.alias.trim().length<=40 && typeof item.comment==='string' && item.comment.trim().length>=10 && item.comment.trim().length<=600 && Number.isInteger(item.rating) && item.rating>=1 && item.rating<=5;
  function render() {
    const t = strings();
    list.replaceChildren();
    if (state !== 'ready' || !reviews.length) {
      const p = document.createElement('p');
      p.className = 'tour-review-status';
      p.setAttribute('role','status');
      p.textContent = t[state === 'ready' ? 'empty' : state];
      list.append(p);
      return;
    }
    for (const item of reviews) {
      const card = document.createElement('article');
      card.className = 'tour-review-card';
      const name = document.createElement('h3'); name.textContent = item.alias.trim();
      const stars = document.createElement('p'); stars.className = 'tour-review-score';
      stars.textContent = '★'.repeat(item.rating)+'☆'.repeat(5-item.rating);
      stars.setAttribute('aria-label',t.score(item.rating));
      const quote = document.createElement('p'); quote.textContent = item.comment.trim();
      card.append(name,stars,quote); list.append(card);
    }
  }
  details.hidden = false;
  for (const field of [alias,comment]) field.addEventListener('input',()=>field.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const t = strings(), name = alias.value.trim(), body = comment.value.trim(), stars = Number(rating.value);
    alias.setCustomValidity(name.length<1 || name.length>40 ? t.alias : '');
    comment.setCustomValidity(body.length<10 || body.length>600 ? t.comment : '');
    if (!form.reportValidity() || !consent.checked || !Number.isInteger(stars) || stars<1 || stars>5) return;
    const title = h1.textContent.trim();
    const message = (es() ? ['Hola, Milena. Quiero dejar una reseña de mi viaje con Milemundo.','Tour: '+title,'Nombre o iniciales: '+name,'Puntuación: '+stars+'/5','Comentario: '+body,'Autorizo la publicación de mi nombre o iniciales, puntuación y comentario si verifican mi viaje.']
      : ['Hi, Milena. I would like to share a review of my Milemundo trip.','Tour: '+title,'First name or initials: '+name,'Rating: '+stars+'/5','Comment: '+body,'I agree to publication of my name or initials, rating and comment if my trip is verified.']).join('\n');
    location.assign('https://wa.me/17026659598?text='+encodeURIComponent(message));
  });
  for (const button of document.querySelectorAll('[data-lang]'))button.addEventListener('click',render);
  render();
  fetch(new URL('resenas-tours.json',source.src),{cache:'no-cache'})
    .then(r => {if(!r.ok)throw new Error('reviews unavailable');return r.json();})
    .then(data => {
      const items = data && Object.hasOwn(data,slug) && data[slug];
      if(!Array.isArray(items))throw new Error('review list unavailable');
      reviews = items.filter(valid);
      state = 'ready'; render();
    })
    .catch(()=>{state='error';render();});
})();
