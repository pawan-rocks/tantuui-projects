// Shared pieces built from TantuUI components.
import { Button, Pill, Text } from "@tantuui/react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Thumbnail } from "./Thumbnails";
import type { Project } from "./projects";

export function PageTitle({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <header className="page-title">
      <div>
        <Text as="h1" size="3xl" weight="bold">
          {title}
        </Text>
        {text && (
          <Text as="p" size="md" color="secondary">
            {text}
          </Text>
        )}
      </div>
      {children}
    </header>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  const navigate = useNavigate();
  return (
    <article className="project-card">
      <Link to={`/projects/${project.id}`} className="project-card__media" tabIndex={-1} aria-hidden="true">
        <Thumbnail id={project.id} />
      </Link>
      <div className="project-card__body">
        <div className="project-card__meta">
          <Pill size="xs" variant="subtle" intent={project.plan === "Free" ? "success" : "warning"} label={project.plan} />
          <Pill size="xs" variant="outlined" intent="default" label={`v${project.version}`} />
          <Pill size="xs" variant="subtle" intent="info" label={project.status} />
        </div>
        <Text as="h3" size="lg" weight="semibold">
          <Link to={`/projects/${project.id}`} className="project-card__link">
            {project.name}
          </Link>
        </Text>
        <Text as="p" size="sm" color="secondary">
          {project.tagline}
        </Text>
        <ul className="tags" aria-label="Tags">
          {project.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <section className="release" aria-label={`Latest release of ${project.name}`}>
          <header className="release__head">
            <Text as="span" size="xs" weight="semibold">
              What&apos;s new in v{project.version}
            </Text>
            <Text as="span" size="xs" color="tertiary">
              {project.release.date}
            </Text>
          </header>
          <ul className="release__notes">
            {project.release.notes.map((n) => (
              <li key={n.text}>
                <span>
                  {n.pro && <Pill size="xs" variant="subtle" intent="warning" label="Pro" />} {n.text}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="project-card__foot">
        <Button size="sm" intent="primary" onClick={() => navigate(`/projects/${project.id}`)} aria-label={`Open the ${project.name} demo`}>
          Open demo
        </Button>
        <code className="install">{project.install}</code>
      </div>
    </article>
  );
}

export function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="code">
      <code>{children}</code>
    </pre>
  );
}
