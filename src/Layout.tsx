import { Button, LinkText, Popover, Text } from "@tantuui/react";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { BrandName } from "./components";
import { Breadcrumbs } from "./Breadcrumbs";
import { Icon } from "./Icon";
import { NavLinkItem } from "./NavLinkItem";
import { HomeFooter } from "./pages/home/HomeFooter";
import { applySeo } from "./seo";
import { isSection, LEAVES, leavesIn, NAV, type NavItem, type NavLeaf, type NavNode } from "./nav";

const COLLAPSED_KEY = "tantuui-showcase:nav-collapsed";
const OPEN_KEY = "tantuui-showcase:nav-open";

const inPath = (pathname: string, to: string) => pathname === to || pathname.startsWith(`${to}/`);
const containsPage = (nodes: NavNode[], pathname: string) => leavesIn(nodes).some((l) => inPath(pathname, l.to));

/** Groups and sections that contain the current page start open; the user's choices are remembered */
function useOpenGroups(pathname: string) {
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(OPEN_KEY) ?? "{}") as Record<string, boolean>;
    } catch {
      return {};
    }
  });
  /** Groups you collapsed while on a page inside them. Remembered only for that page, so opening another page re-opens its groups. */
  const [closedAt, setClosedAt] = useState<Record<string, string>>({});
  /** A group with the current page is open, unless you collapsed it on this page; other groups follow your saved choice */
  const isOpen = (key: string, nodes: NavNode[]) => (containsPage(nodes, pathname) ? closedAt[key] !== pathname : (open[key] ?? false));
  const toggle = (key: string, nodes: NavNode[]) => {
    if (containsPage(nodes, pathname)) {
      setClosedAt((c) => {
        const next = { ...c };
        if (c[key] === pathname) delete next[key];
        else next[key] = pathname;
        return next;
      });
      return;
    }
    setOpen((o) => {
      const next = { ...o, [key]: !(o[key] ?? false) };
      sessionStorage.setItem(OPEN_KEY, JSON.stringify(next));
      return next;
    });
  };
  return { isOpen, toggle };
}
type OpenGroups = ReturnType<typeof useOpenGroups>;

function Leaf({ leaf, depth = 0, withIcon = false }: { leaf: NavLeaf; depth?: number; withIcon?: boolean }) {
  const icon = withIcon ? leaf.icon : undefined;
  const level = icon ? "product" : depth > 1 ? "nested" : "default";
  return (
    <li>
      <NavLinkItem to={leaf.to} label={leaf.label} icon={icon} badge={leaf.badge} level={level} />
    </li>
  );
}

/**
 * The expanded tree under a group. Product sections (React, Tokens, Full Calendar) show their icon;
 * plain sections (Components, Free, Pro) are small headings with a count. Both expand and collapse.
 */
function NavTree({ nodes, path, depth, groups }: { nodes: NavNode[]; path: string; depth: number; groups: OpenGroups }) {
  const { pathname } = useLocation();
  return (
    <ul className={depth === 1 ? "snav__group" : "snav__sub"}>
      {nodes.map((n) => {
        if (!isSection(n)) return <Leaf key={n.to} leaf={n} depth={depth} />;
        const key = `${path}/${n.label}`;
        const open = groups.isOpen(key, n.children);
        const current = containsPage(n.children, pathname);
        return (
          <li key={n.label} className={n.icon ? "snav__product" : undefined}>
            <button
              type="button"
              className={n.icon ? `snav__product-toggle${current ? " is-current" : ""}` : "snav__section"}
              aria-expanded={open}
              onClick={() => groups.toggle(key, n.children)}
            >
              {n.icon && <Icon name={n.icon} className="icon--sm" />}
              <span className="snav__text">{n.label}</span>
              {!n.icon && <span className="snav__count">{leavesIn(n.children).length}</span>}
              <Icon name="chevron" className={`snav__chevron${open ? " is-open" : ""}`} />
            </button>
            {open && <NavTree nodes={n.children} path={key} depth={depth + 1} groups={groups} />}
          </li>
        );
      })}
    </ul>
  );
}

/** Long sections (30 components) become one link in the flyout, to keep it short */
const FLYOUT_MAX_LINKS = 8;

