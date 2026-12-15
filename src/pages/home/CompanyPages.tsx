import { Text } from "@tantuui/react";
import { Link } from "react-router-dom";
import { Card } from "../../components";
import { Icon } from "../../Icon";
import { STORYBOOK_URL } from "../../projects";
import { Thumbnail } from "../../Thumbnails";
import { AiPanel, FinalCta, PageHero } from "./Blocks";
import { ABOUT, AI, PRODUCTS, SERVICES, SERVICES_SECTION } from "./content";
import { HomeLink } from "./HomeLink";

const RELEASE_NOTES = [
  { title: "React library", text: "Changes to @tantuui/react: new components, props and fixes.", href: `${STORYBOOK_URL}?path=/docs/documentation-react-lib-change-log--docs` },
  { title: "Design tokens", text: "Changes to @tantuui/tokens: new tokens, utilities and plugins.", href: `${STORYBOOK_URL}?path=/docs/documentation-token-change-log--docs` },
];

/** /about: who we are, the mission, what we do */
export function AboutPage() {
  return (
    <div className="home home--page">
      <PageHero eyebrow={ABOUT.eyebrow} title={ABOUT.title} lead={ABOUT.paragraphs[0]} primary={{ label: "Start a Project", to: "/contact" }} secondary={{ label: "See our services", to: "/services" }} />
      <section className="home-about home-section" aria-label="Our approach">
        <div className="home-prose">
          {ABOUT.paragraphs.slice(1).map((p) => (
            <Text key={p} as="p" size="md" color="secondary">
              {p}
            </Text>
          ))}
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
      <section className="home-section" aria-labelledby="about-services">
        <Text as="h2" id="about-services" size="2xl" weight="bold" className="home-title">
          {SERVICES_SECTION.title}
        </Text>
        <ul className="home-grid">
          {SERVICES.map((s) => (
            <li key={s.title} className="home-benefit">
              <span className="home-card__icon">
                <Icon name={s.icon} />
              </span>
              <Link to="/services" className="home-benefit__link">
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <FinalCta />
    </div>
  );
}

/** /services */
export function ServicesPage() {
  return (
    <div className="home home--page">
      <PageHero eyebrow={SERVICES_SECTION.eyebrow} title={SERVICES_SECTION.title} lead={SERVICES_SECTION.text} primary={{ label: "Start a Project", to: "/contact" }} secondary={{ label: "AI Design to Code", to: "/ai-design-to-code" }} />
      <ul className="home-grid">
        {SERVICES.map((s) => (
          <Card key={s.title} as="li" p="5" shadow="none" className="home-card">
            <span className="home-card__icon">
              <Icon name={s.icon} />
            </span>
            <Text as="h2" size="md" weight="semibold">
              {s.title}
            </Text>
            <Text as="p" size="sm" color="secondary">
              {s.text}
            </Text>
          </Card>
        ))}
      </ul>
      <FinalCta />
    </div>
  );
}

/** /ai-design-to-code: the flagship panel, then where to go next */
export function AiDesignToCodePage() {
  const studio = PRODUCTS.find((p) => p.thumb === "ai")!;
  return (
    <div className="home home--page">
      <AiPanel page cta={false} />
      <Card as={Link} to="/ai-studio" p="5" shadow="none" className="home-card home-next">
        <Thumbnail id="ai" />
        <div className="home-next__body">
          <Text as="h2" size="lg" weight="semibold">
            {studio.name}
          </Text>
          <Text as="p" size="sm" color="secondary">
            {studio.text}
          </Text>
          <Text as="span" size="sm" weight="semibold" color="link">
            Explore AI Studio →
          </Text>
        </div>
      </Card>
      <FinalCta />
    </div>
  );
}

/** /ai-studio */
export function AiStudioPage() {
  const studio = PRODUCTS.find((p) => p.thumb === "ai")!;
  return (
    <div className="home home--page">
      <PageHero eyebrow="Products" title={studio.name} lead={studio.text} primary={{ label: "See how AI Design to Code works", to: "/ai-design-to-code" }} secondary={{ label: "Contact us", to: "/contact" }} media={<Thumbnail id="ai" />} />
      <section className="home-section" aria-labelledby="studio-features">
        <Text as="h2" id="studio-features" size="2xl" weight="bold" className="home-title">
          What it does
        </Text>
        <ul className="home-grid home-grid--five">
          {studio.features.map((f, i) => (
            <Card key={f} as="li" p="5" shadow="none" className="home-card">
              <span className="home-steps__num" aria-hidden="true">
                {i + 1}
              </span>
              <Text as="h3" size="md" weight="semibold">
                {f}
              </Text>
            </Card>
          ))}
        </ul>
        <Text as="p" size="md" color="secondary">
          {AI.highlight}
        </Text>
      </section>
      <FinalCta />
    </div>
  );
}

/** /blog: there are no posts yet, so it points to the release notes */
export function BlogPage() {
  return (
    <div className="home home--page">
      <PageHero eyebrow="Blog" title="Articles are coming soon" lead="Until then, the release notes show what changed in each package." />
      <ul className="home-grid home-grid--two">
        {RELEASE_NOTES.map((n) => (
          <Card key={n.title} as="li" p="5" shadow="none" className="home-card">
            <Text as="h2" size="md" weight="semibold">
              {n.title}
            </Text>
            <Text as="p" size="sm" color="secondary">
              {n.text}
            </Text>
            <HomeLink to={n.href} look="text">
              Read the changelog ↗
            </HomeLink>
          </Card>
        ))}
      </ul>
      <FinalCta />
    </div>
  );
}
