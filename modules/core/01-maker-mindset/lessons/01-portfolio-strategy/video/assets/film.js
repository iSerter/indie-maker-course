/**
 * Helpers shared by the scenes. Everything is a function of timeline time.
 *
 *   const { tl, cue, end } = film.scene("receipt");
 *   tl.fromTo("#x", {...}, {...}, cue("amount"));   // the moment "eighty-nine" is spoken
 */
window.film = {
  scene(id) {
    const cues = window.__cues[id];
    const cue = (name, offset = 0) => {
      if (!(name in cues)) throw new Error(`No cue "${name}" in scene "${id}"`);
      return Math.max(0, cues[name] + offset);
    };
    return { tl: gsap.timeline({ paused: true }), cue, end: cues.end };
  },

  /** Eases by role, so entrances, moves and exits never share one curve. */
  ease: { enter: "expo.out", move: "power3.inOut", camera: "power2.inOut", exit: "power3.in", land: "back.out(1.5)" },

  /**
   * Moves a camera over a world larger than the frame. `keys` are places to be: at time `t` the camera
   * has arrived at world point (x, y) with zoom `s`, after a move of `d` seconds.
   */
  camera(tl, selector, end, keys) {
    const el = document.querySelector(selector);
    const at = (time) => {
      let [now, i] = [keys[0], 1];
      for (; i < keys.length && time >= keys[i].t - (keys[i].d ?? 1); i++) {
        const to = keys[i];
        const p = gsap.parseEase(to.ease || "power2.inOut")(Math.min(1, Math.max(0, (time - (to.t - (to.d ?? 1))) / (to.d ?? 1))));
        const s = now.s * Math.pow(to.s / now.s, p);
        // Travel follows the zoom, so the target stays on course while the frame grows
        const q = Math.abs(to.s - now.s) < 0.001 ? p : (1 / now.s - 1 / s) / (1 / now.s - 1 / to.s);
        now = { x: now.x + (to.x - now.x) * q, y: now.y + (to.y - now.y) * q, s };
      }
      return now;
    };
    const place = (time) => {
      const { x, y, s } = at(time);
      el.style.transform = `translate(${960 - x * s}px, ${540 - y * s}px) scale(${s})`;
    };
    const clock = { t: 0 };
    tl.fromTo(clock, { t: 0 }, { t: end, duration: end, ease: "none", onUpdate: () => place(clock.t) }, 0);
    place(0);
  },

  /** Repeatable noise in [0, 1) for scatter that must look the same on every render. */
  noise(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  },

  /** Counts a number up inside an element. */
  count(tl, selector, from, to, at, duration, format = String) {
    const el = document.querySelector(selector);
    const state = { v: from };
    tl.fromTo(state, { v: from }, { v: to, duration, ease: "power2.out", onUpdate: () => (el.textContent = format(Math.round(state.v))) }, at);
  },
};
