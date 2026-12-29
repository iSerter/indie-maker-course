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
