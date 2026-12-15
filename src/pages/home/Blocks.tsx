// Blocks shared by the home page and the company pages (About, Services, AI, Blog)
import { Text } from "@tantuui/react";
import type { ReactNode } from "react";
import { AI, FINAL_CTA, type Href } from "./content";
import { HomeLink } from "./HomeLink";

export interface Action {
  label: string;
  to: Href;
}

/** Top of a company page: eyebrow, h1, lead and up to two actions, with optional artwork on the right */
export function PageHero({ eyebrow, title, lead, primary, secondary, media }: { eyebrow: string; title: string; lead: string; primary?: Action; secondary?: Action; media?: ReactNode }) {
  return (
    <section className={`home-hero home-hero--page${media ? " home-hero--split" : ""}`} aria-labelledby="page-title">
      <div className="home-hero__body">
        <Text as="p" size="xs" weight="semibold" className="home-eyebrow">
          {eyebrow}
        </Text>
        <Text as="h1" id="page-title" size="4xl" weight="bold" className="home-hero__title">
          {title}
        </Text>
        <Text as="p" size="lg" color="secondary" className="home-hero__lead">
          {lead}
        </Text>
        {primary && (
          <div className="home-actions">
            <HomeLink to={primary.to}>{primary.label}</HomeLink>
            {secondary && (
              <HomeLink to={secondary.to} look="outline">
                {secondary.label}
              </HomeLink>
            )}
          </div>
        )}
      </div>
      {media && <div className="home-hero__media">{media}</div>}
    </section>
  );
}

/** Closing call to action, the same on every page that uses it */
export function FinalCta() {
  return (
    <section className="home-section home-final" aria-labelledby="final-title">
      <Text as="h2" id="final-title" size="3xl" weight="bold" className="home-title">
        {FINAL_CTA.title}
      </Text>
      <Text as="p" size="md" color="secondary" className="home-final__text">
        {FINAL_CTA.text}
      </Text>
      <div className="home-actions home-actions--center">
        <HomeLink to={FINAL_CTA.primary.to}>{FINAL_CTA.primary.label}</HomeLink>
        <HomeLink to={FINAL_CTA.secondary.to} look="outline">
          {FINAL_CTA.secondary.label}
        </HomeLink>
      </div>
    </section>
  );
}

/** The AI Design to Code panel: navy gradient, four workflow steps. `page` makes its title the page's h1. */
export function AiPanel({ page = false, cta = true }: { page?: boolean; cta?: boolean }) {
  return (
    <section id="ai" className="home-section home-ai" aria-labelledby="ai-title">
      <Text as="p" size="xs" weight="semibold" className="home-eyebrow">
        {AI.eyebrow}
      </Text>
      <Text as={page ? "h1" : "h2"} id="ai-title" size={page ? "4xl" : "3xl"} weight="bold" className="home-title">
        {AI.title}
      </Text>
      <Text as="p" size="lg" className="home-ai__lead">
        {AI.lead}
      </Text>
      <Text as="p" size="md" className="home-ai__text">
        {AI.text}
      </Text>
      <ol className="home-steps home-steps--ai">
        {AI.steps.map((s, i) => (
          <li key={s.title}>
            <span className="home-steps__num" aria-hidden="true">
              {i + 1}
            </span>
            <Text as="h3" size="md" weight="semibold">
              {s.title}
            </Text>
            <Text as="p" size="sm">
              {s.text}
            </Text>
          </li>
        ))}
      </ol>
      <Text as="p" size="lg" weight="semibold">
        {AI.highlight}
      </Text>
      {cta && (
        <div className="home-actions">
          <HomeLink to={AI.cta.to} look="inverse">
            {AI.cta.label}
          </HomeLink>
        </div>
      )}
    </section>
  );
}
