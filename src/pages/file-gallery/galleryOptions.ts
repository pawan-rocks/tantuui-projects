// The File Gallery option schema for the playground: one control per option of @tantuui/file-gallary,
// and the presets (recipes that set several options at once). It mirrors the library's own demo.

export type Kind = "text" | "number" | "select" | "bool" | "range" | "colortext";
export interface Field {
  key: string;
  label: string;
  kind: Kind;
  group: string;
  options?: string[];
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  /** Suggested values shown while typing */
  suggestions?: string[];
  /** Value filled in when "custom" is picked in the size drop-down */
  customDefault?: string;
  /** Value the library uses when the option is omitted */
  def?: string | number | boolean;
}

/** Keys that only drive the playground and are not library options */
export const DEMO_ONLY = ["previewMode", "windowedModal", "french", "customRenderer", "autoPlayMode", "customIcons", "tokenAccent"];
/** Options that accept a CSS length or a number: "480" becomes 480 */
export const LENGTH_KEYS = ["width", "height", "maxImageHeight", "padding", "borderRadius", "stripThumbSize", "stripThumbRadius", "gridTileSize", "gridTileRadius", "gridGap"];

const SIZES = ["xxs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl"];
const W = "Wrapper: size, spacing, look";
const G = "Grid & carousel (mode: grid)";
const S = "Thumbnail strip (in the viewer)";

