import { Pill, Text } from "@tantuui/react";
import { Link, useParams } from "react-router-dom";
import { ComponentIndex } from "./react/ComponentPage";
import { TOKEN_GROUPS, tokensOf } from "./tokens/tokenData";
import { Card, CodeBlock } from "../components";
import { projectById } from "../projects";
import { Thumbnail } from "../Thumbnails";
import { CalendarFeatures } from "./calendar/CalendarFeatures";
import { CalendarDemo } from "./demos/CalendarDemo";
import { FileGalleryDemo } from "./demos/FileGalleryDemo";
import { MapDemo } from "./demos/MapDemo";
import { ReactDemo } from "./demos/ReactDemo";
import { TokensDemo } from "./demos/TokensDemo";
import { NotFoundPage } from "./NotFoundPage";

const DEMOS = { react: ReactDemo, tokens: TokensDemo, calendar: CalendarDemo, "file-gallery": FileGalleryDemo, map: MapDemo };

/** Where to go next, per project */
const NEXT = {
  react: [
    { to: "/products/react/playground", title: "Playground", text: "Change props and copy the JSX" },
    { to: "/products/react/components/button", title: "Components", text: "Every component with examples and props" },
  ],
  tokens: [
    { to: "/products/tokens/setup", title: "How to set up", text: "Vite, Next.js, Tailwind or plain HTML" },
    { to: "/products/tokens/utilities", title: "Utility classes", text: "tui-* classes, hover:, md:, @apply" },
    { to: "/products/tokens/semantic-colors", title: "Token reference", text: `${TOKEN_GROUPS.reduce((n, g) => n + tokensOf(g).length, 0)} tokens in ${TOKEN_GROUPS.length} groups` },
  ],
  calendar: [
        { to: "/products/calendar/free", title: "Free demo", text: "All free views, create and edit, themes, React cards" },
    { to: "/products/calendar/free-scheduler", title: "Free scheduler", text: "Recurrence rules, time zones, drag from a list, .ics import and export" },
    { to: "/products/calendar/pro", title: "Pro demo", text: "Timelines, resource columns, your own dialog" },
    { to: "/products/calendar/pro-scheduler", title: "Pro scheduler", text: "Year timeline, 2,000 rooms, undo and redo, copies, print" },
    { to: "/products/calendar/free-playground", title: "Free playground", text: "Every free option, with the code" },
    { to: "/products/calendar/pro-playground", title: "Pro playground", text: "Every option including timelines and resources" },
  ],
  "file-gallery": [
    { to: "/products/file-gallery/setup", title: "How to set up", text: "React, Vue, Angular and plain JavaScript" },
    { to: "/products/file-gallery/playground", title: "Playground", text: "Change the options and copy the code" },
  ],
  map: [
    { to: "/products/map/setup", title: "How to set up", text: "React, Vue, Angular and plain JavaScript" },
    { to: "/products/map/studio", title: "Map Studio", text: "Install the package, then try markers, drawing and map styles live" },
  ],
} as const;

export function ProjectPage() {
  const project = projectById(useParams().id);
  if (!project) return <NotFoundPage />;
  const Demo = DEMOS[project.id];

  return (
    <>
      <header className="project-hero">
        <div className="project-hero__text">
          <div className="project-card__meta">
            <Pill size="sm" variant="subtle" intent={project.plan === "Free" ? "success" : "warning"} label={project.plan} />
            <Pill size="sm" variant="outlined" intent="default" label={`v${project.version}`} />
            <Pill size="sm" variant="subtle" intent="info" label={project.status} />
          </div>
          <Text as="h1" size="4xl" weight="bold">
            {project.name}
          </Text>
          <Text as="p" size="lg" color="secondary">
            {project.description}
          </Text>
          {project.overview.map((para) => (
            <Text key={para} as="p" size="md" color="secondary">
              {para}
            </Text>
          ))}
          <ul className="highlights">
            {project.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          <CodeBlock>{project.install}</CodeBlock>
          {project.id === "calendar" && (
            <div>
              <Link to="/products/calendar/frameworks" className="header__cta">
                Framework guide: React, Vue, Angular and more →
              </Link>
            </div>
          )}
          <div className="links">
            {project.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                {l.label} ↗
              </a>
            ))}
          </div>
        </div>
        <div className="project-hero__media">
          <Thumbnail id={project.id} />
        </div>
      </header>
      {NEXT[project.id].length > 0 && (
      <nav className="next-cards" aria-label={`${project.name} pages`}>
        {NEXT[project.id].map((n) => (
          <Card as={Link} key={n.to} to={n.to} className="panel next-card">
            <strong>{n.title} →</strong>
            <span>{n.text}</span>
          </Card>
        ))}
      </nav>
      )}
      {project.id === "calendar" && <CalendarFeatures />}
      {project.id === "react" && (
        <section className="section" aria-labelledby="all-title">
          <Text as="h2" size="2xl" weight="semibold" id="all-title" className="section__title">
            All components
          </Text>
          <ComponentIndex />
        </section>
      )}
      <section className="section" aria-labelledby="demo-title">
        <Text as="h2" size="2xl" weight="semibold" id="demo-title" className="section__title">
          Live demo
        </Text>
        <Demo />
      </section>
    </>
  );
}
