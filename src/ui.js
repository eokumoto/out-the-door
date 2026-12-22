// Full-screen scenes. A scene is one 1600 x 900 SVG; buttons in it carry data-do="action".
export const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';

export function svgPoint(svg, e) {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return [p.x, p.y];
}

/**
 * Show a scene until it finishes. Resolves with the action that ended it.
 * @param {string|(() => string)} art
 * @param {object} opts label: for screen readers. on: { action: (element, scene) => result }; an action without a
 *   handler ends the scene, and a handler ends it by calling scene.done(). setup(scene) runs once.
 *   tick(dt, scene) runs every frame.
 */
export function scene(art, { label = '', on = {}, setup, tick, className = '' } = {}) {
  return new Promise((resolve) => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1600 900');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', label);
    svg.setAttribute('class', `scene ${className}`);
    const draw = () => { svg.innerHTML = typeof art === 'function' ? art() : art; };
    draw();
    let open = true;
    const self = {
      svg, draw,
      find: (q) => svg.querySelector(q),
      done(result) {
        if (!open) return;
        open = false;
        svg.remove();
        say(''); // hints belong to the scene that gave them
        resolve(result);
      },
    };
    const act = (e) => {
      const el = e.target.closest('[data-do]');
      if (!el || !open) return;
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      const name = el.dataset.do;
      if (on[name]) on[name](el, self); else self.done(name);
    };
    // Keep a drag alive on touch screens even if the thing under the finger gets redrawn.
    svg.addEventListener('pointerdown', (e) => {
      say(''); // you've started, so the hint can go
      if (e.target.closest('[data-do]')) return;
      try { svg.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
    });
    svg.addEventListener('click', act);
    svg.addEventListener('keydown', act);
    $('stage').append(svg);
    setup?.(self);
    if (tick) {
      let last = performance.now();
      const loop = (now) => {
        if (!open) return;
        if (!isPaused()) tick(Math.min(0.05, (now - last) / 1000), self);
        last = now;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  });
}

// The game stands still while a pop-up is open.
export const isPaused = () => Boolean(document.querySelector('dialog[open]'));

let sayTimer;
/** One short line in a spot of its own: along the top of a scene, along the bottom in the house. */
export function say(message, seconds = 2.2) {
  const el = $('say');
  el.textContent = message;
  el.hidden = !message;
  clearTimeout(sayTimer);
  if (message) sayTimer = setTimeout(() => { el.hidden = true; }, Math.min(seconds, 3) * 1000);
}

export const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(`out-the-door:${key}`)) ?? fallback; } catch { return fallback; } };
export const save = (key, value) => { try { localStorage.setItem(`out-the-door:${key}`, JSON.stringify(value)); } catch { /* private mode: play on without saving */ } };
export const isTouch = () => matchMedia('(pointer: coarse)').matches;
export const wait = async (ms) => { do await new Promise((r) => { setTimeout(r, ms); }); while (isPaused()); };
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
