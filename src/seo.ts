// Per-page title, description and canonical URL. Search engines index each route separately,
// so every page needs its own. Runs on every navigation (see Layout.tsx).
import { LEAVES } from "./nav";
import { COMPONENT_DOCS } from "./pages/react/componentDocs";
import { TOKEN_GROUPS } from "./pages/tokens/tokenData";
import { PROJECTS } from "./projects";

export const SITE_URL = "https://tantuui.com";
const SITE_NAME = "TantuUI";
export const HOME_TITLE = "TantuUI | UI/UX Design, Frontend Engineering & AI Solutions";
export const HOME_DESCRIPTION = "TantuUI helps businesses build modern digital experiences through UI/UX design, frontend engineering, scalable design systems, and AI-powered development solutions.";

interface Meta {
  title: string;
  description: string;
  /** Pages that do not exist stay out of the index */
  noindex?: boolean;
}

const FIXED: Record<string, Meta> = {
  "/": { title: HOME_TITLE, description: HOME_DESCRIPTION },
  "/about": { title: `About | ${SITE_NAME}`, description: "TantuUI is a technology-driven design and development company: UI/UX, scalable frontend architecture, design systems and AI-powered solutions." },
  "/services": { title: `Services: UI/UX, Frontend, Design Systems, AI | ${SITE_NAME}`, description: "End-to-end digital product design and development: UI/UX design, frontend engineering, design systems, AI-powered development and web applications." },
  "/ai-design-to-code": { title: `AI Design to Code: Figma to React | ${SITE_NAME}`, description: "Turn Figma designs into production code. AI analyzes your design, maps components to your framework and generates code with your design tokens." },
  "/ai-studio": { title: `AI Studio | ${SITE_NAME}`, description: "Intelligent tools for design-to-code workflows: design analysis, component identification and framework-specific code generation." },
  "/blog": { title: `Blog and release notes | ${SITE_NAME}`, description: "Release notes for @tantuui/react and @tantuui/tokens." },
  "/contact": { title: `Contact us | ${SITE_NAME}`, description: "Tell us what you are building. We help with components, design systems and calendars." },
  "/products": { title: `Products: React components, design tokens, calendar | ${SITE_NAME}`, description: "The TantuUI family: design tokens, an accessible React component library and a full calendar for any framework." },
  "/products/react/playground": { title: `React component playground | ${SITE_NAME}`, description: "Change props on every @tantuui/react component and copy the JSX." },
  "/products/tokens/setup": { title: `Set up design tokens: Vite, Next.js, Tailwind | ${SITE_NAME}`, description: "Install @tantuui/tokens and use the --tui-* CSS variables with Vite, Next.js, Tailwind or plain HTML." },
  "/products/tokens/utilities": { title: `Utility classes (tui-*) | ${SITE_NAME}`, description: "tui-* utility classes for spacing, color, type, radius, shadow and layout, with hover:, focus: and responsive prefixes." },
};

export function metaFor(pathname: string): Meta {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  if (FIXED[path]) return FIXED[path];

  const project = PROJECTS.find((p) => path === `/products/${p.id}`);
  if (project) return { title: `${project.name}: ${project.tagline} | ${SITE_NAME}`, description: project.description };

  const component = COMPONENT_DOCS.find((c) => path === `/products/react/components/${c.slug}`);
  if (component) return { title: `${component.name}: React component | ${SITE_NAME}`, description: `${component.description} Part of @tantuui/react, with examples, props and copy-ready code.` };

  const group = TOKEN_GROUPS.find((g) => path === `/products/tokens/${g.id}`);
  if (group) return { title: `${group.title}: design tokens | ${SITE_NAME}`, description: group.intro };

  const leaf = LEAVES.find((l) => l.to === path);
  if (leaf) return { title: `${leaf.label} | ${SITE_NAME}`, description: HOME_DESCRIPTION };

  return { title: `Page not found | ${SITE_NAME}`, description: HOME_DESCRIPTION, noindex: true };
}

function setMeta(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}
const metaTag = (key: "name" | "property", name: string) => () => {
  const el = document.createElement("meta");
  el.setAttribute(key, name);
  return el;
};

/** Update the head for the current route */
export function applySeo(pathname: string) {
  const { title, description, noindex } = metaFor(pathname);
  const url = `${SITE_URL}${pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname}`;
  document.title = title;
  setMeta('meta[name="description"]', metaTag("name", "description"), "content", description);
  setMeta('meta[property="og:title"]', metaTag("property", "og:title"), "content", title);
  setMeta('meta[property="og:description"]', metaTag("property", "og:description"), "content", description);
  setMeta('meta[property="og:url"]', metaTag("property", "og:url"), "content", url);
  setMeta('meta[name="twitter:title"]', metaTag("name", "twitter:title"), "content", title);
  setMeta('meta[name="twitter:description"]', metaTag("name", "twitter:description"), "content", description);
  setMeta('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), "href", url);
  setMeta('meta[name="robots"]', metaTag("name", "robots"), "content", noindex ? "noindex" : "index, follow");
}