/** Links of one product (or section) in the collapsed flyout */
function FlyoutLinks({ nodes }: { nodes: NavNode[] }) {
  return (
    <ul>
      {nodes.map((n) => {
        if (!isSection(n)) return <Leaf key={n.to} leaf={n} />;
        const leaves = leavesIn(n.children);
        if (leaves.length > FLYOUT_MAX_LINKS)
          return <Leaf key={n.label} leaf={{ label: `${n.label} (${leaves.length})`, to: leaves[0].to }} />;
        return (
          <li key={n.label} className="snav-flyout__section">
            <Text as="span" size="2xs" weight="bold" color="tertiary" className="snav-flyout__heading">
              {n.label}
            </Text>
            <FlyoutLinks nodes={n.children} />
          </li>
        );
      })}
    </ul>
  );
}

/** The flyout for a group: its plain links on top, then one column per product */
function FlyoutMenu({ item }: { item: NavItem }) {
  const nodes = item.group ?? [];
  const links = nodes.filter((n): n is NavLeaf => !isSection(n));
  const sections = nodes.filter(isSection);
  return (
    <>
      <div className="snav-flyout__head">
        <Text as="p" size="sm" weight="semibold">
          {item.label}
        </Text>
        {links.length > 0 && (
          <ul className="snav-flyout__links">
            {links.map((l) => (
              <Leaf key={l.to} leaf={l} />
            ))}
          </ul>
        )}
      </div>
      <div className="snav-flyout__cols">
        {sections.map((s) => (
          <section key={s.label} className="snav-flyout__col" aria-label={s.label}>
            <Text as="p" size="xs" weight="semibold" className="snav-flyout__col-title">
              {s.icon && <Icon name={s.icon} className="icon--sm" />}
              {s.label}
            </Text>
            <FlyoutLinks nodes={s.children} />
          </section>
        ))}
      </div>
    </>
  );
}

const HOVER_OPEN_MS = 80;
const HOVER_CLOSE_MS = 180;

/**
 * Collapsed rail: hovering an icon shows its submenu (or its name) in a flyout; clicking pins it open.
 * Escape, an outside click or opening a page closes it.
 */
function useFlyout() {
  const { pathname } = useLocation();
  const [state, setState] = useState<{ key: string; pinned: boolean } | null>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const clear = () => window.clearTimeout(timer.current);
  const close = useCallback(() => (clear(), setState(null)), []);
  useEffect(close, [pathname, close]);
  useEffect(() => clear, []);
  // Escape returns focus to the icon that opened the flyout
  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && anchor.current?.querySelector<HTMLElement>("a, button")?.focus();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [state]);

  const show = (key: string, el: HTMLElement, pinned: boolean) => {
    clear();
    anchor.current = el;
    setState({ key, pinned });
  };
  return {
    anchor,
    openKey: state?.key,
    close,
    triggerProps: (key: string) => ({
      onMouseEnter: (e: MouseEvent<HTMLElement>) => {
        const el = e.currentTarget;
        clear();
        if (state?.pinned && state.key !== key) return;
        timer.current = window.setTimeout(() => show(key, el, false), state ? 0 : HOVER_OPEN_MS);
      },
      onMouseLeave: () => {
        clear();
        if (!state?.pinned) timer.current = window.setTimeout(() => setState(null), HOVER_CLOSE_MS);
      },
    }),
    panel,
    toggle: (key: string, el: HTMLElement, fromKeyboard: boolean) => {
      if (state?.key === key && state.pinned) return close();
      show(key, el, true);
      // Opened with Enter or Space: move focus into the flyout, which is rendered at the end of <body>
      if (fromKeyboard) window.setTimeout(() => panel.current?.querySelector<HTMLElement>("a")?.focus(), 30);
    },
    /** Keep a hover flyout open while the pointer is over it */
    flyoutProps: {
      onMouseEnter: clear,
      onMouseLeave: () => {
        if (!state?.pinned) timer.current = window.setTimeout(() => setState(null), HOVER_CLOSE_MS);
      },
    },
  };
}

