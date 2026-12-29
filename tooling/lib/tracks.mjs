/** The tracks lessons can belong to, read from modules/tracks.yaml: { core: "Core", ... }. */

import fs from "node:fs";
import YAML from "yaml";

export const TRACKS = YAML.parse(fs.readFileSync(new URL("../../modules/tracks.yaml", import.meta.url), "utf8"));
export const isTrack = (name) => Object.hasOwn(TRACKS, name);
export const TRACK_LIST = Object.keys(TRACKS).join(", ");