export const FIELDS: Field[] = [
  { group: "Mode", key: "previewMode", label: "mode (preview)", kind: "select", options: ["inline", "grid"], def: "inline" },

  { group: W, key: "width", label: "width", kind: "text", placeholder: "100% | 640 | 40rem" },
  { group: W, key: "height", label: "height", kind: "text", placeholder: "auto | 480 | 60vh" },
  { group: W, key: "maxImageHeight", label: "maxImageHeight (height: auto)", kind: "text", placeholder: "80vh", def: "80vh" },
  { group: W, key: "padding", label: "padding (all four sides)", kind: "text", placeholder: "12 | 1.5rem", def: "0.75rem" },
  { group: W, key: "border", label: "border", kind: "text", placeholder: "1px solid #cbd5e1" },
  { group: W, key: "borderRadius", label: "borderRadius", kind: "text", placeholder: "16" },
  { group: W, key: "shadow", label: "shadow", kind: "text", placeholder: "0 20px 50px rgb(0 0 0 / .3)" },

  { group: "Wrapper: background", key: "backgroundColor", label: "backgroundColor", kind: "colortext", placeholder: "#0f172a | rgb(0 0 0 / .5)" },
  { group: "Wrapper: background", key: "backgroundImage", label: "backgroundImage (gradient, url)", kind: "text", placeholder: "linear-gradient(#111,#334)" },
  { group: "Wrapper: background", key: "backgroundOpacity", label: "backgroundOpacity", kind: "range", min: 0, max: 1, step: 0.01, def: 0.97 },

  { group: "Theme", key: "theme", label: "theme", kind: "select", options: ["dark", "light", "auto"], def: "dark" },
  { group: "Theme", key: "accentColor", label: "accentColor", kind: "colortext", placeholder: "#e11d48" },
  { group: "Theme", key: "textColor", label: "textColor", kind: "colortext", placeholder: "#ffffff" },
  { group: "Theme", key: "tokenAccent", label: "--tui-color-brand-primary-600 (preview only)", kind: "colortext", placeholder: "#e11d48 (the token the accent reads)" },

  { group: "Header (top section)", key: "showHeader", label: "showHeader", kind: "bool", def: true },
  { group: "Header (top section)", key: "showHeaderTitle", label: "showHeaderTitle", kind: "bool", def: true },
  { group: "Header (top section)", key: "showHeaderCounter", label: "showHeaderCounter", kind: "bool", def: true },
  { group: "Header (top section)", key: "showHeaderTools", label: "showHeaderTools", kind: "bool", def: true },

  { group: "Stage (media area)", key: "showStageArrows", label: "showStageArrows", kind: "bool", def: true },
  { group: "Stage (media area)", key: "showStageGlow", label: "showStageGlow (colour glow)", kind: "bool", def: true },

  { group: S, key: "showStrip", label: "showStrip", kind: "bool", def: true },
  { group: S, key: "stripPosition", label: "stripPosition", kind: "select", options: ["bottom", "top", "left", "right"], def: "bottom" },
  { group: S, key: "stripThumbSize", label: "stripThumbSize (xxs..3xl, custom)", kind: "text", placeholder: "72 | 4rem", suggestions: SIZES, customDefault: "72", def: "md" },
  { group: S, key: "stripThumbRadius", label: "stripThumbRadius (auto)", kind: "text", placeholder: "8" },
  { group: S, key: "showStripNav", label: "showStripNav (scroll buttons)", kind: "bool", def: true },

  { group: "Audio", key: "audioLogo", label: "audioLogo (blank = TantuUI)", kind: "text", placeholder: "none | /samples/my-logo.svg" },

  { group: G, key: "gridLayout", label: "gridLayout", kind: "select", options: ["carousel", "wrap"], def: "carousel" },
  { group: G, key: "gridDirection", label: "gridDirection (carousel)", kind: "select", options: ["horizontal", "vertical"], def: "horizontal" },
  { group: G, key: "gridTileSize", label: "gridTileSize (xxs..3xl, custom)", kind: "text", placeholder: "150 | 9rem", suggestions: SIZES, customDefault: "150", def: "md" },
  { group: G, key: "gridTileAspect", label: "gridTileAspect (tile shape)", kind: "select", options: ["square", "landscape", "wide", "ultrawide", "portrait", "tall"], def: "square" },
  { group: G, key: "gridTileRadius", label: "gridTileRadius (auto)", kind: "text", placeholder: "12" },
  { group: G, key: "gridGap", label: "gridGap", kind: "text", placeholder: "12", def: "0.75rem" },
  { group: G, key: "showGridNav", label: "showGridNav (carousel buttons)", kind: "bool", def: true },
  { group: G, key: "showGridCaptions", label: "showGridCaptions (file names)", kind: "bool", def: false },

  { group: "Slideshow", key: "autoPlayMode", label: "autoPlay", kind: "select", options: ["off", "paused", "playing"], def: "off" },
  { group: "Slideshow", key: "autoPlayInterval", label: "autoPlayInterval (ms)", kind: "number", placeholder: "4000", def: 4000 },
  { group: "Slideshow", key: "autoPlayPauseOnHover", label: "autoPlayPauseOnHover", kind: "bool", def: true },

  { group: "Modal", key: "windowedModal", label: "windowed (a 900 × 560 dialog: sets width and height)", kind: "bool", def: false },
  { group: "Modal", key: "backdropColor", label: "backdropColor", kind: "colortext", placeholder: "rgb(0 0 0 / .6)" },
  { group: "Modal", key: "backdropBlur", label: "backdropBlur (px)", kind: "number", placeholder: "18", def: 18 },
  { group: "Modal", key: "zIndex", label: "zIndex", kind: "number", placeholder: "1300" },
  { group: "Modal", key: "closeOnBackdrop", label: "closeOnBackdrop", kind: "bool", def: true },
  { group: "Modal", key: "closeOnEscape", label: "closeOnEscape", kind: "bool", def: true },

  { group: "Behaviour", key: "loop", label: "loop", kind: "bool", def: false },
  { group: "Behaviour", key: "minZoom", label: "minZoom", kind: "number", placeholder: "1", def: 1 },
  { group: "Behaviour", key: "maxZoom", label: "maxZoom", kind: "number", placeholder: "5", def: 5 },
  { group: "Behaviour", key: "zoomStep", label: "zoomStep", kind: "number", placeholder: "0.5", def: 0.5 },

  { group: "Content", key: "french", label: "labels (French)", kind: "bool", def: false },
  { group: "Content", key: "customIcons", label: "icons (custom set)", kind: "bool", def: false },
  { group: "Content", key: "customRenderer", label: 'renderers (custom "other")', kind: "bool", def: false },
];

