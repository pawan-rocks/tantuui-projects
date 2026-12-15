import { Text } from "@tantuui/react";
import { Link } from "react-router-dom";
import { BrandName } from "../../components";
import { FOOTER } from "./content";

/** Footer for the home page: brand, tagline and four link columns */
export function HomeFooter() {
  return (
    <footer className="home-footer">
      <div className="home-footer__grid">
        <div className="home-footer__brand">
          <Text as="p" size="xl">
            <BrandName />
          </Text>
          <Text as="p" size="sm" color="secondary">
            {FOOTER.tagline}
          </Text>
        </div>
        {FOOTER.columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <Text as="h2" size="sm" weight="semibold">
              {col.title}
            </Text>
            <ul>
              {col.links.map((l) => (
                <li key={`${col.title}-${l.label}`}>
                  {/^https?:/.test(l.to) ? (
                    <a href={l.to} target="_blank" rel="noreferrer">
                      {l.label} ↗
                    </a>
                  ) : (
                    <Link to={l.to}>{l.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <Text as="p" size="sm" color="tertiary" className="home-footer__copy">
        © {new Date().getFullYear()} TantuUI. All rights reserved.
      </Text>
    </footer>
  );
}
