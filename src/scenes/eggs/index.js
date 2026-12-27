// Easter eggs. "sudo apt-get" turns on super cow powers, and the Konami code calls Patch, who fixes a bug.
// Both can be typed anywhere on the page or in the old terminal. On a phone, tap a gold label five times:
// the kitchen's brings the cows, the others bring Patch.
const CODE = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a', LAST = CODE.split(' ').length, COW = 'sudo apt-get';

export function hideEggs({ words, calm }) {
  const box = document.querySelector('#egg'), text = box.querySelector('span'), exit = box.querySelector('button');
  let show = null, loading = false, powers = false, timer = 0;

  function say(line, keep = false) {
    clearTimeout(timer);
    text.textContent = words[line];
    box.hidden = false;
    exit.hidden = !powers;
    if (!keep) timer = setTimeout(rest, 4500);
  }
  function rest() { if (powers) say('powers', true); else box.hidden = true; }
  function close() { show?.stop(); show?.canvas.remove(); show = null; }
  /** The moving part. Without WebGL the words still tell the joke. */
  async function start(name, ...lines) {
    if (loading) return;
    loading = true;
    close();
    try {
      const { createShow } = await import('./show.js'), canvas = document.createElement('canvas');
      canvas.className = 'egg-show';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.append(canvas);
      try { show = createShow({ canvas, calm: calm.matches, say, done: () => { canvas.classList.remove('dim'); if (!powers) close(); } }); } catch (e) { canvas.remove(); throw e; }
      show.canvas = canvas;
      canvas.classList.add('dim');
      show[name]();
    } catch (e) {
      console.warn('No show for this one.', e);
      say(lines[0]);
      timer = setTimeout(() => say(lines[1]), 2500);
    }
    loading = false;
  }
  const cow = () => { if (loading) return; powers = true; start('herd', 'cow', 'level'); };
  const hero = () => start('hero', 'bug', 'fixed');
  function off() { if (!powers && !show) return; powers = false; close(); box.hidden = true; }
  exit.addEventListener('click', off);

  // ---------- keyboard ----------
  let keys = [], typed = '', ignoreEnter = 0;
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input,textarea')) return;
    if (e.key === 'Escape') { off(); return; }
    // people press Enter after a command, and here that key would also start the first scene
    if (e.key === 'Enter' && e.timeStamp < ignoreEnter) { ignoreEnter = 0; e.preventDefault(); e.stopImmediatePropagation(); return; }
    keys = [...keys, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-LAST);
    if (e.key.length === 1) typed = (typed + e.key.toLowerCase()).slice(-COW.length);
    if (e.key === ' ' && (typed.endsWith('sudo ') || e.timeStamp < ignoreEnter)) e.preventDefault(); // not a page down this time
    if (keys.join(' ') === CODE) { keys = []; hero(); }
    if (typed === COW) { typed = ''; ignoreEnter = e.timeStamp + 6000; cow(); } // "moo" may still follow
  }, { capture: true });

  // ---------- touch and mouse ----------
  let taps = [], from = null;
  for (const label of document.querySelectorAll('.world .step')) {
    label.addEventListener('click', (e) => {
      taps = [...taps.filter((t) => e.timeStamp - t < 2000), e.timeStamp];
      if (taps.length < 5) return;
      taps = [];
      if (label.closest('.world').dataset.scene === 'kitchen') cow(); else hero();
    });
  }
  addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
  addEventListener('click', (e) => {
    if (!powers || !show || calm.matches || !from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8 || e.target.closest('a,button,input,summary,.step')) return;
    show.summon(e.clientX, e.clientY);
  });
  return { cow, hero, off };
}
