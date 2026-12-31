// The projects shown on the dashboard and the Projects page. Add a project here and give it a
// thumbnail (Thumbnails.tsx) and a demo (pages/demos/) to show it everywhere.
export type ProjectId = "react" | "tokens" | "calendar" | "file-gallery" | "map";

export const STORYBOOK_URL = "https://tantuui.com/storybook/";
/** Storybook docs for the design tokens (colors, spacing, typography, and the rest) */
export const STORYBOOK_TOKENS_URL = `${STORYBOOK_URL}?path=/docs/foundations-tokens--docs`;

export interface Project {
  id: ProjectId;
  name: string;
  tagline: string;
  description: string;
  /** Longer overview shown on the product page: what it is, who it is for, what you get */
  overview: string[];
  /** npm packages */
  packages: string[];
  install: string;
  tags: string[];
  status: "Stable" | "Beta";
  version: string;
  plan: "Free" | "Free + Pro";
  links: { label: string; href: string }[];
  highlights: string[];
  /** Latest release, shown on the project card */
  release: { date: string; notes: { text: string; pro?: boolean }[] };
}

export const PROJECTS: Project[] = [
  {
    id: "react",
    name: "TantuUI React",
    tagline: "Accessible React components built on the tokens",
    description: "Buttons, inputs, selects, switches, chips, pills, modals, tables, date and time pickers. Token-driven, accessible and light, for React 17, 18 and 19.",
    overview: [
      "TantuUI React is a library of 30+ accessible components for building application screens: forms, tables, dialogs, date and time pickers, feedback and navigation. Every component reads its colors, spacing, radius and motion from the TantuUI tokens, so one theme change restyles the whole app.",
      "Keyboard navigation, focus management and ARIA roles are built in. Each component and each variant, size and intent is documented on its own page with live examples, a props table and copy-ready code.",
    ],
    packages: ["@tantuui/react"],
    install: "npm install @tantuui/react @tantuui/tokens",
    tags: ["React", "Components", "Accessibility"],
    status: "Beta",
    version: "0.0.12",
    plan: "Free",
    links: [
      { label: "npm", href: "https://www.npmjs.com/package/@tantuui/react" },
      { label: "Storybook", href: STORYBOOK_URL },
    ],
    highlights: ["30+ components", "Ghost (skeleton) state on every component", "Intents, sizes and variants from tokens", "Works with Vite, Next.js and Tailwind"],
    release: { date: "Dec 2026", notes: [{ text: "Per-component entry points" }, { text: "Table, Modal placements, ghost states" }] },
  },
  {
    id: "tokens",
    name: "TantuUI Tokens",
    tagline: "Framework-agnostic design tokens as CSS variables",
    description: "Colors, spacing, type, radius, shadows, motion and z-index as --tui-* CSS variables, with utility classes, a Tailwind preset and a zero-config Vite plugin.",
    overview: [
      "TantuUI Tokens is the design foundation under every other TantuUI product: colors, spacing, sizing, typography, radius, shadows, borders, opacity, z-index, breakpoints and motion, all as --tui-* CSS variables. It has no framework dependency, so it works in React, Vue, Angular, Svelte and plain HTML.",
      "Use the variables in your own CSS, the tui-* utility classes in markup (with hover:, focus: and responsive prefixes), or the JavaScript values. A Vite plugin, a PostCSS plugin and a Tailwind preset wire it up in one line.",
    ],
    packages: ["@tantuui/tokens"],
    install: "npm install @tantuui/tokens",
    tags: ["CSS", "Design tokens", "Tailwind"],
    status: "Beta",
    version: "0.0.9",
    plan: "Free",
    links: [
      { label: "npm", href: "https://www.npmjs.com/package/@tantuui/tokens" },
      { label: "Storybook", href: STORYBOOK_TOKENS_URL },
    ],
    highlights: ["Brand and semantic color scales", "Spacing, radius and shadow scales", "Utility classes with responsive variants", "Vite plugin, PostCSS plugin, Tailwind preset"],
    release: { date: "Aug 2026", notes: [{ text: "Vite plugin, utilities runtime, Tailwind preset" }] },
  },
  {
    id: "calendar",
    name: "TantuUI Calendar",
    tagline: "A full calendar for any framework, free and Pro",
    description: "Day, week, month, year and list views, drag and drop, recurring events and 15 themes in plain TypeScript with no dependencies. Pro adds resource timelines, resource columns and 48-hour days.",
    overview: [
      "TantuUI Calendar is a full calendar written in plain TypeScript with no dependencies, so the same package runs in React, Vue, Angular, Svelte or a static page. It covers day, week, month, agenda, year and list views, drag and drop, resize, create and edit, and recurring events.",
      "The free edition has 15 themes and lets you render your own cards as React components. Pro adds resource timelines, resource columns and 48-hour days for scheduling rooms, people and equipment.",
    ],
    packages: ["@tantuui/calendar"],
    install: "npm install @tantuui/calendar",
    tags: ["Calendar", "Scheduler", "React", "Vue", "Angular"],
    status: "Beta",
    version: "0.0.1",
    plan: "Free + Pro",
    links: [{ label: "npm", href: "https://www.npmjs.com/package/@tantuui/calendar" }],
    highlights: ["Day, week, month, agenda, year and list views", "Drag, resize, create and edit, each on or off", "Your own cards as React components", "Pro: resource timelines and resource columns"],
    release: {
      date: "Dec 2026",
      notes: [{ text: "React package, license keys, lint and tests" }, { text: "Resource timelines, resource columns, 48-hour days", pro: true }],
    },
  },
  {
    id: "file-gallery",
    name: "TantuUI File Gallery",
    tagline: "A file and image gallery viewer for any framework",
    description: "Modal, inline and grid galleries with zoom, rotate, thumbnails, fullscreen, download, keyboard and touch support, for JPG, PNG, video, audio, PDF and text files.",
    overview: [
      "TantuUI File Gallery is a responsive viewer for images (JPG, JPEG, PNG and more), video, audio, PDF files, text and code. One framework-agnostic core has thin bindings for React, Vue, Angular and plain TypeScript.",
      "Show it as a modal, inline in a page, or as a grid or carousel of thumbnails. Next and previous, zoom, rotate, a thumbnail strip, fullscreen, download, keyboard and touch gestures are built in, and each part of the UI can be switched on or off with an option.",
    ],
    packages: ["@tantuui/file-gallary"],
    install: "npm install @tantuui/file-gallary",
    tags: ["Gallery", "Viewer", "React", "Vue", "Angular"],
    status: "Beta",
    version: "0.0.1",
    plan: "Free",
    links: [{ label: "npm", href: "https://www.npmjs.com/package/@tantuui/file-gallary" }],
    highlights: ["JPG, PNG, video, audio, PDF and text", "Modal, inline, grid and carousel modes", "Zoom, rotate, fullscreen and download", "Keyboard and touch support"],
    release: { date: "Dec 2026", notes: [{ text: "First release: React, Vue, Angular and vanilla bindings" }] },
  },
  {
    id: "map",
    name: "TantuUI Maps",
    tagline: "A map engine for React, Vue, Angular and plain JavaScript",
    description: "Pan and zoom tile maps with markers, popups, drawing and editing, live tracking, large point layers and an India map. Our own renderer, with no third-party map library.",
    overview: [
      "TantuUI Maps is one package with a framework-neutral engine written in plain TypeScript. It draws Web Mercator tiles, SVG shapes, DOM markers and Canvas or WebGL point layers, and has bindings for React, Vue, Angular and plain JavaScript.",
      "Add markers and popups, draw and edit points, lines, polygons, rectangles and circles, track moving assets with geofences, show 100,000 points with clustering, or use the built-in India map with state and pincode boundaries. Everything is imported from its own subpath, so an app only carries what it uses.",
    ],
    packages: ["@tantuui/maps"],
    install: "npm install @tantuui/maps",
    tags: ["Map", "GeoJSON", "React", "Vue", "Angular"],
    status: "Beta",
    version: "0.0.2",
    plan: "Free",
    links: [{ label: "npm", href: "https://www.npmjs.com/package/@tantuui/maps" }],
    highlights: ["Markers, popups, drawing and editing", "Live tracking with geofences", "Canvas and WebGL layers with clustering", "India map with state and pincode data"],
    release: { date: "Dec 2026", notes: [{ text: "Boolean polygon operations, toolbar inset variables" }] },
  },
];
export const projectById = (id: string | undefined) => PROJECTS.find((p) => p.id === id);