function SideNav({ collapsed }: { collapsed: boolean }) {
  const { pathname } = useLocation();
  const groups = useOpenGroups(pathname);
  const flyout = useFlyout();
  const openItem = collapsed ? NAV.find((i) => i.label === flyout.openKey) : undefined;

  return (
    <>
      <ul className="snav">
        {NAV.map((item) => {
          const key = item.label;
          const flyoutOpen = flyout.openKey === key;
          if (item.href)
            return (
              <li key={key} {...(collapsed ? flyout.triggerProps(key) : {})}>
                <a href={item.href} target="_blank" rel="noreferrer" className="snav__item" aria-label={collapsed ? `${item.label} (opens in a new tab)` : undefined}>
                  <Icon name={item.icon} />
                  <span className="snav__text">{item.label}</span>
                  <Icon name="external" className="icon--sm snav__external" />
                </a>
              </li>
            );
          if (item.to)
            return (
              <li key={key} {...(collapsed ? flyout.triggerProps(key) : {})}>
                <NavLink to={item.to} end className={({ isActive }) => `snav__item${isActive ? " is-active" : ""}`} aria-label={collapsed ? item.label : undefined}>
                  <Icon name={item.icon} />
                  <span className="snav__text">{item.label}</span>
                </NavLink>
              </li>
            );
          const nodes = item.group ?? [];
          const active = containsPage(nodes, pathname);
          const open = groups.isOpen(key, nodes) && !collapsed;
          return (
            <li key={key} {...(collapsed ? flyout.triggerProps(key) : {})}>
              <button
                type="button"
                className={`snav__item snav__toggle${active ? " is-current" : ""}${flyoutOpen ? " is-hovered" : ""}`}
                aria-expanded={collapsed ? flyoutOpen : open}
                aria-haspopup={collapsed ? "menu" : undefined}
                aria-label={collapsed ? item.label : undefined}
                onClick={(e) => (collapsed ? flyout.toggle(key, e.currentTarget.parentElement!, e.detail === 0) : groups.toggle(key, nodes))}
              >
                <Icon name={item.icon} />
                <span className="snav__text">{item.label}</span>
                <Icon name="chevron" className={`snav__chevron${open ? " is-open" : ""}`} />
              </button>
              {open && <NavTree nodes={nodes} path={key} depth={1} groups={groups} />}
            </li>
          );
        })}
      </ul>
      {collapsed && flyout.openKey && (
        <Popover triggerRef={flyout.anchor} isOpen onClose={flyout.close} placement="right-start" offset={8} positionStrategy="fixed" className={`snav-flyout${openItem?.group ? "" : " snav-flyout--label"}`}>
          <div ref={flyout.panel} {...flyout.flyoutProps}>
            {openItem?.group ? (
              <FlyoutMenu item={openItem} />
            ) : (
              <Text as="span" size="xs" weight="medium">
                {flyout.openKey}
              </Text>
            )}
          </div>
        </Popover>
      )}
    </>
  );
}

/** Previous / next page links in nav order */
function Pager() {
  const { pathname } = useLocation();
  const i = LEAVES.findIndex((l) => l.to === pathname);
  // The home page has its own calls to action
  if (i < 0 || pathname === "/") return null;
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
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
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
  // Title, description and canonical URL for search engines and link previews
  useEffect(() => applySeo(pathname), [pathname]);
  // Links like /#services scroll to that section after the page renders
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [pathname, hash]);

  return (
    <div className={`app${collapsed ? " is-collapsed" : ""}${drawer ? " has-drawer" : ""}`}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="header">
        <button type="button" className="header__icon" aria-label={navOpen ? "Collapse navigation" : "Expand navigation"} aria-controls="sidenav" aria-expanded={navOpen} onClick={toggleNav} title={navOpen ? "Collapse navigation" : "Expand navigation"}>
          <Icon name="menu" />
        </button>
        <Link to="/" className="brand" aria-label="TantuUI home">
          <img className="brand__logo" src={`${import.meta.env.BASE_URL}brand_logo.png`} alt="" width="28" height="28" />
          <BrandName />
        </Link>
        <div className="header__actions">
          <LinkText href="https://github.com/pawan-rocks/tantuUI" target="_blank" rel="noreferrer" variant="secondary" size="sm" weight="medium" noHoverUnderline className="header__github">
            GitHub
            <Icon name="external" className="icon--sm" />
          </LinkText>
          <Button intent="primary" size="sm" onClick={() => navigate("/contact")}>
            Contact us
          </Button>
        </div>
      </header>
      <div className="drawer-backdrop" onClick={() => setDrawer(false)} aria-hidden="true" />
      <aside id="sidenav" className="sidenav" aria-label="Main navigation">
        <div className="sidenav__top">
          <button type="button" className="header__icon sidenav__close" aria-label="Close navigation" onClick={() => setDrawer(false)}>
            <Icon name="close" />
          </button>
        </div>
        <nav aria-label="Main">
          <SideNav collapsed={collapsed && !phone} />
        </nav>
      </aside>
      <main id="main" className="main">
        <Breadcrumbs />
        <div className="main__inner">
          <Outlet />
          <Pager />
        </div>
        {pathname === "/" ? (
          <HomeFooter />
        ) : (
          <footer className="footer">
            <Text as="p" size="sm" color="tertiary">
              © {new Date().getFullYear()} TantuUI · Built with @tantuui/react and @tantuui/tokens
            </Text>
          </footer>
        )}
      </main>
    </div>
  );
}
