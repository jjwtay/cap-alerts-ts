import { defaultClientConditions, defaultServerConditions } from "vite";
import { defineConfig } from "vitepress";

import { PACKAGE_PAGES, REPOSITORY } from "../scripts/api.ts";
import { readmeLink } from "../scripts/links.ts";
import { nav, sidebar } from "./navigation.ts";

/** The site is served from `https://<owner>.github.io/cap-alerts-ts/`; set DOCS_BASE to serve it elsewhere. */
const base = process.env["DOCS_BASE"] ?? "/cap-alerts-ts/";

/** The published site. Link previews need the absolute URL of their image. */
const SITE = "https://jjwtay.github.io/cap-alerts-ts/";

export default defineConfig({
  title: "cap-alerts-ts",
  titleTemplate: ":title · cap-alerts-ts",
  description:
    "Public alerts in the Common Alerting Protocol (CAP) for TypeScript: parsing, feeds, which alerts are in force, GeoJSON and styles.",
  base,
  head: [
    // `base` is not added to the links in `head`.
    ["link", { rel: "icon", type: "image/svg+xml", href: `${base}logo.svg` }],
    ["meta", { property: "og:image", content: `${SITE}social.png` }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
  ],
  cleanUrls: true,
  // The guide runs the sources of the packages, so it needs no build.
  vite: {
    resolve: { conditions: ["@cap-alerts-ts/source", ...defaultClientConditions] },
    ssr: { resolve: { conditions: ["@cap-alerts-ts/source", ...defaultServerConditions] } },
  },
  lastUpdated: true,
  srcExclude: ["scripts/**", "tests/**", "README.md"],
  markdown: {
    theme: { light: "github-light", dark: "github-dark" },
    config: (md) => {
      // README links are relative to the package directory on GitHub.
      md.core.ruler.push("readme-links", (state) => {
        const page = typeof state.env.relativePath === "string" ? state.env.relativePath : "";
        for (const token of state.tokens) {
          for (const child of token.children ?? []) {
            const href = child.type === "link_open" ? child.attrGet("href") : null;
            if (href !== null) {
              child.attrSet(
                "href",
                readmeLink(href, page, { repository: REPOSITORY, packages: PACKAGE_PAGES }),
              );
            }
          }
        }
      });
    },
  },
  themeConfig: {
    // Switched by the theme of the site itself, not that of the system.
    logo: { light: "/logo-wordmark.svg", dark: "/logo-wordmark-dark.svg", alt: "cap-alerts-ts" },
    // The wordmark has the name, so the title is not repeated next to it.
    siteTitle: false,
    nav,
    sidebar,
    outline: { level: [2, 3] },
    search: { provider: "local" },
    socialLinks: [{ icon: "github", link: REPOSITORY }],
    editLink: {
      // Serialized into the client bundle: it cannot use variables of this module.
      pattern: ({ filePath }) => {
        const pkg = /^packages\/([^/]+)\.md$/.exec(filePath)?.[1];
        const file = pkg === undefined ? `docs/${filePath}` : `packages/${pkg}/README.md`;
        return `https://github.com/jjwtay/cap-alerts-ts/edit/main/${file}`;
      },
      text: "Edit this page on GitHub",
    },
    footer: {
      message: "Not official, and no replacement for the warnings of an agency.",
      copyright: `<a href="${REPOSITORY}">cap-alerts-ts on GitHub</a>`,
    },
  },
});
