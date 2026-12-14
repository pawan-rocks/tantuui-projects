// Every token and its value, read from the @tantuui/tokens stylesheet itself, so the docs always
// match the installed version. Groups explain what the tokens are for.
import tokensCss from "@tantuui/tokens/css?raw";

/** First declaration of each --tui-* variable: name -> raw value (may be another var()) */
export const TOKENS: Map<string, string> = (() => {
  const map = new Map<string, string>();
  for (const m of tokensCss.matchAll(/(--tui-[a-z0-9_-]+)\s*:\s*([^;]+);/g)) if (!map.has(m[1])) map.set(m[1], m[2].trim());
  return map;
})();

export type SampleKind = "color" | "spacing" | "size" | "font-size" | "font-weight" | "leading" | "font-family" | "radius" | "shadow" | "border-width" | "opacity" | "duration" | "ease" | "z" | "screen" | "plain";

export interface TokenGroup {
  id: string;
  title: string;
  /** Which tokens belong here */
  match: (name: string) => boolean;
  sample: SampleKind;
  intro: string;
  /** When to use which token */
  guidance: string[];
  utility?: string;
  example: string;
}

const starts = (...prefixes: string[]) => (n: string) => prefixes.some((p) => n.startsWith(p));
const STATUS_COLOR = /^--tui-color-(success|warning|danger|info|teal|orange|rose|indigo|mint|coal)-(default|subtle|text)$/;
/** Colors that are not a numbered scale step, an -rgb helper or a status color */
const isSemantic = (n: string) => n.startsWith("--tui-color-") && !/-\d+$/.test(n) && !n.endsWith("-rgb") && !STATUS_COLOR.test(n);

