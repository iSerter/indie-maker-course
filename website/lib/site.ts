export const SITE_NAME = "Indie Maker Course";
export const REPO_URL = "https://github.com/iSerter/indie-maker-course";

export const AUTHOR = { name: "Ilyas Serter", url: "https://www.iserter.com" };

/** Where the site is published, without a trailing slash. Also sets the base path. */
export const SITE_URL = (
  process.env.SITE_URL || "https://iserter.github.io/indie-maker-course"
).replace(/\/$/, "");

/** Absolute, and set on every page: Next.js neither inherits it nor handles the base path here. */
export const SOCIAL_IMAGE = {
  url: `${SITE_URL}/social.png`,
  width: 1200,
  height: 630,
  alt: "Indie Maker Course: make small products people pay for",
};

/** For plain attributes such as iframe src; next/link adds the base path by itself. */
export const withBase = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
