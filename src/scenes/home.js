// Connects the home page to its 3D scenes: scroll position in, story moment out.
// Each .world has its own canvas. Its scene loads when it comes near and draws only while visible.
const root = document.documentElement, $ = (q) => document.querySelector(q), all = (q, el = document) => [...el.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), lite = matchMedia('(pointer: coarse), (max-width: 800px)').matches;
const SCENES = { machine: () => import('./machine/scene.js'), kitchen: () => import('./kitchen/scene.js'), dig: () => import('./dig/scene.js') };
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
  const world = { el, name: el.dataset.scene, view: el.querySelector('.view'), canvas: el.querySelector('canvas'), sections: all('section', el), labels, scene: null, loading: null, stops: [], at: 0, drawn: -1, ratio: 1, slow: 0, frames: 0 };
  return world;
});

// ---------- scroll to story ----------
function measure() {
  const vh = innerHeight;
  for (const w of worlds) {
    const base = w.el.offsetTop, n = w.sections.length;
    w.top = base; w.bottom = base + w.el.offsetHeight;
    w.stops = w.sections.map((s, i) => { const top = base + s.offsetTop, h = s.offsetHeight; return i === 0 ? top : i === n - 1 ? top + h - vh : top + (h - vh) * 0.5; });
  }
}
function target({ stops }) {
  let i = 0;
  while (i < stops.length - 2 && scrollY > stops[i + 1]) i++;
  const f = Math.min(1, Math.max(0, (scrollY - stops[i]) / Math.max(1, stops[i + 1] - stops[i])));
  if (calm.matches) return i + Math.round(f);
  // rest a little on every chapter so there is time to read
  return i + Math.min(1, Math.max(0, (f - 0.13) / 0.74));
}
const near = (w, screens) => scrollY + innerHeight * (1 + screens) > w.top && scrollY - innerHeight * screens < w.bottom;

// ---------- drawing ----------
// Resizing empties the canvas, so whoever calls this draws again before the browser paints.
function fit(w) { w.scene.resize(w.view.clientWidth, w.view.clientHeight, w.ratio); }
async function load(w) {
  if (w.loading || w.el.classList.contains('flat')) return;
  w.loading = true;
  try {
    // screens inside the scenes are painted with this font
    const [{ createScene }] = await Promise.all([SCENES[w.name](), Promise.race([Promise.all([500, 700].map((n) => document.fonts.load(`${n} 20px "JetBrains Mono Variable"`))), new Promise((r) => setTimeout(r, 1500))]).catch(() => {})]);
    w.ratio = Math.min(devicePixelRatio, lite ? 1.6 : 2);
    w.scene = createScene({ canvas: w.canvas, lite, words: words[w.name] });
    fit(w); w.scene.show(w.at = target(w), 0, !calm.matches);
    w.canvas.addEventListener('webglcontextlost', () => { w.scene = null; w.el.classList.add('flat'); });
    if (w.name === 'dig') w.scene.print(shell);
    w.el.classList.add('live');
    if (w.name === 'machine') $('#gate-row').hidden = false;
    if (!calm.matches) all('[data-hint]', w.el).forEach((e) => (e.hidden = false));
  } catch (e) { console.warn(`No 3D for ${w.name}, the text still works.`, e); w.el.classList.add('flat'); }
}
function draw(w, time) {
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
function refit(w) { if (w.scene) { fit(w); draw(w, calm.matches ? 0 : last / 1000); } }
function tick(ms) {
  raf = requestAnimationFrame(tick);
  const dt = Math.min(0.1, (ms - last) / 1000);
  last = ms;
  for (const w of worlds) {
    if (near(w, 1)) load(w);
    if (!w.scene || !near(w, 0)) continue;
    const to = target(w);
    if (calm.matches) { if (w.drawn !== to) { w.drawn = w.at = to; draw(w, 0); } continue; }
    w.at += (to - w.at) * (1 - Math.exp(-dt * 7));
    if (Math.abs(to - w.at) < 0.0004) w.at = to;
    const { sway: o } = w.scene;
    o.x += (sway.x - o.x) * Math.min(1, dt * 3); o.y += (sway.y - o.y) * Math.min(1, dt * 3);
    draw(w, ms / 1000);
    // a slow device gets fewer pixels, not fewer frames
    w.frames++; w.slow += dt;
    if (w.frames >= 45) {
      if (w.slow / w.frames > 0.024 && w.ratio > 0.8) { w.ratio = Math.max(0.8, w.ratio * 0.82); fit(w); draw(w, ms / 1000); }
      w.frames = w.slow = 0;
    }
  }
}
function start() { if (raf || document.hidden) return; last = performance.now(); for (const w of worlds) { w.frames = w.slow = 0; w.drawn = -1; } raf = requestAnimationFrame(tick); }
function stop() { cancelAnimationFrame(raf); raf = 0; }

// ---------- hands on ----------
const sway = { x: 0, y: 0 };
const under = (e) => { const w = worlds.find((q) => q.scene && q.view.getBoundingClientRect().top <= e.clientY && q.view.getBoundingClientRect().bottom > e.clientY); return w && { w, x: e.clientX, y: e.clientY - w.view.getBoundingClientRect().top }; };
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
  if (hit === 'tests') toggleTest(); else if (hit === 'terminal') $('#cmd').focus(); else u.w.scene.poke(hit);
});
const machine = worlds.find((w) => w.name === 'machine');
let typedAt = -Infinity;
addEventListener('keydown', (e) => {
  if (!raf || calm.matches || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,button,a') || !machine.scene || machine.at > 0.5 || !near(machine, 0)) return;
  machine.scene.type(e.code, e.key);
  // Firefox opens its search on these two. Space scrolls the page, unless someone is in the middle of typing.
  if (['Quote', 'Slash'].includes(e.code) || (e.code === 'Space' && e.timeStamp - typedAt < 3000)) e.preventDefault();
  if (e.code !== 'Space' && e.key.length === 1) typedAt = e.timeStamp;
});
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
let shell = ['> hello, world', '', '> _'];
const { commands, notFound, tryHelp } = words.terminal, dig = worlds.find((w) => w.name === 'dig');
function runCommand(text) {
  const cmd = text.trim().toLowerCase().slice(0, 40);
  if (!cmd) return;
  const out = (Object.hasOwn(commands, cmd) ? commands[cmd] : [`${cmd.slice(0, 16)}: ${notFound}`, tryHelp]);
  shell = cmd === 'clear' ? ['> _'] : [...shell.slice(0, -1), '> ' + cmd, ...out, '> _'].slice(-24);
  dig.scene?.print(shell);
  dig.drawn = -1;
  $('#reply').textContent = cmd === 'clear' ? '' : out.join('\n');
}
$('#shell').addEventListener('submit', (e) => { e.preventDefault(); runCommand($('#cmd').value || 'help'); $('#cmd').value = ''; });
all('[data-cmd]').forEach((b) => b.addEventListener('click', () => runCommand(b.dataset.cmd)));

// ---------- surroundings ----------
const sizes = new ResizeObserver(() => { measure(); for (const w of worlds) refit(w); });
sizes.observe($('#scenes'));
addEventListener('resize', () => { measure(); for (const w of worlds) refit(w); });
document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

if (document.createElement('canvas').getContext('webgl2')) {
  measure();
  for (const w of worlds) w.at = target(w);
  start();
  syncRail();
} else for (const w of worlds) w.el.classList.add('flat');
