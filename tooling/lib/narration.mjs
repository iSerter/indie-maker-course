/**
 * Script parsing, word matching and film timing for `pnpm video:voice`. Pure functions.
 *
 * A line of narration may contain cues: "It holds the [ticket]ticket" names the moment the
 * next word is spoken, so animation can ask for cue("ticket") instead of a number.
 */

const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = ",,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety".split(",");

function spell(n) {
  if (n < 20) return [ONES[n]];
  if (n < 100) return [TENS[Math.floor(n / 10)], ...(n % 10 ? [ONES[n % 10]] : [])];
  if (n < 1000) return [ONES[Math.floor(n / 100)], "hundred", ...(n % 100 ? spell(n % 100) : [])];
  return [...spell(Math.floor(n / 1000)), "thousand", ...(n % 1000 ? spell(n % 1000) : [])];
}

/** Lower-case words with numbers spelled out, so "$89" and "eighty-nine dollars" match. */
export function words(text) {
  return text
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/\$(\d[\d,]*)/g, "$1 dollars")
    .replace(/(\d),(?=\d{3})/g, "$1")
    .replace(/[^a-z0-9']+/g, " ")
    .split(" ")
    .filter((w) => /[a-z0-9]/.test(w))
    .flatMap((w) => (/^\d{1,6}$/.test(w) ? spell(Number(w)) : [w]));
}

/** "the [ticket]ticket" → { text: "the ticket", cues: [{ id: "ticket", word: 1 }] } */
export function parseLine(source) {
  const cues = [];
  let text = "";
  for (const part of source.split(/(\[[\w-]+\])/)) {
    const id = part.match(/^\[([\w-]+)\]$/)?.[1];
    if (id) cues.push({ id, word: words(text).length });
    else text += part;
  }
  return { text, cues };
}

/** Edit-distance table between two word lists. */
function distances(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d;
}

export const wordErrors = (expected, heard) => distances(expected, heard)[expected.length][heard.length];

/** Gives every expected word a { start, end }, filling words the transcript missed from their neighbours. */
export function align(expected, heard, duration) {
  const d = distances(expected, heard.map((h) => h.word));
  const times = Array(expected.length).fill(null);
  let i = expected.length;
  let j = heard.length;
  while (i > 0 && j > 0) {
    const same = expected[i - 1] === heard[j - 1].word;
    if (d[i][j] === d[i - 1][j - 1] + (same ? 0 : 1)) {
      times[--i] = { start: heard[--j].start, end: heard[j].end };
    } else if (d[i][j] === d[i - 1][j] + 1) i--;
    else j--;
  }
  for (let k = 0; k < times.length; k++) {
    if (times[k]) continue;
    let next = k;
    while (next < times.length && !times[next]) next++;
    const from = k ? times[k - 1].end : 0;
    const to = next < times.length ? times[next].start : duration;
    const step = Math.max(0, to - from) / (next - k);
    for (let n = k; n < next; n++) times[n] = { start: from + (n - k) * step, end: from + (n - k + 1) * step };
  }
  return times.map(({ start, end }) => ({ start: Math.min(start, duration), end: Math.min(end, duration) }));
}

/** A scene with no voice yet: every word takes the same time, at the pace the finished voice aims for. */
export function estimate(scene, wpm = 155) {
  const each = 60 / wpm;
  const parts = scene.lines.map((line) => {
    const parsed = parseLine(line.text);
    const times = words(parsed.text).map((_, i) => ({ start: i * each, end: (i + 0.9) * each }));
    return { ...parsed, pause: line.pause || 0, times, take: { duration: times.length * each } };
  });
  return { ...scene, parts, audio: parts.reduce((sum, p) => sum + p.take.duration + p.pause, 0) };
}

const FPS = 30;
const toFrame = (t) => Math.round(t * FPS) / FPS;
const round = (t) => Math.round(t * 1000) / 1000;

/** Lays the scenes end to end and turns every cue into seconds from its scene's start. */
export function timeline(scenes) {
  const cues = {};
  let start = 0;
  const placed = scenes.map((scene) => {
    const lead = scene.lead ?? 0.4;
    const length = toFrame(lead + scene.audio + (scene.tail ?? 0.6));
    const local = {};
    const lines = [];
    let at = lead;
    scene.parts.forEach((part, i) => {
      local[`line${i + 1}`] = round(at);
      for (const cue of part.cues) {
        const time = part.times[cue.word];
        if (!time) throw new Error(`Cue [${cue.id}] in scene "${scene.id}" has no word after it`);
        if (cue.id in local) throw new Error(`Cue [${cue.id}] is used twice in scene "${scene.id}"`);
        local[cue.id] = round(at + time.start);
      }
      lines.push({ text: part.text, start: start + at, end: start + at + part.take.duration, words: part.times.map((t) => ({ start: start + at + t.start, end: start + at + t.end })) });
      at += part.take.duration + part.pause;
    });
    local.voiceEnd = round(lead + scene.audio);
    local.end = round(length);
    cues[scene.id] = local;
    const entry = { id: scene.id, start: round(start), duration: round(length), audioStart: round(start + lead), audio: round(scene.audio), lines };
    start = toFrame(start + length);
    return entry;
  });
  return { scenes: placed, cues, duration: round(start) };
}

const stamp = (t) => new Date(Math.max(0, t) * 1000).toISOString().slice(11, 23);

/** Captions of at most `max` characters, broken at punctuation where possible. */
export function captionsVtt(film, max = 74) {
  const blocks = [];
  for (const line of film.scenes.flatMap((s) => s.lines)) {
    let group = [];
    let used = 0;
    let from = 0;
    const flush = () => {
      if (!group.length) return;
      blocks.push({ text: group.join(" "), start: line.words[from]?.start ?? line.start, end: line.words[used - 1]?.end ?? line.end });
      group = [];
      from = used;
    };
    for (const token of line.text.split(/\s+/).filter(Boolean)) {
      if (group.length && [...group, token].join(" ").length > max) flush();
      group.push(token);
      used += words(token).length;
      if (/[.?!]$/.test(token) && group.join(" ").length > 24) flush();
    }
    flush();
  }
  // Hold each caption a little after its last word, but never into the next one
  return `WEBVTT\n\n${blocks
    .map((b, i) => {
      const next = blocks[i + 1]?.start ?? film.duration;
      return `${stamp(b.start)} --> ${stamp(Math.min(next, Math.max(b.end + 0.4, b.start + 1)))}\n${b.text}`;
    })
    .join("\n\n")}\n`;
}
