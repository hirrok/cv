'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

let focused;
class Element {
  constructor(attrs = {}) {
    this.dataset = {};
    this.events = {};
    this.attributes = {};
    this.content = {cloneNode: () => new Element()};
    this.children = {};
    Object.assign(this, attrs);
  }
  addEventListener(name, handler) { (this.events[name] ??= []).push(handler); }
  fire(name, options = {}) {
    const event = {target: this, preventDefault() { this.defaultPrevented = true; }, ...options};
    for (const fn of this.events[name] || []) fn(event);
    return !!event.defaultPrevented;
  }
  setAttribute(k, v) { this.attributes[k] = v; }
  removeAttribute(k) { delete this.attributes[k]; }
  getBoundingClientRect() { return { top: 80, bottom: 240 }; }
  closest() { return null; }
  prepend() {}
  getAttribute(k) { return this.attributes[k]; }
  scrollTo({left}) { this.scrollLeft = left; }
  focus() { focused = this; }
  showModal() { this.open = true; }
  close() { this.open = false; this.fire('close'); }
  replaceChildren() { this.children = {}; }
  append() {}
  click() { this.onclick(); }
  querySelector(k) {
    const value = '';
    return this.children[k] ??= new Element({value});
  }
  querySelectorAll(k) {
    if (k === 'video' && this.children.video) return [this.children.video];
    return [];
  }
  play() { this.playing = true; return Promise.resolve(); }
  pause() { this.playing = false; }
}

const ids = {};
const get = id => ids[id] ??= new Element();
const document = new Element({getElementById: get}), window = new Element(), location = {hash: ''};
const room = get('room'), inspector = get('inspect'), wide = {matches: false};
room.clientWidth = 390;
room.scrollWidth = room.clientWidth * 3;
const stations = [0, 1, 2].map(i => new Element({id: 'station-' + i, offsetLeft: i * room.clientWidth, offsetWidth: room.clientWidth}));
room.querySelectorAll = s => s === '.place' ? stations : [];
document.body = {classList:{contains: () => false}};
document.createElement = () => new Element();
document.createTextNode = text => text;
const markup = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const gallery = markup.match(/<template id="sheet-media">([\s\S]*?)<\/template>/)[1];
const catalog = JSON.parse(fs.readFileSync(__dirname + '/../media-lab/projects.json', 'utf8'));
get('sheet-media').content.cloneNode = () => new Element({html: gallery});
get('object').append = fragment => { get('object').fragment = fragment; };
vm.runInNewContext(fs.readFileSync(__dirname + '/../workshop/mail.js', 'utf8')+'\n'+fs.readFileSync(__dirname + '/../workshop/room.js', 'utf8'), {
  URLSearchParams,
  document, window, location, URL, setTimeout, clearTimeout,
  requestAnimationFrame: fn => fn(), cancelAnimationFrame() {},
  matchMedia: q => q.includes('aspect-ratio') ? wide : {matches: false}
});
assert.equal(room.scrollLeft, 390);
get('prev').click();
assert.equal(room.scrollLeft, 0);
assert.equal(get('prev').hidden, true);
get('next').click();
assert.equal(document.fire('keydown', {key: 'ArrowRight'}), true);
assert.equal(room.scrollLeft, 780);
assert.equal(get('next').hidden, true);
assert.equal(focused, stations[2].querySelector('a'));
assert.equal(get('main').dataset.input, 'keyboard');
document.fire('pointerdown');
assert.equal(get('main').dataset.input, 'pointer');
room.scrollLeft = 390;
room.fire('scrollend');
assert.equal(get('next').hidden, false);
location.hash = '#station-0';
window.fire('hashchange');
assert.equal(room.scrollLeft, 0);
window.fire('pageshow');
get('next').click();
assert.equal(room.scrollLeft, 390);
wide.matches = true;
location.hash = '';
window.fire('pageshow');
assert.equal(room.scrollLeft, 0);
wide.matches = false;
window.fire('pageshow');
assert.equal(room.scrollLeft, 390);
get('next').click();
wide.matches = true;
window.fire('pageshow');
wide.matches = false;
window.fire('pageshow');
assert.equal(room.scrollLeft, 780);
get('prev').click();
assert.equal(room.scrollLeft, 390);
// Height-only resize should not cancel an in-progress swipe.
room.scrollLeft = 475;
window.fire('resize');
assert.equal(room.scrollLeft, 475);
room.clientWidth = 428;
room.scrollWidth = 1284;
stations.forEach((area, i) => { area.offsetLeft = i * 428; area.offsetWidth = 428; });
window.fire('resize');
assert.equal(room.scrollLeft, 428);
location.hash = '#station-0';
window.fire('pageshow', {persisted: true});
assert.equal(room.scrollLeft, 428);
location.hash = '';

