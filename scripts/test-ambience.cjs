'use strict';
// Exercise the shipping script on a simulated clock. Only Canvas drawing primitives are stubbed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(__dirname + '/../' + name, 'utf8');
const home = read('index.html');
assert.match(home, /<script src="workshop\/ambience\.js[^"]*" defer>/);
assert.match(home, /<button type="button" data-air-toggle hidden>/);
const styles = read('workshop/room.css');
assert.match(styles, /\.room-air\{[^}]*pointer-events:none/);
// Painting a separate background per station or bringing the divider back
// would split the desk in the middle of a swipe.
const panorama = styles.match(/\.set\s*\{[^}]*url\('(panorama\.webp\?v=[\w.-]+)'\)/)?.[1];
assert.ok(panorama, 'A single versioned background must cover the room');
assert.equal(styles.match(/panorama\.webp/g)?.length, 1);
assert.doesNotMatch(styles, /stations\.webp|\.place\s*\+\s*\.place::?after|--slice\s*:/);
assert.ok(fs.existsSync(__dirname+'/../workshop/panorama.webp'));

const noop = () => {};
function makeCanvas() {
  const canvas = {setAttribute:noop, frames:0};
  const gradient = () => ({addColorStop:noop});
  const ctx = new Proxy({
    canvas, createLinearGradient:gradient, createRadialGradient:gradient,
    getImageData:(x,y,w,h) => ({data:new Uint8ClampedArray(4*w*h)}),
    clearRect() { canvas.frames++; canvas.draws = []; },
    drawImage(img,...args) { if (canvas.className) canvas.draws.push(...args); }
  }, {get:(obj,key) => key in obj ? obj[key] : noop});
  canvas.getContext = () => ctx;
  return canvas;
}
const events = () => ({addEventListener(name, handler) { this[name] = handler; }});
const art = [0,1,2].map(() => ({prepend(c) { this.canvas = c; }}));
const room = {querySelectorAll:() => art};
const control = {}, sheet = {...events(), showModal:noop, querySelector:() => control, close(){this.open=false;}};
const ids = {room, inspect:sheet, inspector:{}, 'sheet-index':{content:{querySelector:() => control}}};
const base = 'https://example.org/cv/';
const script = home.match(/<script src="(workshop\/ambience\.js[^"]*)"/)[1];
const document = {...events(), currentScript:{src:new URL(script, base).href},
  getElementById:id => ids[id], createElement:makeCanvas};
const motion = {...events(), matches:true};
let plate, visible, dialogs, frame;
class IntersectionObserver {
  constructor(cb, {root}) { visible = cb; assert.equal(root, room); }
  observe() {}
}
const window = {...events(), Path2D:class {}, IntersectionObserver};
vm.runInNewContext(read('workshop/ambience.js'), {
  document, window, URL, Path2D:window.Path2D, IntersectionObserver, matchMedia:() => motion,
  MutationObserver:class { constructor(cb) { dialogs = cb; } observe() {} },
  Image:class { constructor() { plate = this; } },
  requestAnimationFrame(cb) { assert.ok(!frame, 'Duplicate clock'); frame = cb; return 1; },
  cancelAnimationFrame() { frame = null; },
  console:{warn:(message, error) => {throw error;}}
});
const view = (...indices) => visible(art.map((target,i) => ({target,
  isIntersecting:indices.includes(i), intersectionRatio:indices.includes(i) ? 1 : 0})));
const step = ms => {const cb = frame; frame = null; cb(ms);};
const idle = () => assert.ok(!frame, 'Unexpected animation while hidden or paused');
const toggle = () => sheet.click({target:{closest:s => s === '[data-air-toggle]'}});
assert.equal(plate.src, new URL('workshop/' + panorama, base).href,
  'The moving layer must use the exact same image as the still background');
Object.assign(plate, {naturalWidth:1536, naturalHeight:1024}).onload();
view(1);
idle();
assert.equal(control.textContent, 'Play room motion');
sheet.open = true;
toggle();
dialogs();
step(0);
assert.equal(control.textContent, 'Pause room motion');
const desk = art[1].canvas;
assert.ok(!art[0].canvas && !art[2].canvas);
const initial = desk.draws;
assert.ok(initial.length);
step(10);
assert.equal(desk.frames, 1);
step(50);
assert.notDeepEqual(desk.draws, initial);
const beforeHide = desk.draws;
document.hidden = true; document.visibilitychange(); idle();
document.hidden = false; document.visibilitychange(); step(19000);
assert.deepEqual(desk.draws, beforeHide);
view(0,2); step(19100);
assert.equal(desk.frames, 3);
assert.equal(art[0].canvas.frames, 1);
assert.equal(art[2].canvas.frames, 1);
view(); idle();
view(1); step(19500);
assert.deepEqual(desk.draws, beforeHide);
sheet.open = true; dialogs(); idle();
ids.inspector.open = true; sheet.open = false; dialogs(); idle();
ids.inspector.open = false; dialogs(); step(22000);
assert.deepEqual(desk.draws, beforeHide);
window.pagehide(); idle();
window.pageshow(); step(24000);
assert.deepEqual(desk.draws, beforeHide);
sheet.open = true; dialogs(); toggle(); dialogs(); idle();
assert.equal(desk.hidden, true);
assert.equal(control.textContent, 'Play room motion');
motion.matches = false; motion.change(); step(25000);
assert.equal(desk.hidden, false);
motion.matches = true; motion.change(); idle();
assert.ok(art.every(a => a.canvas.hidden));
console.log('PASS: continuous room clock, visibility, reduced motion, index control and return from dialogs.');
