// The side navigation. Groups expand and collapse; each leaf is a route.
import { COMPONENT_DOCS } from "./pages/react/componentDocs";
import { TOKEN_GROUPS } from "./pages/tokens/tokenData";

import type { IconName } from "./Icon";

export interface NavLeaf {
  label: string;
  to: string;
  badge?: "PRO" | "NEW";
}
export interface NavGroup {
  label: string;
  /** Sub-groups, e.g. "Components" under React */
  children: (NavLeaf | NavSection)[];
}
export interface NavSection {
  label: string;
  children: NavLeaf[];
}
export interface NavItem {
  label: string;
  icon: IconName;
  to?: string;
  group?: NavGroup["children"];
}

export const isSection = (x: NavLeaf | NavSection): x is NavSection => "children" in x;

export const NAV: NavItem[] = [
  { label: "Dashboard", icon: "home", to: "/" },
  {
    label: "Tokens",
    icon: "tokens",
    group: [
      { label: "Overview", to: "/projects/tokens" },
      { label: "How to set up", to: "/projects/tokens/setup" },
      { label: "Utility classes", to: "/projects/tokens/utilities" },
      { label: "Token reference", children: TOKEN_GROUPS.map((g) => ({ label: g.title, to: `/projects/tokens/${g.id}` })) },
    ],
  },
  {
    label: "React",
    icon: "react",
    group: [
      { label: "Overview", to: "/projects/react" },
      { label: "Playground", to: "/projects/react/playground", badge: "NEW" },
      { label: "Components", children: COMPONENT_DOCS.map((c) => ({ label: c.name, to: `/projects/react/components/${c.slug}` })) },
    ],
  },
  {
    label: "Full Calendar",
    icon: "calendar",
    group: [
      { label: "Overview", to: "/projects/calendar" },
      {
        label: "Free",
        children: [
          { label: "Demo", to: "/projects/calendar/free" },
          { label: "Scheduler", to: "/projects/calendar/free-scheduler" },
          { label: "Themes", to: "/projects/calendar/themes" },
          { label: "FullCalendar API", to: "/projects/calendar/fullcalendar" },
          { label: "Playground", to: "/projects/calendar/free-playground" },
        ],
      },
      {
        label: "Pro",
        children: [
          { label: "Demo", to: "/projects/calendar/pro" },
          { label: "Scheduler", to: "/projects/calendar/pro-scheduler" },
          { label: "Custom cards", to: "/projects/calendar/cards" },
          { label: "Playground", to: "/projects/calendar/pro-playground" },
        ],
      },
    ],
  },
  { label: "Contact us", icon: "mail", to: "/contact" },
];

export interface Crumb {
  label: string;
  /** Missing for the current page and for labels without a page of their own */
  to?: string;
}

/** Pages that are not in the side navigation */
const EXTRA_CRUMBS: Record<string, Crumb[]> = {
  "/projects": [{ label: "Projects" }],
  "/projects/calendar/frameworks": [{ label: "Full Calendar", to: "/projects/calendar" }, { label: "Framework guide" }],
};

/** Breadcrumb trail for a path, following the side navigation: Group / Section / Page */
export function trailFor(pathname: string): Crumb[] {
  if (EXTRA_CRUMBS[pathname]) return EXTRA_CRUMBS[pathname];
  for (const item of NAV) {
    if (item.to) {
      if (item.to === pathname && item.to !== "/") return [{ label: item.label }];
      continue;
    }
    const children = item.group ?? [];
    const first = children.find((c): c is NavLeaf => !isSection(c));
    const head: Crumb = { label: item.label, to: first?.to };
    for (const c of children) {
      if (!isSection(c)) {
        if (c.to === pathname) return c === first ? [{ label: item.label }] : [head, { label: c.label }];
        continue;
      }
      const leaf = c.children.find((l) => l.to === pathname);
      if (leaf) return [head, { label: c.label }, { label: leaf.label }];
    }
  }
  return [];
}

/** All leaves in order, for the previous/next links */
export const LEAVES: NavLeaf[] = NAV.flatMap((i) => (i.to ? [{ label: i.label, to: i.to }] : (i.group ?? []).flatMap((c) => (isSection(c) ? c.children : [c]))));
