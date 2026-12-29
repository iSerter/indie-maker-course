import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Mark } from "@/components/Mark";
import { AUTHOR, REPO_URL, SITE_NAME, SITE_URL, SOCIAL_IMAGE } from "@/lib/site";
import "../../packages/design-tokens/fonts.css";
import "../../packages/design-tokens/tokens.css";
import "./globals.css";

const description =
  "Free, short lessons on making and selling small digital products. No coding needed.";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: { default: `${SITE_NAME}: make small products people pay for`, template: `%s | ${SITE_NAME}` },
  description,
  authors: [AUTHOR],
  openGraph: { type: "website", siteName: SITE_NAME, images: [SOCIAL_IMAGE] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="site-header">
          <div className="wrap">
            <Link className="brand" href="/">
              <Mark />
              {SITE_NAME}
            </Link>
            <nav aria-label="Main">
              <Link href="/#courses">Courses</Link>
              <a href={REPO_URL}>GitHub</a>
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <p>Dashed is a guess. Solid is real.</p>
            <p>
              By <a href={AUTHOR.url}>{AUTHOR.name}</a>. <a href={REPO_URL}>Source on GitHub</a>, licensed under{" "}
              <a href={`${REPO_URL}/blob/main/LICENSE`}>GPLv3</a>.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
