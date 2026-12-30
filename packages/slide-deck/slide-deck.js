/**
 * Indie Maker Course — Slide Deck Controller (zero dependencies)
 *
 * Load with <script defer>, not type="module": browsers block modules over file://,
 * and decks must open with a double-click.
 *
 * Keys: → / Space next · ← previous · Home / End · O or G overview · N notes · F fullscreen · P pause clips
 * Links: #slide-3 opens slide 3; #slide-3.2 opens it with two steps shown; #slide-3.all with all.
 * Embeds: add ?embed to hide the controls (keys and clicks still work), e.g. in an <iframe>.
 */

(() => {
  "use strict";

  const SLIDE_W = 1920;
  const SLIDE_H = 1080;
  const IDLE_MS = 2500;

  // ── Code highlighting ───────────────────────────────────────────────────────

  const KEYWORDS = {
    ts: "as async await break case catch class const continue default else enum export extends finally for from function if implements import in instanceof interface let new null of return satisfies switch this throw true false try type typeof undefined while",
    python: "and as assert async await break class continue def elif else except False finally for from if import in is lambda match case None nonlocal not or pass raise return True try while with yield",
    go: "break case chan const continue default defer else fallthrough false for func go if import interface map nil package range return select struct switch true type var",
    json: "true false null",
    sql: "SELECT FROM WHERE AND OR NOT IN IS NULL AS JOIN LEFT RIGHT INNER OUTER ON GROUP BY ORDER LIMIT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE INDEX INTERVAL NOW TRUE FALSE CASE WHEN THEN ELSE END DISTINCT HAVING",
    yaml: "true false null yes no",
  };
  const ALIASES = { js: "ts", tsx: "ts", javascript: "ts", typescript: "ts", py: "python", yml: "yaml" };

  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function highlight(source, lang) {
    const words = KEYWORDS[lang];
    if (!words) return escapeHtml(source);
    const comment = { python: "#[^\\n]*", yaml: "#[^\\n]*", sql: "--[^\\n]*", json: "(?!)" }[lang] || "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
    const triple = lang === "python" ? '"""[\\s\\S]*?"""|' : "";
    const pattern = new RegExp(
      [
        `(?<comment>${comment})`,
        `(?<string>${triple}"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)`,
        `(?<number>\\b\\d[\\d_.]*\\b)`,
        `(?<keyword>(?<![.\\w])(?:${words.split(" ").join("|")})\\b)`,
      ].join("|"),
      "g"
    );
    let html = "";
    let last = 0;
    for (const match of source.matchAll(pattern)) {
      const kind = Object.keys(match.groups).find((key) => match.groups[key] !== undefined);
      // Close and reopen spans at newlines so each line can be wrapped on its own
      const token = escapeHtml(match[0]).replace(/\n/g, `</span>\n<span class="tok-${kind}">`);
      html += `${escapeHtml(source.slice(last, match.index))}<span class="tok-${kind}">${token}</span>`;
      last = match.index + match[0].length;
    }
    return html + escapeHtml(source.slice(last));
  }

  /** "4-6,9" → Set { 4, 5, 6, 9 } */
  function parseLines(spec) {
    const lines = new Set();
    for (const part of (spec || "").split(",").filter(Boolean)) {
      const [from, to = from] = part.split("-").map(Number);
      for (let n = from; n <= to; n++) lines.add(n);
    }
    return lines;
  }

  function renderCode(pre) {
    const code = pre.querySelector("code") || pre;
    const lang = (pre.dataset.lang || "").toLowerCase();
    const focus = parseLines(pre.dataset.lines);
    const source = code.textContent.replace(/^\n|\s+$/g, "");
    code.innerHTML = highlight(source, ALIASES[lang] || lang)
      .split("\n")
      .map((line, i) => `<span class="line${focus.has(i + 1) ? " is-focus" : ""}">${line}</span>`)
      .join("");
    pre.classList.toggle("has-focus", focus.size > 0);
  }

  // ── Deck ────────────────────────────────────────────────────────────────────

  function initDeck() {
    const deck = document.querySelector(".deck");
    const slides = deck ? Array.from(deck.querySelectorAll(".slide")) : [];
    if (slides.length === 0) return;

    const root = document.documentElement;
    const body = document.body;
    const lessonName = document.title.split(" — ")[0];
    const isEmbed = new URLSearchParams(location.search).has("embed");
    let current = 0;

    deck.querySelectorAll(".code pre").forEach(renderCode);

    const frames = slides.map((slide, i) => {
      const frame = document.createElement("div");
      frame.className = "slide-frame";
      // Named, so a light slide stays light when the page around it is dark
      slide.dataset.theme ||= "light";
      slide.replaceWith(frame);
      frame.append(slide);

      const foot = document.createElement("div");
      foot.className = "slide-foot";
      const name = document.createElement("span");
      // The title slide already says the lesson name in large type
      name.textContent = slide.dataset.layout === "title" ? "Indie Maker Course" : lessonName;
      const number = document.createElement("span");
      number.textContent = String(i + 1);
      foot.append(name, number);
      slide.append(foot);
      return frame;
    });

    const hud = document.createElement("nav");
    hud.className = "deck-hud";
    hud.setAttribute("aria-label", "Slide controls");
    hud.innerHTML = `
      <button type="button" class="deck-btn" data-action="prev" aria-label="Previous" title="Previous (←)"><svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5"/></svg></button>
      <span class="deck-counter" aria-live="polite"></span>
      <button type="button" class="deck-btn" data-action="next" aria-label="Next" title="Next (→ or Space)"><svg viewBox="0 0 16 16"><path d="m6 3 5 5-5 5"/></svg></button>
      <button type="button" class="deck-btn" data-action="overview" aria-pressed="false" title="All slides (O)">All slides</button>
      <button type="button" class="deck-btn" data-action="notes" aria-pressed="false" title="Speaker notes (N)">Notes</button>`;
    const drawer = document.createElement("aside");
    drawer.className = "deck-notes-drawer";
    drawer.hidden = true;
    drawer.innerHTML = `<h4>Speaker notes</h4><p></p>`;
    body.append(hud, drawer);

    const counter = hud.querySelector(".deck-counter");
    const button = (action) => hud.querySelector(`[data-action="${action}"]`);
    const isOverview = () => body.classList.contains("is-overview");
    const steps = (slide) => Array.from(slide.querySelectorAll(".step"));

    function fit() {
      const scale = isOverview()
        ? frames[0].clientWidth / SLIDE_W
        : Math.min(innerWidth / SLIDE_W, innerHeight / SLIDE_H);
      root.style.setProperty("--scale", String(scale));
    }

    function writeHash() {
      const shown = slides[current].querySelectorAll(".step.is-revealed").length;
      history.replaceState(null, "", `#slide-${current + 1}${shown ? `.${shown}` : ""}`);
    }

    // Clips (<video muted loop playsinline poster>) play only on the slide being shown. People who
    // ask their computer for less motion see the poster, and P pauses or plays.
    let clipsPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function playClips() {
      deck.querySelectorAll("video").forEach((clip) => {
        if (!clipsPaused && !isOverview() && slides[current].contains(clip)) clip.play().catch(() => {});
        else clip.pause();
      });
    }

    function goTo(index, shownSteps = 0) {
      current = Math.max(0, Math.min(slides.length - 1, index));
      frames.forEach((frame, i) => frame.classList.toggle("is-active", i === current));
      const slide = slides[current];
      steps(slide).forEach((el, i) => el.classList.toggle("is-revealed", i < shownSteps));
      counter.textContent = `${current + 1} / ${slides.length}`;
      drawer.querySelector("p").textContent =
        slide.querySelector(".notes")?.textContent.trim().replace(/\s+/g, " ") || "No notes for this slide.";
      // Letterbox bars take the slide's own background
      body.dataset.theme = slide.dataset.theme;
      playClips();
      writeHash();
    }

    function setOverview(on) {
      body.classList.toggle("is-overview", on);
      button("overview").setAttribute("aria-pressed", String(on));
      fit();
      playClips();
      if (on) frames[current].scrollIntoView({ block: "center" });
    }

    function setNotes(on) {
      drawer.hidden = !on;
      button("notes").setAttribute("aria-pressed", String(on));
    }

    function next() {
      if (isOverview()) return setOverview(false);
      const pending = slides[current].querySelector(".step:not(.is-revealed)");
      if (pending) {
        pending.classList.add("is-revealed");
        writeHash();
      } else if (current < slides.length - 1) {
        goTo(current + 1);
      }
    }

    function prev() {
      if (isOverview()) return setOverview(false);
      const shown = steps(slides[current]).filter((el) => el.classList.contains("is-revealed"));
      if (shown.length > 0) {
        shown.at(-1).classList.remove("is-revealed");
        writeHash();
      } else if (current > 0) {
        goTo(current - 1, Infinity);
      }
    }

    function toggleFullscreen() {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else root.requestFullscreen?.();
    }

    function openFromHash() {
      const match = location.hash.match(/^#slide-(\d+)(?:\.(\d+|all))?$/);
      if (!match) return goTo(0);
      goTo(Number(match[1]) - 1, match[2] === "all" ? Infinity : Number(match[2] || 0));
    }

    const actions = {
      prev,
      next,
      overview: () => setOverview(!isOverview()),
      notes: () => setNotes(drawer.hidden),
    };

    hud.addEventListener("click", (event) => {
      actions[event.target.closest("[data-action]")?.dataset.action]?.();
    });

    frames.forEach((frame, i) => {
      frame.addEventListener("click", () => {
        if (isOverview()) {
          setOverview(false);
          goTo(i);
        } else if (isEmbed) {
          next();
        }
      });
    });

    const keys = {
      ArrowRight: next,
      PageDown: next,
      " ": next,
      ArrowLeft: prev,
      PageUp: prev,
      Home: () => goTo(0),
      End: () => goTo(slides.length - 1, Infinity),
      o: actions.overview,
      g: actions.overview,
      n: actions.notes,
      f: toggleFullscreen,
      p: () => {
        clipsPaused = !clipsPaused;
        playClips();
      },
      Escape: () => {
        setOverview(false);
        setNotes(false);
      },
    };

    addEventListener("keydown", (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      // Space on a focused button should press that button
      if (event.key === " " && event.target.closest?.("button")) return;
      const run = keys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!run) return;
      event.preventDefault();
      run();
    });

    let idleTimer;
    function wake() {
      body.classList.remove("is-idle");
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => body.classList.toggle("is-idle", !isOverview()), IDLE_MS);
    }
    for (const type of ["pointermove", "pointerdown", "focusin"]) addEventListener(type, wake);

    addEventListener("resize", fit);
    addEventListener("hashchange", openFromHash);

    body.classList.toggle("is-embed", isEmbed);
    deck.classList.add("is-ready");
    openFromHash();
    fit();
    wake();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initDeck);
  else initDeck();
})();
