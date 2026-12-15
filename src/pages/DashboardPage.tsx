import { Pill, Text } from "@tantuui/react";
import { Card } from "../components";
import { Icon } from "../Icon";
import { Thumbnail } from "../Thumbnails";
import { ABOUT, HERO, PROCESS, PRODUCTS, PRODUCTS_SECTION, SERVICES, SERVICES_SECTION, STACK, WHY } from "./home/content";
import { AiPanel, FinalCta } from "./home/Blocks";
import { HomeLink } from "./home/HomeLink";

/** Eyebrow, heading and intro shared by every home section */
function SectionHead({ id, eyebrow, title, text }: { id: string; eyebrow: string; title: string; text?: string }) {
  return (
    <header className="home-head">
      <Text as="p" size="xs" weight="semibold" className="home-eyebrow">
        {eyebrow}
      </Text>
      <Text as="h2" id={id} size="3xl" weight="bold" className="home-title">
        {title}
      </Text>
      {text && (
        <Text as="p" size="md" color="secondary">
          {text}
        </Text>
      )}
    </header>
  );
}

export function DashboardPage() {
  return (
    <div className="home">
      <section className="home-hero" aria-labelledby="home-title">
        <Text as="p" size="xs" weight="semibold" className="home-eyebrow">
          {HERO.eyebrow}
        </Text>
        <Text as="h1" id="home-title" size="5xl" weight="bold" className="home-hero__title">
          {HERO.title}
        </Text>
        <Text as="p" size="lg" className="home-hero__lead">
          {HERO.lead}
        </Text>
        <Text as="p" size="md" color="secondary" className="home-hero__text">
          {HERO.text}
        </Text>
        <div className="home-actions">
          <HomeLink to={HERO.primary.to}>{HERO.primary.label}</HomeLink>
          <HomeLink to={HERO.secondary.to} look="outline">
            {HERO.secondary.label}
          </HomeLink>
        </div>
        <ul className="home-keywords" aria-label="Focus areas">
          {HERO.keywords.map((k) => (
            <li key={k}>
              <Pill size="md" variant="subtle" intent="primary" label={k} />
            </li>
          ))}
        </ul>
      </section>

      <section id="about" className="home-section home-about" aria-labelledby="about-title">
        <div>
          <SectionHead id="about-title" eyebrow={ABOUT.eyebrow} title={ABOUT.title} />
          <div className="home-prose">
            {ABOUT.paragraphs.map((p) => (
              <Text key={p} as="p" size="md" color="secondary">
                {p}
              </Text>
            ))}
          </div>
        </div>
        <Card as="aside" p="6" rounded="2xl" shadow="none" bg="primary-subtle" className="home-mission" aria-label={ABOUT.missionLabel}>
          <Text as="p" size="xs" weight="semibold" className="home-eyebrow">
            {ABOUT.missionLabel}
          </Text>
          <Text as="p" size="xl" weight="semibold">
            {ABOUT.mission}
          </Text>
        </Card>
      </section>

      <section id="services" className="home-section" aria-labelledby="services-title">
        <SectionHead id="services-title" eyebrow={SERVICES_SECTION.eyebrow} title={SERVICES_SECTION.title} text={SERVICES_SECTION.text} />
        <ul className="home-grid">
          {SERVICES.map((s) => (
            <Card key={s.title} as="li" p="5" shadow="none" className="home-card">
              <span className="home-card__icon">
                <Icon name={s.icon} />
              </span>
              <Text as="h3" size="md" weight="semibold">
                {s.title}
              </Text>
              <Text as="p" size="sm" color="secondary">
                {s.text}
              </Text>
            </Card>
          ))}
        </ul>
      </section>

      <AiPanel />

      <section id="products" className="home-section" aria-labelledby="products-title">
        <SectionHead id="products-title" eyebrow={PRODUCTS_SECTION.eyebrow} title={PRODUCTS_SECTION.title} text={PRODUCTS_SECTION.text} />
        <ul className="home-grid">
          {PRODUCTS.map((p) => (
            <Card key={p.name} as="li" p="5" shadow="none" className="home-card home-product">
              <Thumbnail id={p.thumb} />
              <Text as="h3" size="lg" weight="semibold">
                {p.name}
              </Text>
              <Text as="p" size="sm" color="secondary">
                {p.text}
              </Text>
              <ul className="home-checks">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <HomeLink to={p.cta.to} look="text">
                {p.cta.label} →
              </HomeLink>
            </Card>
          ))}
        </ul>
      </section>

      <section id="why" className="home-section" aria-labelledby="why-title">
        <SectionHead id="why-title" eyebrow={WHY.eyebrow} title={WHY.title} text={WHY.text} />
        <ul className="home-grid">
          {WHY.benefits.map((b) => (
            <li key={b.title} className="home-benefit">
              <span className="home-card__icon">
                <Icon name={b.icon} />
              </span>
              <div>
                <Text as="h3" size="md" weight="semibold">
                  {b.title}
                </Text>
                <Text as="p" size="sm" color="secondary">
                  {b.text}
                </Text>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="stack" className="home-section" aria-labelledby="stack-title">
        <SectionHead id="stack-title" eyebrow={STACK.eyebrow} title={STACK.title} text={STACK.text} />
        <div className="home-grid">
          {STACK.groups.map((g) => (
            <Card key={g.title} as="section" p="5" shadow="none" aria-label={g.title} className="home-stack">
              <Text as="h3" size="md" weight="semibold">
                {g.title}
              </Text>
              <ul className="home-badges">
                {g.items.map((t) => (
                  <li key={t}>
                    <Pill size="md" variant="subtle" intent="primary" label={t} />
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      <section id="process" className="home-section" aria-labelledby="process-title">
        <SectionHead id="process-title" eyebrow={PROCESS.eyebrow} title={PROCESS.title} />
        <ol className="home-steps">
          {PROCESS.steps.map((s, i) => (
            <li key={s.title}>
              <span className="home-steps__num" aria-hidden="true">
                {i + 1}
              </span>
              <Text as="h3" size="md" weight="semibold">
                {s.title}
              </Text>
              <Text as="p" size="sm" color="secondary">
                {s.text}
              </Text>
            </li>
          ))}
        </ol>
      </section>

      <FinalCta />
    </div>
  );
}
