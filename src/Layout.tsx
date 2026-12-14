import { Text } from "@tantuui/react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Breadcrumbs } from "./Breadcrumbs";
import { Icon } from "./Icon";
import { isSection, LEAVES, NAV, type NavItem, type NavLeaf } from "./nav";

const leavesOf = (item: NavItem): NavLeaf[] => (item.group ?? []).flatMap((c) => (isSection(c) ? c.children : [c]));

const COLLAPSED_KEY = "tantuui-showcase:nav-collapsed";
const OPEN_KEY = "tantuui-showcase:nav-open";

/** Groups that contain the current page start open; the user's choices are remembered */
function useOpenGroups(pathname: string) {
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(OPEN_KEY) ?? "{}") as Record<string, boolean>;
    } catch {
      return {};
    }
  });
  const contains = (item: NavItem) => leavesOf(item).some((l) => pathname === l.to || pathname.startsWith(`${l.to}/`));
  const isOpen = (key: string, item?: NavItem) => open[key] ?? (item ? contains(item) : false);
  const toggle = (key: string, item?: NavItem) =>
    setOpen((o) => {
      const next = { ...o, [key]: !isOpen(key, item) };
      localStorage.setItem(OPEN_KEY, JSON.stringify(next));
      return next;
    });
  return { isOpen, toggle };
}

function Leaf({ leaf, nested }: { leaf: NavLeaf; nested?: boolean }) {
  return (
    <li>
      <NavLink to={leaf.to} end className={({ isActive }) => `snav__leaf${nested ? " snav__leaf--nested" : ""}${isActive ? " is-active" : ""}`}>
        <span className="snav__text">{leaf.label}</span>
        {leaf.badge && <span className={`snav__badge snav__badge--${leaf.badge.toLowerCase()}`}>{leaf.badge}</span>}
      </NavLink>
    </li>
  );
}

