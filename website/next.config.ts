import path from "node:path";
import type { NextConfig } from "next";
import { SITE_URL } from "./lib/site.ts";

// SITE_URL decides the base path: https://user.github.io/repo serves from /repo,
// a domain of its own serves from /. Local development always serves from /.
const basePath =
  process.env.NODE_ENV === "development" ? "" : new URL(SITE_URL).pathname.replace(/\/$/, "");

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // Lessons, tokens and fonts live outside this folder
  turbopack: { root: path.resolve(import.meta.dirname, "..") },
};

export default config;
