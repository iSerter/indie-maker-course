/**
 * Writes scenes, narration, music and effects into a video's index.html, between the sync markers.
 * Timing comes from assets/timing.json (made by `pnpm video:voice`; a draft has no voice clips); sounds from sound.json.
 */

import fs from "node:fs";
import path from "node:path";

const START = "<!-- sync:start (written by `pnpm video:voice` and `pnpm video:music`) -->";
const END = "<!-- sync:end -->";
const round = (t) => Math.round(t * 1000) / 1000;
const readJson = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null);

function audio({ id, src, track, start, duration, volume, extra = "" }) {
  return `      <audio
        id="${id}"
        class="clip"
        src="assets/audio/${src}"
        data-track-kind="audio"
        data-track-index="${track}"
        data-start="${round(start)}"
        data-duration="${round(duration)}"
        data-volume="${volume}"${extra}
      ></audio>`;
}

/** Music level over time: `under` while anyone speaks, `open` in gaps long enough to notice. */
function musicLane(film, music, at) {
  const { under = 0.2, open = 0.42, gap = 1.1, ramp = 0.35 } = music;
  const speech = [];
  for (const line of film.scenes.flatMap((s) => s.lines)) {
    const last = speech.at(-1);
    if (last && line.start - last.end < gap) last.end = line.end;
    else speech.push({ start: line.start, end: line.end });
  }
  const points = [{ t: 0, v: open }];
  for (const { start, end } of speech) {
    points.push({ t: Math.max(0.01, start - ramp), v: open }, { t: Math.max(0.02, start), v: under });
    points.push({ t: end, v: under }, { t: end + ramp, v: open });
  }
  // Silences and swells the script asks for, by cue
  for (const { from, to, v } of music.moments || []) {
    const [a, b] = [at(from), at(to)];
    const after = points.findLast((p) => p.t <= b)?.v ?? under;
    const kept = points.filter((p) => p.t < a - 0.25 || p.t > b + 0.4);
    points.length = 0;
    points.push(...kept, { t: a - 0.2, v: kept.findLast((p) => p.t < a)?.v ?? open }, { t: a, v }, { t: b, v }, { t: b + 0.35, v: after });
  }
  points.sort((x, y) => x.t - y.t);
  return JSON.stringify({ version: 1, lanes: [{ target: "volume", points: points.map((p) => ({ t: round(p.t), v: p.v })) }] }).replaceAll('"', "&quot;");
}

export function syncIndex(videoDir) {
  const file = path.join(videoDir, "index.html");
  const film = readJson(path.join(videoDir, "assets", "timing.json"));
  if (!fs.existsSync(file) || !film) return;
  const html = fs.readFileSync(file, "utf8");
  const from = html.indexOf(START);
  const to = html.indexOf(END);
  if (from < 0 || to < from) throw new Error(`${file} has no "${START}" … "${END}" block`);

  /** "receipt.amount" or "receipt.amount-0.2" → seconds from the start of the film */
  const at = (ref) => {
    const [, sceneId, cue, offset] = ref.match(/^([\w-]+?)\.([a-zA-Z]\w*(?:-[a-zA-Z]\w*)*)([+-][\d.]+)?$/) || [];
    const scene = film.scenes.find((s) => s.id === sceneId);
    const time = cue === "start" ? 0 : film.cues[sceneId]?.[cue];
    if (!scene || time === undefined) throw new Error(`sound.json: no cue "${ref}"`);
    return scene.start + time + Number(offset || 0);
  };

  const parts = film.scenes.map(
    (s, i) => `      <div
        id="${s.id}"
        class="clip"
        data-composition-id="${s.id}"
        data-composition-src="compositions/${s.id}.html"
        data-track-kind="graphics"
        data-track-index="1"
        data-start="${s.start}"
        data-duration="${s.duration}"
        data-width="1920"
        data-height="1080"
        style="z-index: ${i + 1}"
      ></div>`
  );
  for (const s of film.draft ? [] : film.scenes) {
    parts.push(audio({ id: `voice-${s.id}`, src: `${s.id}.wav`, track: 2, start: s.audioStart, duration: s.audio, volume: 1 }));
  }

  const sound = readJson(path.join(videoDir, "sound.json"));
  const exists = (name) => fs.existsSync(path.join(videoDir, "assets", "audio", name));
  if (sound?.music && exists("music.wav")) {
    const { fadeIn = 0.4, fadeOut = 2.5 } = sound.music;
    parts.push(
      audio({
        id: "music", src: "music.wav", track: 3, start: 0, duration: film.duration, volume: 1,
        extra: `\n        data-fade-in="${fadeIn}"\n        data-fade-out="${fadeOut}"\n        data-automation="${musicLane(film, sound.music, at)}"`,
      })
    );
  }
  (sound?.hits || []).forEach((hit, i) => {
    const effect = sound.effects[hit.effect];
    if (!effect) throw new Error(`sound.json: hit uses unknown effect "${hit.effect}"`);
    if (!exists(`sfx-${hit.effect}.wav`)) return;
    const start = Math.max(0, at(hit.at) - (effect.attack ?? 0.03));
    parts.push(audio({ id: `sfx-${i + 1}-${hit.effect}`, src: `sfx-${hit.effect}.wav`, track: 4 + (i % 3), start, duration: Math.min(effect.keep ?? 1.2, film.duration - start), volume: hit.volume ?? 0.4 }));
  });

  const block = `${START}\n${parts.join("\n")}\n      ${END}`;
  const next = (html.slice(0, from) + block + html.slice(to + END.length)).replace(/(data-composition-id="main"[^>]*?data-duration=")[^"]*/, `$1${film.duration}`);
  fs.writeFileSync(file, next);
}