function SideNav({ collapsed, onExpand }: { collapsed: boolean; onExpand: () => void }) {
  const { pathname } = useLocation();
  const { isOpen, toggle } = useOpenGroups(pathname);

  return (
    <ul className="snav">
      {NAV.map((item) => {
        if (item.to)
          return (
            <li key={item.label}>
              <NavLink to={item.to} end className={({ isActive }) => `snav__item${isActive ? " is-active" : ""}`} title={collapsed ? item.label : undefined}>
                <Icon name={item.icon} />
                <span className="snav__text">{item.label}</span>
              </NavLink>
            </li>
          );
        const key = item.label;
        const open = isOpen(key, item) && !collapsed;
        const active = leavesOf(item).some((l) => pathname === l.to || pathname.startsWith(`${l.to}/`));
        return (
          <li key={key}>
            <button
              type="button"
              className={`snav__item snav__toggle${active ? " is-current" : ""}`}
              aria-expanded={open}
              title={collapsed ? item.label : undefined}
              onClick={() => (collapsed ? (onExpand(), !isOpen(key, item) && toggle(key, item)) : toggle(key, item))}
            >
              <Icon name={item.icon} />
              <span className="snav__text">{item.label}</span>
              <Icon name="chevron" className={`snav__chevron${open ? " is-open" : ""}`} />
            </button>
            {open && (
              <ul className="snav__group">
                {(item.group ?? []).map((c) =>
                  isSection(c) ? (
                    <li key={c.label}>
                      <button type="button" className="snav__section" aria-expanded={isOpen(`${key}/${c.label}`) || c.children.some((l) => l.to === pathname)} onClick={() => toggle(`${key}/${c.label}`)}>
                        {c.label}
                        <span className="snav__count">{c.children.length}</span>
                        <Icon name="chevron" className={`snav__chevron${isOpen(`${key}/${c.label}`) || c.children.some((l) => l.to === pathname) ? " is-open" : ""}`} />
                      </button>
                      {(isOpen(`${key}/${c.label}`) || c.children.some((l) => l.to === pathname)) && (
                        <ul>
                          {c.children.map((l) => (
                            <Leaf key={l.to} leaf={l} nested />
                          ))}
                        </ul>
                      )}
                    </li>
                  ) : (
                    <Leaf key={c.to} leaf={c} />
                  ),
                )}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Previous / next page links in nav order */
function Pager() {
  const { pathname } = useLocation();
  const i = LEAVES.findIndex((l) => l.to === pathname);
  if (i < 0) return null;
  const prev = LEAVES[i - 1];
  const next = LEAVES[i + 1];
  return (
    <nav className="pager" aria-label="Pages">
      {prev ? (
        <Link to={prev.to} className="pager__link">
          <span>Previous</span>
          {prev.label}
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link to={next.to} className="pager__link pager__link--next">
          <span>Next</span>
          {next.label}
        </Link>
      )}
    </nav>
  );
}

export function Layout() {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === "1");
  const [drawer, setDrawer] = useState(false);
  // Phones get a drawer instead of a collapsible column (same breakpoint as styles.css)
  const [phone, setPhone] = useState(() => window.matchMedia("(max-width: 860px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px)");
    const onChange = () => setPhone(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  useEffect(() => localStorage.setItem(COLLAPSED_KEY, collapsed ? "1" : "0"), [collapsed]);
  const navOpen = phone ? drawer : !collapsed;
  const toggleNav = () => (phone ? setDrawer((d) => !d) : setCollapsed((c) => !c));
  // New page: close the mobile drawer and start at the top
  useEffect(() => {
    setDrawer(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={`app${collapsed ? " is-collapsed" : ""}${drawer ? " has-drawer" : ""}`}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="header">
        <button type="button" className="header__icon" aria-label={navOpen ? "Collapse navigation" : "Expand navigation"} aria-controls="sidenav" aria-expanded={navOpen} onClick={toggleNav} title={navOpen ? "Collapse navigation" : "Expand navigation"}>
          <Icon name={phone ? "menu" : navOpen ? "panel-close" : "panel-open"} />
        </button>
        <Link to="/" className="brand" aria-label="TantuUI home">
          <img className="brand__logo" src={`${import.meta.env.BASE_URL}brand_logo.png`} alt="" width="32" height="32" />
          <span className="brand__text">
            <span style={{ fontSize: 20, fontWeight: 700, background: "linear-gradient(135deg,#b927f1,#4f46e5)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>TantuUI</span>
          </span>
        </Link>
        <Breadcrumbs />
        <nav className="header__links" aria-label="Quick links">
          <NavLink to="/projects/react/playground">Playground</NavLink>
          <NavLink to="/projects/tokens/setup">Tokens setup</NavLink>
          <NavLink to="/projects/calendar/free-playground">Calendar</NavLink>
          <a href="https://github.com/pawan-rocks/tantuUI" target="_blank" rel="noreferrer" className="header__ext">
            GitHub
            <Icon name="external" className="icon--sm" />
          </a>
        </nav>
        <Link to="/contact" className="header__cta">
          Contact us
        </Link>
      </header>
      <div className="drawer-backdrop" onClick={() => setDrawer(false)} aria-hidden="true" />
      <aside id="sidenav" className="sidenav" aria-label="Main navigation">
        <div className="sidenav__top">
          <button type="button" className="header__icon sidenav__close" aria-label="Close navigation" onClick={() => setDrawer(false)}>
            <Icon name="close" />
          </button>
        </div>
        <nav aria-label="Main">
          <SideNav collapsed={collapsed && !phone} onExpand={() => setCollapsed(false)} />
        </nav>
      </aside>
      <main id="main" className="main">
        <div className="main__inner">
          <Outlet />
          <Pager />
        </div>
        <footer className="footer">
          <Text as="p" size="sm" color="tertiary">
            © {new Date().getFullYear()} TantuUI · Built with @tantuui/react and @tantuui/tokens
          </Text>
        </footer>
      </main>
    </div>
  );
}
