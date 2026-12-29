/**
 * Turns tokens.json (the only hand-edited source) into tokens.css, and checks that
 * every text/background pair stays readable. Used by `pnpm tokens:sync` and `pnpm validate`.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
export const TOKENS_CSS_PATH = path.join(DIR, "tokens.css");
const SYNC_HEADER =
  "/* AUTO-SYNCED from packages/design-tokens/tokens.css — run `pnpm tokens:sync` to update. */\n\n";

const MIN_CONTRAST = 4.5;

export function loadTokens() {
  return JSON.parse(fs.readFileSync(path.join(DIR, "tokens.json"), "utf8"));
}

const kebab = (key) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function scale(prefix, values) {
  return Object.entries(values).map(([k, v]) => `  --imc-${prefix}-${kebab(k)}: ${v};`);
}

function themeLines(theme, meanings) {
  const lines = [
    ...scale("bg", theme.bg),
    ...scale("border", theme.border),
    ...scale("text", theme.text),
  ];
  for (const [name, c] of Object.entries(theme.semantic)) {
    if (meanings) lines.push("", `  /* ${meanings[name]} */`);
    lines.push(`  --imc-${name}: ${c.base};`);
    lines.push(...scale(name, { ink: c.ink, soft: c.soft, border: c.border }));
  }
  return lines;
}

export function renderTokensCss(t = loadTokens()) {
  return [
    "/*",
    ` * ${t.brand} — Design Tokens v${t.version}`,
    " * GENERATED from tokens.json. Edit that file, then run `pnpm tokens:sync`.",
    " *",
    " * Per concept: base = strokes and fills, -ink = text, -soft = panel fill, -border = quiet outline.",
    " */",
    "",
    ':root,',
    '[data-theme="light"] {',
    "  color-scheme: light;",
    ...themeLines(t.themes.light, t.semanticMeaning),
    "",
    "  /* Code syntax: deliberately not concept colours; always on a dark panel */",
    ...scale("syntax", t.syntax),
    "",
    "  /* Type (px values are for the 1920x1080 canvas) */",
    ...scale("font", t.font),
    ...scale("size", t.size),
    ...scale("tracking", t.tracking),
    "",
    "  /* Space, shape, motion */",
    ...scale("space", t.space),
    ...scale("radius", t.radius),
    ...scale("stroke", t.stroke),
    ...scale("motion", t.motion),
    ...scale("shadow", t.shadow),
    "}",
    "",
    "/* Dark accent: put data-theme=\"ink\" on any slide, scene or code panel */",
    '[data-theme="ink"] {',
    "  color-scheme: dark;",
    ...themeLines(t.themes.ink),
    "}",
    "",
    "/* Cobalt covers: data-theme=\"cover\" for openings and takeaways */",
    '[data-theme="cover"] {',
    "  color-scheme: light;",
    ...themeLines(t.themes.cover),
    "}",
    "",
  ].join("\n");
}

/**
 * The design files a video project carries, as [path inside the project, content].
 * Fonts travel with the video: the renderer looks families up by literal name, and ours sit
 * behind CSS variables, so without files a render silently falls back to Arial.
 */
export function videoDesignFiles(t = loadTokens()) {
  const faces = fs
    .readFileSync(path.join(DIR, "fonts.css"), "utf8")
    .match(/@font-face \{[^}]*\}/g)
    .filter((face) => !face.includes("latin-ext"));
  const fonts = faces.map((face) => face.match(/fonts\/([^"]+)/)[1]);
  const css = `${SYNC_HEADER}${faces.join("\n\n").replaceAll("./fonts/", "../fonts/")}\n\n${renderTokensCss(t)}`;
  return [
    ["assets/styles/tokens.css", Buffer.from(css)],
    ...fonts.map((name) => [`assets/fonts/${name}`, fs.readFileSync(path.join(DIR, "fonts", name))]),
  ];
}

const ICONS = path.join(DIR, "..", "icons");

/** Icons a video's scenes name as assets/icons/<name>.svg. The video carries its own copies. */
function videoIcons(videoDir) {
  const scenes = path.join(videoDir, "compositions");
  const files = fs.existsSync(scenes) ? fs.readdirSync(scenes).filter((f) => f.endsWith(".html")) : [];
  const names = new Set(files.flatMap((f) => [...fs.readFileSync(path.join(scenes, f), "utf8").matchAll(/assets\/icons\/([\w-]+)\.svg/g)].map((m) => m[1])));
  return [...names].sort().map((name) => {
    const source = path.join(ICONS, `${name}.svg`);
    if (!fs.existsSync(source)) throw new Error(`${videoDir} uses an icon that doesn't exist: ${name}. Add it with \`pnpm icon ${name}\``);
    return [`assets/icons/${name}.svg`, fs.readFileSync(source)];
  });
}

export function syncVideoDesign(videoDir) {
  for (const [file, content] of [...videoDesignFiles(), ...videoIcons(videoDir)]) {
    const out = path.join(videoDir, file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, content);
  }
}

/** Files that are missing or differ from the shared design. */
export function staleVideoDesign(videoDir) {
  return [...videoDesignFiles(), ...videoIcons(videoDir)]
    .filter(([file, content]) => {
      const out = path.join(videoDir, file);
      return !fs.existsSync(out) || !fs.readFileSync(out).equals(content);
    })
    .map(([file]) => file);
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Returns one message per text/background pair below WCAG AA. */
export function contrastFailures(t = loadTokens()) {
  const failures = [];
  const check = (label, fg, bg) => {
    const ratio = contrast(fg, bg);
    if (ratio < MIN_CONTRAST) failures.push(`${label} is ${ratio.toFixed(2)}:1, needs ${MIN_CONTRAST}:1`);
  };
  for (const [name, theme] of Object.entries(t.themes)) {
    const { canvas, surface } = theme.bg;
    for (const key of ["primary", "secondary", "muted"]) {
      check(`${name}: text.${key} on canvas`, theme.text[key], canvas);
      check(`${name}: text.${key} on surface`, theme.text[key], surface);
    }
    for (const [concept, c] of Object.entries(theme.semantic)) {
      check(`${name}: ${concept}.ink on canvas`, c.ink, canvas);
      check(`${name}: ${concept}.ink on surface`, c.ink, surface);
      check(`${name}: ${concept}.ink on its soft fill`, c.ink, c.soft);
      check(`${name}: text.secondary on ${concept}.soft`, theme.text.secondary, c.soft);
    }
  }
  for (const [key, color] of Object.entries(t.syntax)) {
    check(`syntax.${key} on code panel`, color, t.themes.ink.bg.code);
  }
  return failures;
}
