// The side navigation. Groups and sections expand and collapse; each leaf is a route.
// Sections can nest: Products / React / Components / Button.
import { COMPONENT_DOCS } from "./pages/react/componentDocs";
import { TOKEN_GROUPS } from "./pages/tokens/tokenData";

import type { IconName } from "./Icon";

export interface NavLeaf {
  label: string;
  to: string;
  badge?: "PRO" | "NEW";
  /** Shown in the expanded side nav when the leaf sits next to product sections */
  icon?: IconName;
}
export interface NavSection {
  label: string;
  /** Shown for product sections */
  icon?: IconName;
  children: NavNode[];
}
export type NavNode = NavLeaf | NavSection;
export interface NavItem {
  label: string;
  icon: IconName;
  to?: string;
  /** An outside site: opens in a new tab */
  href?: string;
  group?: NavNode[];
}

export const isSection = (x: NavNode): x is NavSection => "children" in x;

/** Every leaf under a list of nodes, depth first */
export const leavesIn = (nodes: NavNode[]): NavLeaf[] => nodes.flatMap((n) => (isSection(n) ? leavesIn(n.children) : [n]));

export const NAV: NavItem[] = [
  { label: "Home", icon: "home", to: "/" },
  {
    label: "Products",
    icon: "grid",
    group: [
      { label: "Overview", to: "/products" },
      {
        label: "React",
        icon: "react",
        children: [
          { label: "Overview", to: "/products/react" },
          { label: "Playground", to: "/products/react/playground", badge: "NEW" },
          { label: "Components", children: COMPONENT_DOCS.map((c) => ({ label: c.name, to: `/products/react/components/${c.slug}` })) },
        ],
      },
      {
        label: "Tokens",
        icon: "tokens",
        children: [
          { label: "Overview", to: "/products/tokens" },
          { label: "How to set up", to: "/products/tokens/setup" },
          { label: "Utility classes", to: "/products/tokens/utilities" },
          { label: "Token reference", children: TOKEN_GROUPS.map((g) => ({ label: g.title, to: `/products/tokens/${g.id}` })) },
        ],
      },
      {
        label: "Full Calendar",
        icon: "calendar",
        children: [
          { label: "Overview", to: "/products/calendar" },
          {
            label: "Free",
            children: [
              { label: "Demo", to: "/products/calendar/free" },
              { label: "Scheduler", to: "/products/calendar/free-scheduler" },
              { label: "Themes", to: "/products/calendar/themes" },
              { label: "Playground", to: "/products/calendar/free-playground" },
            ],
          },
          {
            label: "Pro",
            children: [
              { label: "Demo", to: "/products/calendar/pro" },
              { label: "Scheduler", to: "/products/calendar/pro-scheduler" },
              { label: "Custom cards", to: "/products/calendar/cards" },
              { label: "Playground", to: "/products/calendar/pro-playground" },
            ],
          },
          { label: "FullCalendar API (Free + Pro)", to: "/products/calendar/fullcalendar" },
        ],
      },
      {
        label: "File Gallery",
        icon: "gallery",
        children: [
          { label: "Overview", to: "/products/file-gallery" },
          { label: "How to set up", to: "/products/file-gallery/setup" },
          { label: "Playground", to: "/products/file-gallery/playground", badge: "NEW" },
        ],
      },
      {
        label: "Maps",
        icon: "map",
        children: [
          { label: "Overview", to: "/products/map" },
          { label: "How to set up", to: "/products/map/setup" },
          { label: "Map Studio", to: "/products/map/studio", badge: "NEW" },
        ],
      },
    ],
  },
  { label: "Services", icon: "services", to: "/services" },
  { label: "AI Design to Code", icon: "bolt", to: "/ai-design-to-code" },
  { label: "Template Design", icon: "template", href: "https://ui.pawanwebtech.dev/" },
  { label: "About", icon: "info", to: "/about" },
  { label: "Blog", icon: "blog", to: "/blog" },
  { label: "Contact us", icon: "mail", to: "/contact" },
];

export interface Crumb {
  label: string;
  /** Missing for the current page and for labels without a page of their own */
  to?: string;
}

/** Pages that are not in the side navigation */
const EXTRA_CRUMBS: Record<string, Crumb[]> = {
  "/ai-studio": [{ label: "AI Studio" }],
  "/products/calendar/frameworks": [{ label: "Products", to: "/products" }, { label: "Full Calendar", to: "/products/calendar" }, { label: "Framework guide" }],
};

const OVERVIEWS = new Set(["Overview"]);

/** Crumbs from `nodes` down to the leaf at `pathname`. A section links to its first page (its overview). */
function findTrail(nodes: NavNode[], pathname: string, parents: Crumb[]): Crumb[] | null {
  for (const n of nodes) {
    if (!isSection(n)) {
      if (n.to !== pathname) continue;
      // An overview is the section's own page: end the trail at the section (Products / React)
      const owner = parents[parents.length - 1];
      return OVERVIEWS.has(n.label) && owner?.to === n.to ? [...parents.slice(0, -1), { label: owner.label }] : [...parents, { label: n.label }];
    }
    const first = leavesIn(n.children)[0];
    const found = findTrail(n.children, pathname, [...parents, { label: n.label, to: first?.to }]);
    if (found) return found;
  }
  return null;
}

/** Breadcrumb trail for a path, following the side navigation: Products / React / Components / Button */
export function trailFor(pathname: string): Crumb[] {
  if (EXTRA_CRUMBS[pathname]) return EXTRA_CRUMBS[pathname];
  for (const item of NAV) {
    if (item.to) {
      if (item.to === pathname && item.to !== "/") return [{ label: item.label }];
      continue;
    }
    const first = leavesIn(item.group ?? [])[0];
    const trail = findTrail(item.group ?? [], pathname, [{ label: item.label, to: first?.to }]);
    if (trail) return trail;
  }
  return [];
}

/** All leaves in order, for the previous/next links */
export const LEAVES: NavLeaf[] = NAV.flatMap((i) => (i.to ? [{ label: i.label, to: i.to }] : pagerLeaves(i.group ?? [], i.label)));

/** Leaves for the pager: "Overview" alone is unclear there, so it becomes "React overview" */
function pagerLeaves(nodes: NavNode[], owner: string): NavLeaf[] {
  return nodes.flatMap((n) => (isSection(n) ? pagerLeaves(n.children, n.label) : [OVERVIEWS.has(n.label) ? { ...n, label: `${owner} overview` } : n]));
}
