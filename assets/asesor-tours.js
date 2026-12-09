(() => {
  const script = document.currentScript;
  if (!script?.src || document.getElementById('mm-guide-panel')) return;
  const site = new URL('../', script.src);
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('./asesor-tours.css', script.src).href;
  const copy = {
    es: { launch:'Ayuda con tours', title:'¿Te ayudo a elegir un tour?', close:'Cerrar ayuda',
      intro:'Elige una opción y te ayudo a encontrar el tour o preparar tu consulta.',
      note:'Guía rápida de Milemundo. No confirma reservas ni cobra.',
      compare:'Comparar tours', nature:'Naturaleza', city:'Las Vegas', logistics:'Recogida y qué incluye',
      price:'Preguntar por precio', date:'Consultar fecha y grupo', back:'Volver al inicio',
      groups:'¿Qué te llama más la atención?', pick:'Elige un tour para ver su ficha.',
      logisticsMsg:'La recogida y lo que incluye dependen del tour. Indica tu hotel o zona al consultar para que Milemundo pueda confirmártelo.',
      priceMsg:'No mostramos precios sin confirmar. Elige un tour y añade fecha y tamaño del grupo para pedir una cotización.',
      dateMsg:'Elige el tour. En el formulario puedes poner la fecha, cuántas personas van y el hotel o la zona antes de abrir WhatsApp o correo.',
      ask:'Ir al formulario', all:'Ver los tours', custom:'Viaje privado a medida' },
    en: { launch:'Tour help', title:'Need help choosing a tour?', close:'Close tour help',
      intro:'Choose an option to find a tour or prepare an inquiry.',
      note:'Milemundo quick guide. It does not book or charge.',
      compare:'Compare tours', nature:'Nature', city:'Las Vegas', logistics:'Pickup and what is included',
      price:'Ask about price', date:'Check date and group size', back:'Back to the start',
      groups:'What would you like to explore?', pick:'Choose a tour to see its details.',
      logisticsMsg:'Pickup and inclusions depend on the tour. Add your hotel or area when you ask so Milemundo can confirm.',
      priceMsg:'We do not show unconfirmed prices. Choose a tour and include your date and group size to request a quote.',
      dateMsg:'Choose a tour. The form asks for your date, group size, and optional hotel or area, then opens WhatsApp or email.',
      ask:'Open the inquiry form', all:'See the tours', custom:'Custom private trip' }
  };
  const tours = [
    ['grand-canyon','gran-canon','Gran Cañón','Grand Canyon','nature'],
    ['hoover-dam','hoover-dam-seven-magic-mountains-red-rock','Presa Hoover + Seven Magic Mountains + Red Rock','Hoover Dam + Seven Magic Mountains + Red Rock','nature'],
    ['antelope','antelope-canyon-horseshoe-bend','Antelope Canyon + Horseshoe Bend','Antelope Canyon + Horseshoe Bend','nature'],
    ['lee-canyon','lee-canyon','Lee Canyon','Lee Canyon','nature'],
    ['night-tour','las-vegas-nocturno','Tour nocturno de Las Vegas','Las Vegas Night Tour','city'],
    ['las-vegas-hotels','hoteles-las-vegas','Hoteles del Strip','Strip Hotel Tour','city'],
    ['custom','aventura-privada','Aventura privada a medida','Custom Private Adventure','custom']
  ];
  const make = (tag, name) => {
    const item = document.createElement(tag);
    if (name) item.className = name;
    return item;
  };
  const root = make('div','mm-guide');
  root.hidden = true;
  const trigger = make('button','mm-guide-launch');
  trigger.type = 'button';
  trigger.setAttribute('aria-controls','mm-guide-panel');
  trigger.setAttribute('aria-expanded','false');
  const icon = make('span');
  icon.textContent = '💬';
  icon.setAttribute('aria-hidden','true');
  const label = make('span');
  trigger.append(icon,label);
  const panel = make('section','mm-guide-panel');
  panel.id = 'mm-guide-panel';
  panel.hidden = true;
  panel.setAttribute('role','region');
  panel.setAttribute('aria-labelledby','mm-guide-title');
  const heading = make('div','mm-guide-header');
  const title = make('h2');
  title.id = 'mm-guide-title';
  const close = make('button');
  close.type = 'button';
  close.textContent = '×';
  heading.append(title,close);
  const body = make('div','mm-guide-body');
  panel.append(heading,body);
  root.append(trigger,panel);
  let step = 'home';
  const language = () => document.documentElement.lang.toLowerCase().startsWith('es') ? 'es' : 'en';
  const formUrl = (lang,tour,section='contact') => {
    const u = new URL('index.html',site);
    if (tour) u.searchParams.set('tour',tour);
    u.searchParams.set('lang',lang);
    u.hash = section;
    return u.href;
  };
  const detailUrl = (lang,slug) => {
    const u = new URL('tours/'+slug+'/',site);
    u.searchParams.set('lang',lang);
    return u.href;
  };
  function navigate(next){step=next;render(true);}
  function open(on){
    panel.hidden=!on;
    trigger.setAttribute('aria-expanded',String(on));
    if (on) { step='home'; render(true); } else trigger.focus();
  }
  function render(focus){
    const lang = language();
    const c = copy[lang];
    label.textContent = c.launch;
    title.textContent = c.title;
    close.setAttribute('aria-label',c.close);
    const intro=make('p');
    const actions=make('div','mm-guide-actions');
    const note=make('p','mm-guide-note');
    note.textContent=c.note;
    const button=(name,next) => {
      const item=make('button');item.type='button';item.textContent=name;
      item.addEventListener('click',()=>navigate(next));actions.append(item);
    };
    const anchor=(name,url) => {
      const item=make('a');item.textContent=name;item.href=url;
      actions.append(item);
    };
    const tourName=tour=>tour[lang==='es'?2:3];
    if(step==='home'){
      intro.textContent=c.intro;
      button(c.compare,'compare');button(c.logistics,'logistics');button(c.price,'price');button(c.date,'date');
    }else if(step==='compare'){
      intro.textContent=c.groups;
      button(c.nature,'nature');button(c.city,'city');anchor(c.custom,detailUrl(lang,'aventura-privada'));
    }else if(step==='nature'||step==='city'){
      intro.textContent=c.pick;
      for(const tour of tours.filter(t=>t[4]===step))anchor(tourName(tour),detailUrl(lang,tour[1]));
    }else if(step==='logistics'){
      intro.textContent=c.logisticsMsg;
      anchor(c.ask,formUrl(lang));
      anchor(c.all,formUrl(lang,null,'tours'));
    }else{
      intro.textContent=step==='price'?c.priceMsg:c.dateMsg;
      for(const tour of tours)anchor(tourName(tour),formUrl(lang,tour[0]));
    }
    if(step!=='home')button(c.back,'home');
    body.replaceChildren(intro,actions,note);
    if(focus)(actions.firstElementChild||close).focus();
  }
  trigger.addEventListener('click',()=>open(panel.hidden));
  close.addEventListener('click',()=>open(false));
  root.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!panel.hidden){ event.preventDefault();event.stopPropagation();open(false); }
  });
  new MutationObserver(()=>render(false)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  render(false);
  document.body.append(root);
  style.addEventListener('load',()=>{root.hidden=false;},{once:true});
  document.head.append(style);
})();
