// Where you are, shown in the header: Group / Section / Page, following the side navigation.
import { Link, useLocation } from "react-router-dom";
import { trailFor } from "./nav";

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const trail = trailFor(pathname);
  if (!trail.length) return null;
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {trail.map((c, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={`${c.label}-${i}`} className={last ? "crumbs__current" : undefined}>
              {last ? <span aria-current="page">{c.label}</span> : c.to ? <Link to={c.to}>{c.label}</Link> : <span>{c.label}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