export const TOKEN_GROUPS: TokenGroup[] = [
  {
    id: "semantic-colors",
    title: "Semantic colors",
    match: isSemantic,
    sample: "color",
    intro: "Colors named by their job, not their hue: page background, surfaces, text, borders, the primary, secondary and tertiary roles, and each brand palette's default. Use these first. They point at the color scales, so a theme can change them in one place.",
    guidance: [
      "bg-*: page and section backgrounds (bg-base, bg-subtle, bg-muted, bg-inverse).",
      "surface-*: cards, panels, menus and modals that sit on the background (surface-default, surface-raised, surface-overlay).",
      "text-*: text-primary for content, text-secondary for supporting text, text-tertiary for hints, text-link for links, text-inverse on dark backgrounds.",
      "border-*: border-default for dividers and inputs, border-strong for emphasis, border-focus for focus.",
      "primary-*: default for buttons and highlights, hover and active for their states, subtle and light for tinted backgrounds, text for text on a primary background (it is white).",
    ],
    utility: "Semantic roles are CSS variables only. Each palette's default has a class: tui-bg-brand-primary-default, tui-text-danger-default.",
    example: `.card {
  background: var(--tui-color-surface-default);
  color: var(--tui-color-text-primary);
  border: 1px solid var(--tui-color-border-default);
}
.card:hover { border-color: var(--tui-color-border-strong); }
.button-primary { background: var(--tui-color-primary-default); color: var(--tui-color-primary-text); }`,
  },
  {
    id: "status-colors",
    title: "Status colors",
    match: (n) => STATUS_COLOR.test(n),
    sample: "color",
    intro: "Each status and accent color has three roles: default (solid fills, icons), subtle (tinted backgrounds) and text (readable text on the subtle background).",
    guidance: [
      "success, warning, danger, info: meaning (saved, careful, error, note). Do not use them for decoration.",
      "teal, orange, rose, indigo, mint, coal: accents for charts, tags and categories.",
      "Pair subtle with text: background: var(--tui-color-success-subtle); color: var(--tui-color-success-text).",
    ],
    utility: "tui-bg-success-default, tui-text-danger-default; for subtle backgrounds use the scale: tui-bg-success-50 tui-text-success-700",
    example: `.alert-error {
  background: var(--tui-color-danger-subtle);
  color: var(--tui-color-danger-text);
  border-left: 4px solid var(--tui-color-danger-default);
}`,
  },
  {
    id: "color-scales",
    title: "Color scales",
    match: (n) => /^--tui-color-.+-\d+$/.test(n),
    sample: "color",
    intro: "The raw palettes, 50 (lightest) to 950 (darkest), for brand colors (brand-primary, brand-blue, brand-pink, ...) and every status color. Semantic tokens are built from these.",
    guidance: [
      "Reach for a scale only when no semantic token fits, for example a chart series.",
      "50–200: tinted backgrounds. 500–600: solid fills. 700–900: text and borders on light backgrounds.",
      "Every scale color also has an -rgb version for transparency: rgb(var(--tui-color-brand-primary-600-rgb) / 0.2).",
    ],
    utility: "tui-bg-brand-blue-600, tui-text-brand-black-900",
    example: `.chart-series-1 { fill: var(--tui-color-brand-primary-500); }
.overlay { background: rgb(var(--tui-color-brand-black-900-rgb) / 0.5); }`,
  },
  {
    id: "spacing",
    title: "Spacing",
    match: starts("--tui-spacing-"),
    sample: "spacing",
    intro: "One spacing scale for padding, margin, gap and sizes. Step 1 is 0.25rem (4px); half steps use an underscore: spacing-0_5 is 2px, spacing-1_5 is 6px. There are also named tokens for components, stacks, inline gaps and sections.",
    guidance: [
      "1–3 (4–12px): space inside small controls and between icon and text.",
      "4–6 (16–24px): padding of cards and panels, gaps in forms.",
      "8–16 (32–64px): space between page sections.",
      "Named tokens (spacing-component-*, spacing-stack-*, spacing-inline-*, spacing-section-*) keep layouts consistent: prefer them where they fit.",
    ],
    utility: "tui-p-4, tui-px-6, tui-m-2, tui-gap-3",
    example: `.panel { padding: var(--tui-spacing-5); display: grid; gap: var(--tui-spacing-4); }
.toolbar { gap: var(--tui-spacing-2); }
.page-section + .page-section { margin-top: var(--tui-spacing-12); }`,
  },
  {
    id: "typography",
    title: "Typography",
    match: starts("--tui-font-", "--tui-leading-", "--tui-tracking-", "--tui-letter-"),
    sample: "font-size",
    intro: "Font families (sans, serif, mono), sizes from 3xs to 7xl, weights from thin to black, and line heights (named like tight, normal, relaxed, and numbered).",
    guidance: [
      "Body text: font-size-base or md with leading-normal.",
      "Headings: xl to 4xl with weight semibold or bold and leading-tight.",
      "Captions and labels: xs or sm with text-secondary.",
      "Code: font-family-mono.",
    ],
    utility: "tui-text-lg, tui-font-semibold, tui-leading-relaxed",
    example: `body { font-family: var(--tui-font-family-sans); font-size: var(--tui-font-size-base); line-height: var(--tui-leading-normal); }
h1 { font-size: var(--tui-font-size-4xl); font-weight: var(--tui-font-weight-bold); line-height: var(--tui-leading-tight); }
code { font-family: var(--tui-font-family-mono); }`,
  },
  {
    id: "radius",
    title: "Radius",
    match: starts("--tui-radius-"),
    sample: "radius",
    intro: "Corner radius from none to 3xl and full, plus named radii for buttons, inputs, cards, modals, badges, avatars and tooltips.",
    guidance: ["Use the named radius of the element (radius-card, radius-button) so all cards and buttons match.", "full: pills and circles."],
    utility: "tui-rounded-lg, tui-rounded-full",
    example: `.card { border-radius: var(--tui-radius-card); }
.avatar { border-radius: var(--tui-radius-full); }`,
  },
  {
    id: "shadow",
    title: "Shadows",
    match: starts("--tui-shadow-"),
    sample: "shadow",
    intro: "Elevation from xs to 2xl, inner, plus named shadows for cards, buttons, dropdowns, modals, tooltips and focus.",
    guidance: ["xs–sm: cards on a page. md–lg: menus and popovers. xl–2xl: modals and drawers.", "Raise the shadow on hover to show that something can be clicked."],
    utility: "tui-shadow-sm, tui-shadow-lg",
    example: `.card { box-shadow: var(--tui-shadow-card); }
.card:hover { box-shadow: var(--tui-shadow-lg); }
.menu { box-shadow: var(--tui-shadow-dropdown); }`,
  },
  {
    id: "borders",
    title: "Borders",
    match: starts("--tui-border-"),
    sample: "border-width",
    intro: "Border widths (border-width-0 to 8 and more) and border styles.",
    guidance: ["border-width-1: dividers and inputs. 2: focus rings and selected items. 4: accent bars."],
    utility: "tui-border-1, tui-border-2",
    example: `.input { border: var(--tui-border-width-1) solid var(--tui-color-border-default); }
.input:focus { outline: var(--tui-border-width-2) solid var(--tui-color-border-focus); }`,
  },
  {
    id: "opacity",
    title: "Opacity",
    match: starts("--tui-opacity-"),
    sample: "opacity",
    intro: "Opacity steps from 0 to 100.",
    guidance: ["50: disabled controls. 70–80: overlays and secondary icons."],
    utility: "tui-opacity-50",
    example: `.button:disabled { opacity: var(--tui-opacity-50); }`,
  },
  {
    id: "motion",
    title: "Motion",
    match: starts("--tui-duration-", "--tui-ease-"),
    sample: "duration",
    intro: "Durations (instant to slowest, plus hover, collapse, modal and tooltip) and easing curves.",
    guidance: ["hover / fast: color and shadow changes. normal: small movements. modal / slow: dialogs and drawers.", "Respect prefers-reduced-motion: turn movement off, keep color changes."],
    example: `.button { transition: background var(--tui-duration-fast) var(--tui-ease-default); }
.drawer { transition: transform var(--tui-duration-modal) var(--tui-ease-out); }
@media (prefers-reduced-motion: reduce) { .drawer { transition: none; } }`,
  },
  {
    id: "z-index",
    title: "Z-index",
    match: starts("--tui-z-"),
    sample: "z",
    intro: "Named stacking levels, so overlays never fight: base, raised, dropdown, sticky, overlay, modal, popover, toast, tooltip.",
    guidance: ["Never write raw z-index numbers: pick the level by role.", "A sticky header uses z-sticky; a menu inside it uses z-dropdown; a modal over everything uses z-modal."],
    utility: "tui-z-dropdown, tui-z-modal",
    example: `.header { position: sticky; top: 0; z-index: var(--tui-z-sticky); }
.toast { z-index: var(--tui-z-toast); }`,
  },
  {
    id: "sizing",
    title: "Sizing and breakpoints",
    match: starts("--tui-size-", "--tui-screen-"),
    sample: "plain",
    intro: "Control sizes (heights for xs to xl controls) and screen breakpoints (xs to 2xl) used by the responsive utility prefixes sm:, md:, lg:.",
    guidance: ["Use size tokens to make your own controls line up with TantuUI inputs and buttons.", "Breakpoints: write the same values in your media queries (CSS variables cannot be used inside @media)."],
    example: `.my-control { height: var(--tui-size-md); }
/* tui-grid-cols-1 md:tui-grid-cols-3 switches at the md breakpoint */`,
  },
];

