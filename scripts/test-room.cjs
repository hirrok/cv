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
  getAttribute(k) { return this.attributes[k]; }
  scrollTo({left}) { this.scrollLeft = left; }
  focus() { focused = this; }
  showModal() { this.open = true; }
  close() { this.open = false; this.fire('close'); }
  replaceChildren() { this.children = {}; }
  append() {}
  click() { this.onclick(); }
  querySelector(k) { return this.children[k] ??= new Element(); }
  querySelectorAll(k) { return k === 'video' && this.children.video ? [this.children.video] : []; }
  play() { this.playing = true; return Promise.resolve(); }
  pause() { this.playing = false; }
}

const ids = {};
const get = id => ids[id] ??= new Element();
const document = new Element({getElementById: get}), window = new Element(), location = {hash: ''};
const room = get('room'), inspector = get('inspect'), wide = {matches: false};
room.clientWidth = 390;
room.scrollWidth = 1080;
const stations = [0, 1, 2].map(i => new Element({offsetLeft: i * 360, offsetWidth: 360}));
room.querySelectorAll = s => s === '.place' ? stations : [];
vm.runInNewContext(fs.readFileSync(__dirname + '/../workshop/room.js', 'utf8'), {
  document, window, location, URL, setTimeout, clearTimeout,
  matchMedia: q => q.includes('aspect-ratio') ? wide : {matches: false}
});
assert.equal(room.scrollLeft, 345);
get('prev').click();
assert.equal(room.scrollLeft, 0);
assert.equal(get('prev').hidden, true);
get('next').click();
assert.equal(document.fire('keydown', {key: 'ArrowRight'}), true);
assert.equal(room.scrollLeft, 690);
assert.equal(get('next').hidden, true);
room.scrollLeft = 360;
room.fire('scrollend');
assert.equal(get('next').hidden, false);
location.hash = '#station-0';
window.fire('hashchange');
assert.equal(room.scrollLeft, 0);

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
const plate = follow('index', 'classic.html');
assert.ok(get('back').disabled);
assert.equal(document.fire('keydown', {key: 'ArrowRight'}), false);
inspector.scrollTop = 80;
follow('work');
follow('media', 'media-lab.html');
const video = get('object').querySelector('video');
get('object').querySelector('.start').click();
assert.ok(video.playing && video.controls);
get('back').click();
assert.equal(video.playing, false);
assert.equal(inspector.dataset.view, 'work');
get('back').click();
assert.equal(inspector.scrollTop, 80);
get('dismiss').click();
assert.equal(focused, plate);

for (const page of ['cv', 'journal', 'lab', 'contact']) {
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
inspector.showModal = () => { throw Error('unsupported dialog'); };
follow('work', 'work.html', false);
inspector.showModal = undefined;
follow('work', 'work.html', false);
wide.matches = true;
window.fire('pageshow');
assert.equal(room.scrollLeft, 0);
assert.ok(get('prev').hidden && get('next').hidden);
console.log('PASS: room controls, object discovery, media pause, Back, focus, brief drafts, native links and wide layout.');