function follow(page, path = 'work.html', shouldOpen = true, extra = {}) {
  const target = new Element({dataset: {open: page}, href: 'https://hirrok.github.io/cv/' + path});
  target.closest = () => target;
  assert.equal(document.fire('click', {target, ...extra}), shouldOpen);
  if (shouldOpen) {
    assert.ok(inspector.open);
    assert.equal(inspector.dataset.view, page);
    assert.equal(focused, get('dismiss'));
  }
  return target;
}
const plate = follow('index', '#inspect-index');
assert.ok(get('back').disabled);
assert.equal(document.fire('keydown', {key: 'ArrowRight'}), false);
inspector.scrollTop = 80;
follow('work');
// Switching sheets stops any playing clip. The gallery itself has no player.
const clip = get('object').querySelector('video');
clip.play();
follow('media', 'media-lab.html');
assert.equal(clip.playing, false);
const sheet = get('object').fragment.html;
assert.equal(sheet, gallery);
assert.doesNotMatch(sheet, /<(video|audio|iframe)\b|data-cut=|data-open=/);
const posters = [...sheet.matchAll(/<a\b[^>]*class="lab-poster"[^>]*href="([^"]+)"/g)];
assert.deepEqual(posters.map(m => m[1]), catalog.map(p => p.page));
for (const [, href] of posters) {
  const target = new Element({href});
  target.closest = selector => selector === 'a[href]' ? target : null;
  assert.equal(document.fire('click', {target}), false, href + ' uses normal navigation');
}
get('back').click();
assert.equal(inspector.dataset.view, 'work');
get('back').click();
assert.equal(inspector.scrollTop, 80);
get('dismiss').click();
assert.equal(focused, plate);

follow('lab', 'red-folder.html', false);
assert.ok(!inspector.open);
location.hash = '#station-2';
window.fire('hashchange');
assert.equal(room.scrollLeft, 856);
for (const page of ['cv', 'journal', 'contact']) {
  const obj = follow(page);
  get('dismiss').click();
  assert.equal(focused, obj);
}
const path = 'work.html?service=production#brief';
follow('brief', path);
const scope = 'Animation A&B + 20%';
get('scope').value = scope;
get('scope').fire('input');
const draft = new URL(get('draft').href);
assert.equal(draft.protocol, 'mailto:');
assert.equal(draft.searchParams.get('subject'), 'Animation and video production');
assert.ok(draft.searchParams.get('body').includes(scope));
get('dismiss').click();
follow('brief', 'work.html?service=operations#brief');
assert.equal(get('scope').value, '');
get('dismiss').click();
follow('brief', path);
assert.equal(get('scope').value, scope);
get('dismiss').click();
follow('work', 'work.html', false, {ctrlKey: true});
follow('index', '#inspect-index', false, {metaKey: true});
follow('contact', '#inspect-contact', false, {ctrlKey: true});
inspector.showModal = () => { throw Error('unsupported dialog'); };
follow('work', 'work.html', false);
follow('index', '#inspect-index', false);
inspector.showModal = undefined;
follow('work', 'work.html', false);
follow('contact', '#inspect-contact', false);
wide.matches = true;
window.fire('pageshow');
assert.equal(room.scrollLeft, 0);
assert.ok(get('prev').hidden && get('next').hidden);
// The step between station centers differs from the viewport on tall phones
// and tablets. A single swipe must still land on the correct object group.
wide.matches = false;
for (const [width, step, center, end] of [[375,406,406,812], [768,620,546,1092]]) {
  const target = Math.min(width, step);
  room.clientWidth = width;
  room.scrollWidth = 2*step + target;
  stations.forEach((el, i) => { el.offsetWidth = target; el.offsetLeft = i*step; });
  location.hash = '#station-1';
  window.fire('hashchange');
  assert.equal(room.scrollLeft, center);
  get('next').click();
  assert.equal(room.scrollLeft, end);
  get('prev').click();
  assert.equal(room.scrollLeft, center);
  get('prev').click();
  assert.equal(room.scrollLeft, 0);
}
console.log('PASS: shared panorama snap points on tall phones and portrait tablets.');
console.log('PASS: room controls, object discovery, media pause, gallery posters, Back, focus, brief drafts, native links and wide layout.');
require('./test-ambience.cjs');
