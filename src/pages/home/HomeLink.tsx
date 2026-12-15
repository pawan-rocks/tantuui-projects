import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Href } from "./content";

type Look = "primary" | "outline" | "inverse" | "text";

/** A link that looks like a button. Router links for pages and #anchors, a plain new-tab link for http(s) URLs. */
export function HomeLink({ to, look = "primary", children }: { to: Href; look?: Look; children: ReactNode }) {
  const className = `home-btn home-btn--${look}`;
  if (/^https?:/.test(to))
    return (
      <a href={to} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  );
}
