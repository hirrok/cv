/* Product Spotlight · HABI PAIR 64. Media stays on this site. No analytics or form submission. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const assets = window.HABI_ASSETS || {};
  const src = key => assets[key] || 'media-lab/habi/' + key;
  const plate = key => src('angles/' + key + '.webp');
  const buttons = id => [...byId(id).querySelectorAll('button')];
  function mark(id, selected) {
    buttons(id).forEach((button, index) => button.setAttribute('aria-pressed', String(index === selected)));
  }
  function group(id, select) {
    buttons(id).forEach((button, i) => {
      button.onclick = () => {
        mark(id, i);
        select(i);
      };
    });
  }

  group('compare', after => {
    byId('original').hidden = !!after;
    byId('replacement').hidden = !after;
    byId('capacity').textContent = after
      ? 'Two 32 GB sticks in the same two slots.'
      : 'Two 16 GB sticks in slots A2 and B2.';
  });

  const poses = [
    [0, 'The original graphite pair gives you 32 GB.', 'Graphite 16 GB sticks in A2 and B2.'],
    [16, 'Set the graphite pair in the return tray.', 'The graphite kit is in the left tray and the silver kit waits on the right.'],
    [26, 'Line up the silver pair with the same two sockets.', 'The silver modules above the motherboard.'],
    [36, 'Two 32 GB sticks give you 64 GB in A2 and B2.', 'Both silver 32 GB sticks seated on the same board.']
  ];
  group('steps', i => {
    const [index, title, description] = poses[i];
    byId('step-image').src = plate('x' + index);
    byId('step-image').alt = description;
    byId('step-count').textContent = '0' + (i + 1) + ' / 04';
    byId('step-caption').textContent = title;
  });

  // The turntable uses the same geometry, camera and pre-rendered fallback as Component Studio.
  // Load the atlas only after a visitor actually turns the product.
  const model = byId('model'), still = byId('plate'), canvas = byId('surface');
  const degrees = byId('degrees');
  const views = [
    ['r0', still.alt, byId('design-text').textContent],
    ['c20', 'Close view of 32 GB, 2/2 and K64 on the silver spreader.',
      'K64 identifies the kit. The markings 1/2 and 2/2 tell you which two sticks belong together.'],
    ['a1', 'Modules seated in the second and fourth slots on a four-slot board.',
      'This board uses A2 and B2. Check your own board manual and CPU support before choosing memory.']
  ];
  let side = 0, angle = 0, drag = null, render = null, prepared = false, pending = 0;
  function paint() {
    pending = 0;
    if (side !== 0) return;
    if (render && angle !== 0) {
      canvas.hidden = false;
      try {
        if (render(angle)) {
          still.hidden = true;
          return;
        }
      } catch (_) { /* Fall back to the matching photograph. */ }
      render = null;
    }
    const frame = (Math.round(angle / 10) + 36) % 36;
    const url = plate('r' + frame);
    if (still.getAttribute('src') !== url) still.src = url;
    still.hidden = false;
    canvas.hidden = true;
  }
  function refresh() {
    if (!pending) pending = requestAnimationFrame(paint);
  }
  function prepare() {
    if (prepared || typeof HabiOptics !== 'function') return;
    prepared = true;
    const texture = new Image();
    texture.onload = () => {
      try { render = HabiOptics(canvas, texture); } catch (_) { render = null; }
      if (render) refresh();
    };
    texture.src = src('finish.webp');
  }
  function turn(value) {
    if (value !== 0) prepare();
    angle = Math.round(value);
    if (angle > 180 || angle < -180) angle = ((angle + 180) % 360 + 360) % 360 - 180;
    degrees.value = String(angle);
    degrees.setAttribute('aria-valuetext', angle + ' degrees');
    byId('angle').textContent = angle + '°';
    refresh();
  }
  canvas.addEventListener('webglcontextlost', () => {
    render = null;
    refresh();
  });
  degrees.oninput = () => turn(Number(degrees.value));
  byId('reset').onclick = () => turn(0);
  model.onpointerdown = e => {
    if (side || !e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, initial: angle };
    model.setPointerCapture(e.pointerId);
  };
  model.onpointermove = e => {
    if (drag && e.pointerId === drag.id) turn(drag.initial + (e.clientX - drag.x) * 320 / Math.max(1, model.clientWidth));
  };
  model.onlostpointercapture = model.onpointerup = model.onpointercancel = () => { drag = null; };
  window.addEventListener('resize', () => { if (!side && angle) refresh(); });
  group('details', index => {
    side = index;
    drag = null;
    model.dataset.view = String(index);
    byId('rotation').hidden = !!index;
    const [image, alt, description] = views[index];
    still.alt = alt;
    byId('design-text').textContent = description;
    if (index) {
      still.src = plate(image);
      still.hidden = false;
      canvas.hidden = true;
    } else refresh();
  });

  const money = new Intl.NumberFormat('en-PH', {style: 'currency', currency: 'PHP'});
  function estimate() {
    const price = byId('paid').valueAsNumber, months = byId('months').valueAsNumber;
    const validPrice = Number.isFinite(price) && price > 0 && price <= 10000000 && byId('paid').validity.valid;
    const validMonths = Number.isInteger(months) && months >= 0 && months <= 600;
    const eligible = validPrice && validMonths && months <= 24 && byId('passed').checked;
    const credit = eligible ? Math.round(Math.round(price * 100) * .4) / 100 : 0;
    byId('paid').setAttribute('aria-invalid', String(!validPrice));
    byId('months').setAttribute('aria-invalid', String(!validMonths));
    byId('credit').textContent = validPrice && validMonths ? money.format(credit) : '—';
    byId('math').textContent = !validPrice ? 'Enter ₱0.01 to ₱10,000,000 with up to two decimal places.'
      : !validMonths ? 'Enter whole months from 0 to 600.'
      : months > 24 ? 'The 24-month return window has closed.'
      : !byId('passed').checked ? 'Both sticks must pass inspection.'
      : money.format(price) + ' × 40%';
  }
  byId('calculator').onsubmit = e => e.preventDefault();
  byId('calculator').oninput = estimate;
  byId('defaults').onclick = () => { byId('calculator').reset(); estimate(); };
  estimate();

  // The URL carries only preset numbers. No form fields or free-text redirects.
  let shot = 2, light = 1;
  const setup = () => buttons('shots')[shot].textContent + ' / ' + buttons('lights')[light].textContent;
  function shoot() {
    byId('photo').src = plate('c' + shot + light);
    byId('photo').alt = 'HABI PAIR 64 · ' + setup();
    byId('lightbox').dataset.light = String(light);
    byId('open-studio').href = 'component-studio.html?from=spotlight&view=camera&shot=' + shot + '&light=' + light;
  }
  group('shots', i => { shot = i; shoot(); });
  group('lights', i => { light = i; shoot(); });
  const query = new URLSearchParams(window.location.search);
  const validPreset = key => /^[012]$/.test(query.get(key));
  if (validPreset('shot') && validPreset('light')) {
    shot = Number(query.get('shot'));
    light = Number(query.get('light'));
    mark('shots', shot);
    mark('lights', light);
    shoot();
  }

  // Start playback directly from the click. An in-flight format change keeps the last
  // known playhead until the active file has metadata, even if buttons are tapped rapidly.
  const cinema = byId('cinema'), film = byId('film'), status = byId('film-status');
  let cut = -1, resume = 0, generation = 0, wantPlay = false;
  function screening(index, start) {
    const token = ++generation;
    status.textContent = '01:00 · Concept film';
    if (index !== cut || film.error) {
      if (film.readyState >= 1) resume = film.ended ? 0 : film.currentTime;
      film.pause();
      cut = index;
      mark('formats', index);
      film.classList.toggle('tall', !!index);
      const url = src(index ? 'tall.mp4' : 'wide.mp4');
      byId('file').href = url;
      film.onloadedmetadata = () => {
        if (resume > 0 && Number.isFinite(film.duration)) film.currentTime = Math.min(resume, film.duration);
        film.onloadedmetadata = null;
      };
      film.src = url;
      film.load();
    }
    wantPlay = start;
    if (start) {
      if (film.ended) film.currentTime = 0;
      const play = film.play();
      if (play) play.catch(error => {
        if (token === generation && cinema.open && error.name !== 'AbortError' && !film.error) {
          status.textContent = 'Tap play to start.';
          wantPlay = false;
        }
      });
    }
  }
  function stopFilm() {
    ++generation;
    wantPlay = false;
    film.pause();
  }
  byId('watch').onclick = event => {
    if (typeof cinema.showModal !== 'function') return;
    event.preventDefault();
    cinema.showModal();
    screening(cut === -1 ? Number(matchMedia('(orientation: portrait)').matches) : cut, true);
  };
  group('formats', i => {
    if (cut !== i || film.error) screening(i, film.readyState ? !film.paused && !film.ended : wantPlay);
  });
  film.onerror = () => { status.textContent = 'Playback unavailable. Try the MP4.'; };
  byId('end-film').onclick = () => { stopFilm(); cinema.close(); };
  cinema.onclose = () => { if (!cinema.open) stopFilm(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopFilm(); });
  window.addEventListener('pagehide', stopFilm);

  const dialog = byId('brief'), notice = byId('notice'), manual = byId('manual');
  const draftNotice = 'Review your draft before sending. Nothing is sent here.';
  function draft() {
    const product = byId('product').value.trim(), timing = byId('timing').value.trim();
    const text = [
      'Hi Hirro,', 'I’d like to discuss a product launch.',
      'Project — ' + byId('scope').value, 'Screen — ' + byId('format').value,
      product && 'Product and benefit — ' + product, timing && 'Target launch — ' + timing,
      byId('reference').checked && 'HABI PAIR 64 visual reference — ' + setup()
    ].filter(Boolean).join('\n\n');
    byId('email').href = 'mailto:hirro.kuizon@gmail.com?subject=Product%20launch%20inquiry&body=' + encodeURIComponent(text);
    manual.value = text;
    return text;
  }
  function updateDraft() {
    manual.hidden = true;
    notice.textContent = draftNotice;
    draft();
  }
  byId('inquire').onclick = event => {
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    byId('shot-label').textContent = 'Include my reference · ' + setup();
    updateDraft();
    dialog.showModal();
  };
  byId('proposal').onsubmit = event => event.preventDefault();
  byId('proposal').oninput = updateDraft;
  byId('dismiss').onclick = () => dialog.close();
  byId('copy').onclick = async () => {
    const text = draft();
    try {
      await navigator.clipboard.writeText(text);
      if (manual.value === text) notice.textContent = 'Brief copied.';
    } catch (_) {
      if (!dialog.open) return;
      manual.hidden = false;
      manual.focus();
      manual.select();
      notice.textContent = 'Select and copy the draft below.';
    }
  };
})();
