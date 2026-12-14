// The projects shown on the dashboard and the Projects page. Add a project here and give it a
// thumbnail (Thumbnails.tsx) and a demo (pages/demos/) to show it everywhere.
export type ProjectId = "react" | "tokens" | "calendar";

export interface Project {
  id: ProjectId;
  name: string;
  tagline: string;
  description: string;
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
    packages: ["@tantuui/react"],
    install: "npm install @tantuui/react @tantuui/tokens",
    tags: ["React", "Components", "Accessibility"],
    status: "Beta",
    version: "0.0.12",
    plan: "Free",
    links: [
      { label: "npm", href: "https://www.npmjs.com/package/@tantuui/react" },
      { label: "Storybook", href: "https://tantuui.com/storybook/" },
    ],
    highlights: ["30+ components", "Ghost (skeleton) state on every component", "Intents, sizes and variants from tokens", "Works with Vite, Next.js and Tailwind"],
    release: { date: "Dec 2026", notes: [{ text: "Per-component entry points" }, { text: "Table, Modal placements, ghost states" }] },
  },
  {
    id: "tokens",
    name: "TantuUI Tokens",
    tagline: "Framework-agnostic design tokens as CSS variables",
    description: "Colors, spacing, type, radius, shadows, motion and z-index as --tui-* CSS variables, with utility classes, a Tailwind preset and a zero-config Vite plugin.",
    packages: ["@tantuui/tokens"],
    install: "npm install @tantuui/tokens",
    tags: ["CSS", "Design tokens", "Tailwind"],
    status: "Beta",
    version: "0.0.9",
    plan: "Free",
    links: [{ label: "npm", href: "https://www.npmjs.com/package/@tantuui/tokens" }],
    highlights: ["Brand and semantic color scales", "Spacing, radius and shadow scales", "Utility classes with responsive variants", "Vite plugin, PostCSS plugin, Tailwind preset"],
    release: { date: "Aug 2026", notes: [{ text: "Vite plugin, utilities runtime, Tailwind preset" }] },
  },
  {
    id: "calendar",
    name: "TantuUI Calendar",
    tagline: "A full calendar for any framework, free and Pro",
    description: "Day, week, month, year and list views, drag and drop, recurring events and 15 themes in plain TypeScript with no dependencies. Pro adds resource timelines, resource columns and 48-hour days.",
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
];

export const projectById = (id: string | undefined) => PROJECTS.find((p) => p.id === id);
