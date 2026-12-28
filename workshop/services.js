// Plain section links remain usable without JavaScript and on shared URLs.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const nav = document.querySelector('.services');
  const links = [...nav.querySelectorAll('a')];
  const panels = links.map(link => get(link.hash.slice(1)));
  const params = new URLSearchParams(location.search);
  const services = {training:'training', workflows:'operations', campaigns:'fractional'};
  const initial = panels.find(panel => services[panel.id] === params.get('service')) || panels[0];
  function show(panel){
    panels.forEach((item,i) => {
      item.hidden = panel !== item;
      if (item.hidden) links[i].removeAttribute('aria-current');
      else links[i].setAttribute('aria-current','location');
    });
  }
  function follow(){
    const target = get(location.hash.slice(1));
    const panel = target?.closest('.offer');
    if (panel) {
      show(panel);
      if (target.tagName === 'DETAILS') target.open = true;
      target.scrollIntoView({block:'start'});
    } else if (!location.hash){
      show(initial);
    }
  }
  show(initial);
  follow();
  window.addEventListener('hashchange',follow);
  // Reveal a hidden destination before the browser follows its fragment.
  nav.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    show(get(link.hash.slice(1)));
  });

  // The header follows the visible offer until a visitor starts a custom brief.
  const service = get('service');
  const hasDetails = () => ['scope','learner','reviewer','timeline','budget'].some(id => get(id).value.trim());
  get('start-brief').addEventListener('click', () => {
    if (hasDetails()) return;
    service.value = services[panels.find(panel => !panel.hidden).id];
    service.dispatchEvent(new Event('change'));
  });
  // Returning to the estimate after typing must not reload and discard the brief.
  for (const id of ['order-training','quote']) {
    get(id).addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !hasDetails() || service.value !== 'training') return;
      e.preventDefault();
      location.hash = 'brief';
      get('brief').scrollIntoView({block:'start'});
    });
  }

  function updatePrice(){
    const interactive = get('practice').checked;
    const url = 'work.html?service=training&pilot='+(interactive?'practice':'lesson')+'&from='+(params.get('from')==='callback'?'callback':'training')+'#brief';
    get('order-training').href = get('quote').href = url;
    get('quote').firstChild.nodeValue = interactive?'Request film + practice ':'Request a film quote ';
  }
  get('packages').addEventListener('change',updatePrice);
  window.addEventListener('pageshow',updatePrice);
  updatePrice();

  // The same framing and acceptance rules as the training exercise.
  const review = get('revision');
  const frames = review.querySelector('.frames');
  let loading = false;
  function loadRevision(){
    if (!review.open || loading || !frames.hidden) return;
    const image = new Image();
    loading = true;
    image.onload = () => {
      const first = FieldCamera.view(795,355,4.5), final = FieldCamera.view(795,304,3);
      FieldCamera.draw(get('rough'),image,first);
      FieldCamera.draw(get('revised'),image,final);
      frames.hidden = false;
    };
    image.onerror = () => { loading = false; };
    image.src = 'media-lab/callback/roof.webp';
  }
  review.addEventListener('toggle',loadRevision);
  loadRevision();
})();