export interface PresetGroup {
  /** The control section this group is shown in. Matches a `group` title of the fields. */
  section: string;
  title?: string;
  /** Pick-one groups: ticking one unticks the others */
  exclusive: boolean;
  /** Pick-one groups start with their default on (it changes nothing) */
  defaultName?: string;
  items: Record<string, Record<string, unknown>>;
}

export const PRESET_GROUPS: PresetGroup[] = [
  {
    section: W, title: "Size", exclusive: true, defaultName: "Fill the container", items: {
      "Fill the container": {},
      "Height follows image": { width: "100%", height: "auto" },
    },
  },
  {
    section: W, title: "Look", exclusive: false, items: {
      "Card look": { border: "1px solid #cbd5e1", borderRadius: "20", shadow: "0 24px 60px rgb(15 23 42 / .35)" },
    },
  },
  {
    section: "Wrapper: background", exclusive: true, defaultName: "Theme background", items: {
      "Theme background": {},
      "Brand gradient": { theme: "dark", accentColor: "#e11d48", backgroundImage: "linear-gradient(135deg,#1e1b4b,#0f172a)" },
      "See-through glass": { backgroundColor: "#0ea5e9", backgroundOpacity: 0.35, backdropBlur: 24 },
    },
  },
  {
    section: G, title: "Layout", exclusive: true, defaultName: "Inline panel", items: {
      "Inline panel": {},
      "Horizontal carousel": { previewMode: "grid", gridTileSize: "lg" },
      "Vertical carousel": { previewMode: "grid", gridDirection: "vertical", gridTileSize: "md", height: "420" },
      "Wrapped grid": { previewMode: "grid", gridLayout: "wrap" },
      "Wide tiles": { previewMode: "grid", gridTileAspect: "wide", gridTileSize: "lg" },
    },
  },
];

export const PRESETS: Record<string, Record<string, unknown>> = Object.assign({}, ...PRESET_GROUPS.map((g) => g.items));
export const groupOf = (name: string) => PRESET_GROUPS.find((g) => name in g.items);
export const DEFAULT_PRESETS = PRESET_GROUPS.flatMap((g) => (g.defaultName ? [g.defaultName] : []));

export const FRENCH_LABELS = { play: "Lire le diaporama", pause: "Pause", next: "Suivant", previous: "Précédent", close: "Fermer", zoomIn: "Agrandir", zoomOut: "Réduire", rotate: "Pivoter", download: "Télécharger", counter: "{current} sur {total}", retry: "Réessayer", scrollBack: "Miniatures précédentes", scrollForward: "Miniatures suivantes" };

/** An example of an app's own icons: SVG path data, and a function that returns any DOM node */
export const CUSTOM_ICONS = {
  previous: "M19 12H5M11 6l-6 6 6 6",
  next: "M5 12h14M13 6l6 6-6 6",
  thumbsBack: "M18 6l-6 6 6 6M12 6l-6 6 6 6",
  thumbsForward: "M6 6l6 6-6 6M12 6l6 6-6 6",
  close: "M5 5l14 14M19 5L5 19",
  download: () => Object.assign(document.createElement("span"), { textContent: "⬇" }),
};

export const isUnset = (v: unknown) => v === undefined || v === "" || v === null;
const numeric = (v: unknown) => (typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v.trim()) ? Number(v) : v);

/** Defaults, then ticked presets, then manual edits */
export function effectiveState(active: string[], manual: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of FIELDS) out[f.key] = f.def ?? "";
  for (const name of Object.keys(PRESETS)) if (active.includes(name)) Object.assign(out, PRESETS[name]);
  return Object.assign(out, manual);
}

