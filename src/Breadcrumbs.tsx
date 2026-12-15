// Where you are, shown in the header: Group / Section / Page, following the side navigation.
import { Link, useLocation } from "react-router-dom";
import { trailFor } from "./nav";
import { LinkText, Text } from "@tantuui/react";
import { Icon } from "./Icon";

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const trail = trailFor(pathname);
  // Breadcrumbs only help inside the Products section, where pages are nested
  if (trail[0]?.label !== "Products") return null;
  return (
    <nav className="crumbs tui-bg-brand-secondary-50 tui-px-4 tui-h-10 tui-flex tui-items-center tui-border-b-1 tui-border-brand-secondary-300" aria-label="Breadcrumb">
      <ol>
        {trail.map((c, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={`${c.label}-${i}`} className={last ? "crumbs__current tui-tracking-wide" : "tui-tracking-wide"}>
              {i > 0 && <Icon name="chevron" className="crumbs__sep" />}
              {last ? <Text color="black" size="sm" aria-current="page">{c.label}</Text> : c.to 
              ? <Link to={c.to}>
                  <LinkText size="sm" variant="blue">{c.label}</LinkText>
                </Link> 
              : <Text size="sm">{c.label}</Text>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
