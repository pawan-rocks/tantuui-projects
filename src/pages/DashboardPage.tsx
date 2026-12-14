import { Button, Text } from "@tantuui/react";
import { useNavigate } from "react-router-dom";
import { PageTitle, ProjectCard } from "../components";
import { PROJECTS } from "../projects";

const STATS = [
  { label: "Projects", value: String(PROJECTS.length), note: "React, tokens, calendar" },
  { label: "Components", value: "30+", note: "in @tantuui/react" },
  { label: "Calendar views", value: "16", note: "11 free, 5 Pro" },
  { label: "Runtime dependencies", value: "0", note: "in @tantuui/calendar" },
];

export function DashboardPage() {
  const navigate = useNavigate();
  return (
    <>
      <section className="hero">
        <Text as="p" size="sm" weight="semibold" color="primary" className="hero__kicker">
          <span style={{ fontSize: 26, fontWeight: 700, background: "linear-gradient(135deg,#b927f1,#4f46e5)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>TantuUI</span>
        </Text>
        <Text as="h1" size="5xl" weight="bold" className="hero__title">
          Components, tokens and a calendar that fit together
        </Text>
        <Text as="p" size="lg" color="secondary" className="hero__text">
          One design system for your React apps: accessible components, design tokens as CSS variables, and a full calendar with free and Pro features.
        </Text>
        <div className="hero__cta">
          <Button intent="primary" size="lg" onClick={() => navigate("/projects")}>
            Explore projects
          </Button>
          <Button variant="outline" size="lg" onClick={() => navigate("/contact")}>
            Contact us
          </Button>
        </div>
      </section>

      <section aria-labelledby="stats-title">
        <h2 id="stats-title" className="sr-only">
          At a glance
        </h2>
        <ul className="stats">
          {STATS.map((s) => (
            <li key={s.label} className="stat">
              <Text as="span" size="sm" color="secondary">
                {s.label}
              </Text>
              <Text as="strong" size="3xl" weight="bold">
                {s.value}
              </Text>
              <Text as="span" size="xs" color="tertiary">
                {s.note}
              </Text>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="projects-title">
        <PageTitle title="Projects" text="Open a project to see its live demo.">
          <Button variant="plain" intent="primary" onClick={() => navigate("/projects")}>
            View all
          </Button>
        </PageTitle>
        <h2 id="projects-title" className="sr-only">
          Projects
        </h2>
        <div className="grid">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>
    </>
  );
}
