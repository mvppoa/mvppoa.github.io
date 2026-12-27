// Connects the home page to its 3D scenes: scroll position in, story moment out.
// Each .world has its own canvas. The scenes load one after the other and draw only while visible.
// The inline script in Scenes.astro has already chosen: with .deep on <html> the page is the 3D version,
// without it this is the simple version, and only the old terminal and the version switch work.
import { hideEggs } from './eggs/index.js';

const root = document.documentElement, $ = (q) => document.querySelector(q), all = (q, el = document) => [...el.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), lite = matchMedia('(pointer: coarse), (max-width: 800px)').matches;
const SCENES = { machine: () => import('./machine/scene.js'), kitchen: () => import('./kitchen/scene.js'), dig: () => import('./dig/scene.js') };
const deep = () => root.classList.contains('deep');
const clamp = (x) => Math.min(1, Math.max(0, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const words = JSON.parse($('#scenes').dataset.words);
let raf = 0, last = 0;

const worlds = all('.world').map((el) => {
  const labels = all('li[data-item]', el).map((li) => {
    const tag = document.createElement('span'), w = { el: tag, name: li.dataset.item, at: 0 };
    tag.textContent = li.querySelector('b').textContent;
    $(`[data-scene=${el.dataset.scene}] .labels`).append(tag);
    li.addEventListener('pointerenter', () => world.scene?.poke(li.dataset.item));
    w.at = all('section', el).indexOf(li.closest('section'));
    return w;
  });
  const world = { el, name: el.dataset.scene, view: el.querySelector('.view'), canvas: el.querySelector('canvas'), sections: all('section', el), labels, rim: el.querySelector('.rim'), intro: el.querySelector('.intro'), scene: null, loading: false, still: '', stops: [], at: 0, drawn: -1, ratio: 1, slow: 0, frames: 0, heavy: 0 };
  return world;
});
worlds.forEach((w, i) => { w.prev = worlds[i - 1]; w.next = worlds[i + 1]; });
root.dataset.scenes = 'ready';

// ---------- scroll to story ----------
// A world overlaps the one before it. While they overlap, both stay put and the new one opens out of the
// hole that the key fell through: s runs from -1 to 0 in the new world, and one past the last chapter in the old one.
function measure() {
  const vh = innerHeight;
  for (const w of worlds) {
    const base = w.el.offsetTop, n = w.sections.length;
    w.top = base; w.bottom = base + w.el.offsetHeight;
    w.stops = w.sections.map((s, i) => { const top = base + s.offsetTop, h = s.offsetHeight; return i === 0 ? top : i === n - 1 ? top + h - vh : top + (h - vh) * 0.5; });
  }
  for (const w of worlds) { w.enter = w.prev ? w.top : null; w.leave = w.next ? w.next.stops[0] : null; }
}
function target({ stops, enter, leave }) {
  const n = stops.length;
  let at;
  if (scrollY < stops[0]) at = enter === null ? 0 : clamp((scrollY - enter) / (stops[0] - enter)) - 1;
  else if (scrollY > stops[n - 1]) at = n - 1 + (leave === null ? 0 : clamp((scrollY - stops[n - 1]) / (leave - stops[n - 1])));
  else {
    let i = 0;
    while (i < n - 2 && scrollY > stops[i + 1]) i++;
    const f = clamp((scrollY - stops[i]) / Math.max(1, stops[i + 1] - stops[i]));
    // rest a little on every chapter so there is time to read
    at = i + (calm.matches ? f : clamp((f - 0.13) / 0.74));
  }
  return calm.matches ? Math.round(at) : at;
}
const near = (w, screens) => scrollY + innerHeight * (1 + screens) > w.top && scrollY - innerHeight * screens < w.bottom;

const hidden = (w) => !near(w, 0) || (w.prev && w.at <= -0.999) || (w.next && w.next.at > -0.001);
/** Open this world out of the hole in the one before it. */
function portal(w) {
  if (!w.prev) return;
  const p = clamp(w.at + 1), W = w.view.clientWidth, H = w.view.clientHeight;
  w.intro.style.opacity = smooth(0.7, 1, p);
  w.rim.hidden = p < 0.13 || p >= 1;
  if (p >= 1 || p <= 0) { w.view.style.clipPath = p ? '' : 'inset(50%)'; return; }
  const { x, y, r } = w.prev.scene?.exit?.() ?? { x: W / 2, y: H * 0.55, r: 60 };
  const reach = Math.max(x, W - x, y, H - y) * 1.25;
  const half = r * smooth(0, 0.14, p) + reach * Math.max(0, (p - 0.12) / 0.88) ** 2.2, round = half * 0.26;
  w.view.style.clipPath = `inset(${y - half}px ${W - x - half}px ${H - y - half}px ${x - half}px round ${round}px)`;
  Object.assign(w.rim.style, { left: `${x - half}px`, top: `${y - half}px`, width: `${half * 2}px`, height: `${half * 2}px`, borderRadius: `${round}px` });
}
/** Until a scene is ready, a still picture of the same chapter stands in for it. */
function standIn(w) {
  const i = Math.min(w.sections.length - 1, Math.max(0, Math.round(w.at))), src = w.sections[i].dataset.still;
  if (w.still !== src) { w.still = src; w.view.style.setProperty('--still', `url(${src})`); }
}

// ---------- drawing ----------
// Resizing empties the canvas, so whoever calls this draws again before the browser paints.
function fit(w) {
  w.scene.sway.cover = w.sections.map((s) => (s.querySelector('.slip')?.offsetHeight ?? 0) / w.view.clientHeight);
  w.scene.resize(w.view.clientWidth, w.view.clientHeight, w.ratio);
}
async function load(w) {
  w.loading = true;
  try {
    // screens inside the scenes are painted with this font
    const [{ createScene }] = await Promise.all([SCENES[w.name](), Promise.race([Promise.all([500, 700].map((n) => document.fonts.load(`${n} 20px "JetBrains Mono Variable"`))), new Promise((r) => setTimeout(r, 1500))]).catch(() => {})]);
    w.ratio = Math.min(devicePixelRatio, lite ? 1.6 : 2);
    const scene = createScene({ canvas: w.canvas, lite, words: words[w.name] });
    scene.resize(w.view.clientWidth, w.view.clientHeight, w.ratio);
    await Promise.race([scene.warm(), new Promise((r) => setTimeout(r, 6000))]);
    if (!deep()) { scene.dispose(); return; }
    w.scene = scene;
    if (w.name === 'dig') scene.print(shell);
    refit(w);
    w.canvas.addEventListener('webglcontextlost', goSimple);
    w.el.classList.add('live');
    setTimeout(() => { w.view.style.background = 'none'; }, 900);
    if (w.name === 'machine') $('#gate-row').hidden = false;
    if (!calm.matches) all('[data-hint]', w.el).forEach((e) => (e.hidden = false));
  } catch (e) { console.warn(`No 3D for ${w.name}, showing the simple version.`, e); goSimple(); }
}
/** Load the scene the visitor is at first, then the others while the page is quiet, so none is blank on arrival. */
let loading = false;
async function loadAll() {
  if (loading) return;
  loading = true;
  const away = (w) => Math.max(0, w.top - scrollY, scrollY - w.bottom), quiet = window.requestIdleCallback ?? ((f) => setTimeout(f, 200));
  for (let left; deep() && (left = worlds.filter((w) => !w.loading)).length; ) {
    await load(left.sort((a, b) => away(a) - away(b))[0]);
    await new Promise((r) => quiet(r, { timeout: 1500 }));
  }
}
const reading = () => all('.world section').findLast((s) => s.getBoundingClientRect().top < innerHeight * 0.6);
function goSimple() {
  if (!deep()) return;
  const here = reading();
  stop();
  root.classList.remove('deep');
  if (scrollY > 0) here?.scrollIntoView({ behavior: 'instant' }); // the simple version is shorter
  rail.hidden = true;
  labelSwitch();
}
function draw(w, time) {
  portal(w);
  w.scene.show(w.at, time, !calm.matches);
  for (const { el, name, at } of w.labels) {
    const show = Math.max(0, 1 - Math.abs(w.at - at) * 7);
    el.style.opacity = show;
    if (!show) continue;
    const p = w.scene.anchor(name);
    el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-190%)`;
  }
  // on tall screens a slip would cover the scene on its way out, so it fades between chapters
  const tall = innerWidth / innerHeight < 1.05;
  w.sections.forEach((s, i) => { const t = s.querySelector('.slip'); if (t) t.style.opacity = tall ? Math.min(1, Math.max(0, (0.42 - Math.abs(w.at - i)) * 7)) : ''; });
}
function refit(w) { if (w.scene && deep()) { fit(w); draw(w, calm.matches ? 0 : last / 1000); } }
function tick(ms) {
  raf = requestAnimationFrame(tick);
  const dt = Math.min(0.1, (ms - last) / 1000);
  last = ms;
  for (const w of worlds) {
    if (hidden(w) && Math.abs(target(w) - w.at) < 0.001) continue;
    if (!w.scene) { w.at = target(w); standIn(w); portal(w); continue; }
    if (!near(w, 0)) { w.at = target(w); portal(w); continue; }
    const to = target(w);
    if (calm.matches) { if (w.drawn !== to) { w.drawn = w.at = to; draw(w, 0); } continue; }
    w.at += (to - w.at) * (1 - Math.exp(-dt * 7));
    if (Math.abs(to - w.at) < 0.0004) w.at = to;
    const { sway: o } = w.scene;
    o.x += (sway.x - o.x) * Math.min(1, dt * 3); o.y += (sway.y - o.y) * Math.min(1, dt * 3);
    draw(w, ms / 1000);
    // a slow device gets fewer pixels, not fewer frames
    w.frames++; w.slow += dt;
    if (w.frames >= 45 && w.ratio <= 0.8 && w.slow / w.frames > 0.055 && ++w.heavy > 2) $('#slow').hidden = false;
    if (w.frames >= 45) {
      if (w.slow / w.frames > 0.024 && w.ratio > 0.8) { w.ratio = Math.max(0.8, w.ratio * 0.82); fit(w); draw(w, ms / 1000); }
      w.frames = w.slow = 0;
    }
  }
}
function start() { if (raf || document.hidden || !deep()) return; last = performance.now(); for (const w of worlds) { w.frames = w.slow = 0; w.drawn = -1; } raf = requestAnimationFrame(tick); }
function stop() { cancelAnimationFrame(raf); raf = 0; }

// ---------- hands on ----------
const sway = { x: 0, y: 0 };
const under = (e) => { const w = worlds.filter((q) => q.scene && q.at > -0.5 && q.view.getBoundingClientRect().top <= e.clientY && q.view.getBoundingClientRect().bottom > e.clientY).at(-1); return w && { w, x: e.clientX, y: e.clientY - w.view.getBoundingClientRect().top }; };
const OFF = 'a,button,input,summary,.slip,.site-header,.rail';

// ---------- moving by drag ----------
// Hold the mouse anywhere on a scene and pull it up, or move the handle at the edge. Touch already scrolls.
const DRAG = 2.4; // a scene is several screens long, so the page moves further than the hand
const rail = $('#rail'), scenesEl = $('#scenes');
let drag = null, glide = 0, justDragged = false;
const range = () => [scenesEl.offsetTop, scenesEl.offsetTop + scenesEl.offsetHeight - innerHeight];
const jump = (top) => scrollTo({ top, behavior: 'instant' });
function syncRail() {
  const [a, b] = range(), k = (scrollY - a) / (b - a);
  rail.hidden = !raf || k > 1.02;
  if (document.activeElement !== rail || !rail.matches(':active')) rail.value = Math.round(k * 1000);
}
rail.addEventListener('input', () => { const [a, b] = range(); cancelAnimationFrame(glide); jump(a + (rail.value / 1000) * (b - a)); });
addEventListener('scroll', syncRail, { passive: true });
addEventListener('pointerdown', (e) => {
  cancelAnimationFrame(glide);
  justDragged = false;
  if (e.pointerType !== 'mouse' || e.button !== 0 || !raf || !e.target.closest('.world') || e.target.closest(OFF)) return;
  drag = { y: e.clientY, from: scrollY, moved: false, speed: 0, lastY: e.clientY, lastT: e.timeStamp };
});
// pressing on a scene must not start a text selection
scenesEl.addEventListener('mousedown', (e) => { if (drag) { e.preventDefault(); document.activeElement?.blur(); } });
addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (!(e.buttons & 1)) { drop(); return; }
  if (!drag.moved && Math.abs(e.clientY - drag.y) < 6) return;
  drag.moved = true;
  root.style.cursor = 'grabbing';
  const dt = Math.max(1, e.timeStamp - drag.lastT);
  drag.speed += (((drag.lastY - e.clientY) * DRAG) / dt - drag.speed) * 0.4; // pixels per ms
  drag.lastY = e.clientY; drag.lastT = e.timeStamp;
  jump(drag.from + (drag.y - e.clientY) * DRAG);
});
function drop(e) {
  if (!drag) return;
  const { moved, lastT } = drag;
  let { speed } = drag, then = performance.now();
  drag = null;
  root.style.cursor = '';
  justDragged = moved;
  if (!moved || calm.matches || !e || e.timeStamp - lastT > 120) return;
  const slide = (t) => { const dt = Math.min(40, t - then); then = t; scrollBy({ top: speed * dt, behavior: 'instant' }); speed *= Math.exp(-dt / 260); if (Math.abs(speed) > 0.04) glide = requestAnimationFrame(slide); };
  glide = requestAnimationFrame(slide);
}
addEventListener('pointerup', drop);
addEventListener('pointercancel', () => drop());
addEventListener('blur', () => drop());
addEventListener('wheel', () => cancelAnimationFrame(glide), { passive: true });

addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { sway.x = (e.clientX / innerWidth) * 2 - 1; sway.y = (e.clientY / innerHeight) * 2 - 1; }
  if (!raf || calm.matches || drag?.moved) return;
  const free = !e.target.closest?.(OFF), u = free && under(e);
  if (u) u.w.scene.rub?.(u.x, u.y);
  if (e.pointerType === 'mouse') root.style.cursor = !u ? '' : u.w.scene.pick(u.x, u.y) ? 'pointer' : 'grab';
});
addEventListener('click', (e) => {
  if (justDragged || !raf || calm.matches || e.target.closest(OFF)) return;
  const u = under(e), hit = u && u.w.scene.pick(u.x, u.y);
  if (!hit) return;
  if (hit === 'tests') toggleTest(); else if (hit === 'terminal') $('#cmd').focus(); else if (hit === 'key:Enter') launch(); else u.w.scene.poke(hit);
});
const machine = worlds.find((w) => w.name === 'machine');
let typedAt = -Infinity;
addEventListener('keydown', (e) => {
  if (!raf || calm.matches || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,button,a') || !machine.scene || machine.at > 0.5 || !near(machine, 0)) return;
  if (e.code === 'Enter') { e.preventDefault(); launch(); return; }
  machine.scene.type(e.code, e.key);
  // Firefox opens its search on these two. Space scrolls the page, unless someone is in the middle of typing.
  if (['Quote', 'Slash'].includes(e.code) || (e.code === 'Space' && e.timeStamp - typedAt < 3000)) e.preventDefault();
  if (e.code !== 'Space' && e.key.length === 1) typedAt = e.timeStamp;
});
/** Press the gold key and follow it. */
function launch() {
  machine.scene?.type('Enter', 'Enter');
  setTimeout(() => $('#draft').scrollIntoView(), 280);
}
$('#start').addEventListener('click', (e) => { if (deep()) { e.preventDefault(); launch(); } });
function toggleTest() {
  const now = machine.scene?.poke('tests');
  if (!now) return;
  machine.drawn = -1;
  const gate = $('#gate'), button = $('#break');
  gate.textContent = now === 'broken' ? gate.dataset.blocked : gate.dataset.green;
  button.textContent = now === 'broken' ? button.dataset.fix : button.dataset.break;
}
$('#break').addEventListener('click', toggleTest);

// ---------- the old terminal ----------
const eggs = hideEggs({ words: words.eggs, calm });
const SECRETS = { 'sudo apt-get': eggs.cow, konami: eggs.hero, exit: eggs.off };
let shell = ['> hello, world', '', '> _'];
const { commands, notFound, tryHelp } = words.terminal, dig = worlds.find((w) => w.name === 'dig');
function runCommand(text) {
  const cmd = text.trim().toLowerCase().replace(/\s+/g, ' ').replace(/^(sudo )?apt(-get)?( moo)?$/, 'sudo apt-get').slice(0, 40);
  if (!cmd) return;
  const out = (Object.hasOwn(commands, cmd) ? commands[cmd] : [`${cmd.slice(0, 16)}: ${notFound}`, tryHelp]);
  shell = cmd === 'clear' ? ['> _'] : [...shell.slice(0, -1), '> ' + cmd, ...out, '> _'].slice(-24);
  dig.scene?.print(shell);
  dig.drawn = -1;
  $('#reply').textContent = cmd === 'clear' ? '' : out.join('\n');
  if (Object.hasOwn(SECRETS, cmd)) { $('#cmd').blur(); SECRETS[cmd](); }
}
$('#shell').addEventListener('submit', (e) => { e.preventDefault(); runCommand($('#cmd').value || 'help'); $('#cmd').value = ''; });
all('[data-cmd]').forEach((b) => b.addEventListener('click', () => runCommand(b.dataset.cmd)));

// ---------- 3D or simple ----------
const swap = $('#version');
function labelSwitch() { swap.textContent = deep() ? swap.dataset.simple : swap.dataset.deep; swap.hidden = false; }
function choose(version) {
  try { localStorage.setItem('scenes', version); } catch { /* private mode: the choice lasts for this page only */ }
  // Come back to the chapter they were reading. A reload restores the old scroll position, even with a
  // hash, and the two versions differ in height, so the next page scrolls there itself.
  const here = reading();
  if (here) {
    history.replaceState(null, '', '#' + here.id);
    try { sessionStorage.setItem('chapter', here.id); } catch { /* then the hash has to do */ }
  }
  location.reload();
}
function comeBack() {
  let id = null;
  try { id = sessionStorage.getItem('chapter'); sessionStorage.removeItem('chapter'); } catch { /* nothing saved */ }
  if (!id) return;
  const go = () => setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }));
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
}
comeBack();
swap.addEventListener('click', () => choose(deep() ? 'simple' : '3d'));
$('#slow button').addEventListener('click', () => choose('simple'));
labelSwitch();

// ---------- surroundings ----------
// A phone's address bar comes and goes while scrolling. That moves the stops, but the canvas keeps its size.
let size = '';
function resized() {
  measure();
  const now = [worlds[0].view.clientWidth, worlds[0].view.clientHeight, scenesEl.offsetHeight].join();
  if (now === size) return;
  size = now;
  for (const w of worlds) refit(w);
}
const sizes = new ResizeObserver(resized);
sizes.observe($('#scenes'));
addEventListener('resize', resized);
document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

if (deep()) {
  measure();
  for (const w of worlds) { w.at = target(w); standIn(w); portal(w); }
  start();
  syncRail();
  loadAll();
}
