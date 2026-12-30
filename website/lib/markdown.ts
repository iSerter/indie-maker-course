import fs from "node:fs";
import path from "node:path";
import { Marked } from "marked";
import { createCssVariablesTheme, createHighlighter } from "shiki";
import { withBase } from "./site";

const theme = createCssVariablesTheme({ name: "imc", variablePrefix: "--shiki-" });
const LANGS = ["ts", "tsx", "js", "json", "python", "go", "bash", "sql", "yaml", "toml", "html", "css", "diff", "docker"];
const highlighter = createHighlighter({ themes: [theme], langs: LANGS });

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const slugify = (html: string) =>
  html.replace(/<[^>]+>|&\w+;/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * SVG figures are placed in the page itself, so their labels use the site's fonts. Photos and screenshots
 * come from the lesson's slides/assets/, which scripts/copy-content.mjs copies along with the deck.
 * If wall.jpg has a wall.mp4 beside it, the page plays that short silent clip, and people who ask
 * their computer for less motion see the picture. GitHub always shows the picture.
 */
function figure(href: string, alt: string, dir: string) {
  const file = path.resolve(dir, href);
  const photo = file.replaceAll(path.sep, "/").match(/\/(modules\/[^/]+\/[^/]+\/lessons\/[^/]+\/slides\/assets\/[^/]+\.(?:jpg|png|webp))$/);
  if (photo && fs.existsSync(file)) {
    const src = withBase(`/content/${photo[1]}`);
    const label = escapeHtml(alt).replace(/"/g, "&quot;");
    const img = `<img src="${src}" alt="${label}" />`;
    const toMp4 = (name: string) => name.replace(/\.\w+$/, ".mp4");
    if (!fs.existsSync(toMp4(file))) return `<figure class="photo">${img}</figure>\n`;
    return `<figure class="photo has-clip"><video src="${toMp4(src)}" poster="${src}" aria-label="${label}" autoplay muted loop playsinline controls></video>${img}</figure>\n`;
  }
  if (!href.endsWith(".svg") || !fs.existsSync(file)) throw new Error(`Tutorial figure not found, or neither an SVG nor a picture in slides/assets/: ${href} in ${dir}`);
  const svg = fs.readFileSync(file, "utf8").replace(/aria-label="[^"]*"/, () => `aria-label="${escapeHtml(alt).replace(/"/g, "&quot;")}"`);
  return `<figure class="figure" tabindex="0">${svg}</figure>\n`;
}

/** "../01-first/tutorial.md" works on GitHub; here it becomes the page of that lesson in the same course. */
function lessonHref(href: string, dir: string) {
  if (/^[a-z]+:|^#/i.test(href)) return href;
  const [file, hash] = path.resolve(dir, href).split("#");
  const lesson = file.replaceAll(path.sep, "/").match(/\/modules\/([^/]+)\/([^/]+)\/lessons\/([^/]+)\/tutorial\.md$/);
  if (!lesson || !fs.existsSync(file)) throw new Error(`Tutorial link is not a web address or another lesson's tutorial.md: ${href} in ${dir}`);
  return `../../../${lesson.slice(1).join("/")}/${hash ? `#${hash}` : ""}`;
}

/** Renders a tutorial. Its title and metadata line are dropped: the page header shows both. */
export async function renderTutorial(source: string, dir: string) {
  const { codeToHtml, getLoadedLanguages } = await highlighter;
  const known = new Set<string>(getLoadedLanguages());
  const body = source
    .replace(/^\s*# .*\n/, "")
    .replace(/^\s*> \*\*Track:\*\*.*\n/, "")
    .replace(/^---$/gm, "");

  const marked = new Marked({
    gfm: true,
    walkTokens(token) {
      if (token.type === "link") token.href = lessonHref(token.href, dir);
    },
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        return `<h${depth} id="${slugify(html)}">${html}</h${depth}>\n`;
      },
      // An image alone in its paragraph is a figure; <p> can't hold a <figure>
      paragraph({ tokens }) {
        const [only] = tokens;
        if (tokens.length === 1 && only.type === "image") return figure(only.href, only.text, dir);
        return `<p>${this.parser.parseInline(tokens)}</p>\n`;
      },
      code({ text, lang }) {
        const html =
          lang && known.has(lang)
            ? codeToHtml(text, { lang, theme: "imc" })
            : `<pre tabindex="0"><code>${escapeHtml(text)}</code></pre>`;
        return `<div class="code-block" data-theme="ink">${html}</div>\n`;
      },
      table(token) {
        const cell = (c: (typeof token.header)[number], tag: string) =>
          `<${tag}${c.align ? ` style="text-align: ${c.align}"` : ""}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        const head = token.header.map((c) => cell(c, "th")).join("");
        const rows = token.rows.map((row) => `<tr>${row.map((c) => cell(c, "td")).join("")}</tr>`).join("");
        return `<div class="table-scroll" tabindex="0"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
      },
    },
  });
  return marked.parse(body);
}