export const tokensOf = (g: TokenGroup) => [...TOKENS.keys()].filter(g.match);

/** One color family on the color pages: a palette, a status, or a semantic role */
export interface ColorSection {
  id: string;
  title: string;
  /** Text tokens are shown as "Aa" in the color, everything else as a filled swatch */
  text?: boolean;
  /** Status colors: show a sample that pairs subtle + text + default */
  status?: string;
  tokens: { name: string; label: string }[];
}

const STEP = /-(\d+)$/;
const SEMANTIC_ROLES: { id: string; title: string; test: RegExp; text?: boolean }[] = [
  { id: "bg", title: "Backgrounds", test: /^--tui-color-bg-/ },
  { id: "surface", title: "Surfaces", test: /^--tui-color-surface-/ },
  { id: "text", title: "Text", test: /^--tui-color-text-/, text: true },
  { id: "border", title: "Borders and focus", test: /^--tui-color-(border|focus)-/ },
  { id: "primary", title: "Primary", test: /^--tui-color-primary-/ },
  { id: "secondary", title: "Secondary", test: /^--tui-color-secondary-/ },
  { id: "tertiary", title: "Tertiary", test: /^--tui-color-tertiary-/ },
  { id: "brand", title: "Brand", test: /^--tui-color-brand-(default|hover|active|subtle|text)$/ },
  { id: "palette-defaults", title: "Palette defaults", test: /^--tui-color-brand-[a-z]+-default$/ },
  { id: "base", title: "Black and white", test: /^--tui-color-(black|white)$/ },
];

/** Split a color group's tokens into families, keeping the stylesheet's order inside each */
export function colorSections(groupId: string, names: string[]): ColorSection[] {
  const sections = new Map<string, ColorSection>();
  const add = (id: string, title: string, name: string, label: string, extra?: Partial<ColorSection>) => {
    if (!sections.has(id)) sections.set(id, { id, title, tokens: [], ...extra });
    sections.get(id)!.tokens.push({ name, label });
  };
  for (const n of names) {
    const short = n.replace("--tui-color-", "");
    if (groupId === "color-scales") {
      const palette = short.replace(STEP, "");
      add(palette, palette, n, STEP.exec(short)?.[1] ?? short);
    } else if (groupId === "status-colors") {
      const [, status, role] = STATUS_COLOR.exec(n) ?? [];
      add(status, status, n, role, { status });
    } else {
      const role = SEMANTIC_ROLES.find((r) => r.test.test(n));
      const label = role?.id === "palette-defaults" ? short.replace(/-default$/, "") : role?.id === "base" || role?.id === "brand" ? short : short.replace(/^[a-z]+-/, "");
      add(role?.id ?? "other", role?.title ?? "Other", n, label, role?.text ? { text: true } : undefined);
    }
  }
  if (groupId === "color-scales") for (const s of sections.values()) s.tokens.sort((a, b) => Number(a.label) - Number(b.label));
  const rank = (id: string) => {
    const i = SEMANTIC_ROLES.findIndex((r) => r.id === id);
    return i < 0 ? SEMANTIC_ROLES.length : i;
  };
  return groupId === "semantic-colors" ? [...sections.values()].sort((a, b) => rank(a.id) - rank(b.id)) : [...sections.values()];
}
export const groupById = (id: string | undefined) => TOKEN_GROUPS.find((g) => g.id === id);

/** Resolve a var() chain to the final value, e.g. primary-default -> #7c3aed */
export function resolveToken(name: string, depth = 0): string {
  const raw = TOKENS.get(name) ?? "";
  const ref = /^var\((--tui-[a-z0-9_-]+)\)$/.exec(raw);
  return ref && depth < 8 ? resolveToken(ref[1], depth + 1) : raw;
}
