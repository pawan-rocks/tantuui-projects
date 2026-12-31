#!/usr/bin/env node
// Writes public/sitemap.xml: the fixed pages, plus one URL per component page and token group.
// Runs before `build`, so new components and token groups are listed without editing this file.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SITE = "https://tantuui.com";
const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

const fixed = [
  ["/", "1.0"],
  ["/products", "0.9"],
  ["/products/react", "0.9"],
  ["/products/tokens", "0.9"],
  ["/products/calendar", "0.9"],
  ["/products/file-gallery", "0.9"],
  ["/products/file-gallery/setup", "0.7"],
  ["/products/file-gallery/playground", "0.7"],
  ["/products/map", "0.9"],
  ["/products/map/setup", "0.7"],
  ["/products/map/studio", "0.7"],
  ["/about", "0.7"],
  ["/services", "0.7"],
  ["/ai-design-to-code", "0.7"],
  ["/ai-studio", "0.7"],
  ["/blog", "0.5"],
  ["/contact", "0.6"],
  ["/products/react/playground", "0.7"],
  ["/products/tokens/setup", "0.7"],
  ["/products/tokens/utilities", "0.7"],
  ["/products/calendar/free", "0.7"],
  ["/products/calendar/free-scheduler", "0.6"],
  ["/products/calendar/pro", "0.7"],
  ["/products/calendar/pro-scheduler", "0.6"],
  ["/products/calendar/themes", "0.6"],
  ["/products/calendar/cards", "0.6"],
  ["/products/calendar/fullcalendar", "0.6"],
  ["/products/calendar/frameworks", "0.6"],
  ["/products/calendar/free-playground", "0.6"],
  ["/products/calendar/pro-playground", "0.6"],
];

// Component pages: every `slug: "..."` in the two doc files
const slugs = ["componentDocs", "componentExtras"].flatMap((f) => [...read(`../src/pages/react/${f}.tsx`).matchAll(/^\s+slug: "([a-z0-9-]+)"/gm)].map((m) => m[1]));
// Token groups: the ids inside TOKEN_GROUPS (before the color-section list further down)
const tokenSrc = read("../src/pages/tokens/tokenData.ts");
const groupsBlock = tokenSrc.slice(tokenSrc.indexOf("export const TOKEN_GROUPS"));
const groupIds = [...groupsBlock.matchAll(/^\s{4}id: "([a-z0-9-]+)"/gm)].map((m) => m[1]);

const urls = [...fixed, ...slugs.map((s) => [`/products/react/components/${s}`, "0.5"]), ...groupIds.map((g) => [`/products/tokens/${g}`, "0.5"])];
const day = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([path, priority]) => `  <url><loc>${SITE}${path}</loc><lastmod>${day}</lastmod><priority>${priority}</priority></url>`).join("\n")}
</urlset>
`;
writeFileSync(fileURLToPath(new URL("../public/sitemap.xml", import.meta.url)), xml);
console.log(`sitemap.xml: ${urls.length} URLs`);