/** Library options from the state. Defaults are left out so the code shows only changes. */
export function buildOptions(state: Record<string, unknown>): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const f of FIELDS) {
    if (f.key === "autoPlayMode") {
      if (state.autoPlayMode === "playing") o.autoPlay = true;
      else if (state.autoPlayMode === "paused") o.autoPlay = false;
      continue;
    }
    if (f.key === "customIcons") {
      if (state.customIcons) o.icons = CUSTOM_ICONS;
      continue;
    }
    if (f.key === "french") {
      if (state.french) o.labels = FRENCH_LABELS;
      continue;
    }
    if (DEMO_ONLY.includes(f.key)) continue;
    let v = state[f.key];
    if (isUnset(v)) continue;
    if (LENGTH_KEYS.includes(f.key)) v = numeric(v);
    if (f.kind === "number" || f.kind === "range") v = Number(v);
    if (f.def !== undefined && v === f.def) continue;
    o[f.key] = v;
  }
  return o;
}

/** Size of the windowed modal, when set */
export const modalWindow = (state: Record<string, unknown>) => (state.windowedModal ? { width: 900, height: 560 } : {});

// ---- Code snippets ----------------------------------------------------------------
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const js = (v: unknown) => JSON.stringify(v);
const ICONS_TEXT = "{ next: 'M5 12h14M13 6l6 6-6 6', download: () => myIcon() }";

export type Framework = "react" | "vue" | "angular" | "core";

export function snippet(framework: Framework, state: Record<string, unknown>, o: Record<string, unknown>): string {
  const mode = String(state.previewMode);
  const win = modalWindow(state);
  const extra = mode === "grid" && Object.keys(win).length ? { modalOptions: win } : {};
  const all: [string, unknown][] = [...Object.entries(o), ...Object.entries(extra)].map(([k, v]) => (k === "icons" ? [k, "\u0000icons"] : [k, v]));
  if (framework === "core") {
    const lines = all.map(([k, v]) => `  ${k}: ${v === "\u0000icons" ? ICONS_TEXT : js(v)},`);
    if (state.customRenderer) lines.push("  renderers: { other: (item) => ({ element: customCard(item) }) },");
    return `import { createGalleryViewer } from '@tantuui/file-gallary';\n\nconst viewer = createGalleryViewer({\n  mode: '${mode}',\n  container: document.querySelector('#gallery'),\n  items: files,\n${lines.join("\n")}\n});`;
  }
  const attr = (k: string, v: unknown) => {
    if (v === "\u0000icons") return framework === "react" ? `icons={${ICONS_TEXT}}` : framework === "vue" ? `:icons="${ICONS_TEXT}"` : "[icons]=\"icons\"";
    if (framework === "react") return typeof v === "string" ? `${k}="${v}"` : `${k}={${js(v)}}`;
    if (framework === "vue") return typeof v === "string" ? `${kebab(k)}="${v}"` : `:${kebab(k)}='${js(v)}'`;
    return typeof v === "string" ? `${k}="${v}"` : `[${k}]='${js(v)}'`;
  };
  const items = framework === "react" ? "items={files}" : framework === "vue" ? ':items="files"' : '[items]="files"';
  const lines = [`  ${items}`, `  mode="${mode}"`, ...all.map(([k, v]) => `  ${attr(k, v)}`)];
  if (state.customRenderer) lines.push(framework === "react" ? "  renderers={renderers}" : framework === "vue" ? '  :renderers="renderers"' : '  [renderers]="renderers"');
  const tag = framework === "angular" ? "tui-file-gallery" : "TuiFileGallery";
  const imp =
    framework === "react" ? "import { TuiFileGallery } from '@tantuui/file-gallary/react';\n\n"
    : framework === "vue" ? "import { TuiFileGallery } from '@tantuui/file-gallary/vue';\n\n"
    : "import { TuiFileGalleryComponent } from '@tantuui/file-gallary/angular';\n// add TuiFileGalleryComponent to the component's `imports`\n\n";
  return `${imp}<${tag}\n${lines.join("\n")}\n/>`;
}
