// Shared pieces built from TantuUI components.
import { Box, Button, Pill, Text, type BoxProps } from "@tantuui/react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Thumbnail } from "./Thumbnails";
import type { Project } from "./projects";

type CardProps = BoxProps & {
  /** Route for cards rendered as a router Link (`as={Link}`) */
  to?: string;
  [attr: string]: unknown;
};

/**
 * Every card and panel on the site: a TantuUI Box with surface background, radius, padding and
 * shadow from tokens. Box has no border prop, so `.card` in styles.css adds the 1px border.
 */
export function Card({ p = "5", rounded = "xl", shadow = "xs", bg = "surface-default", className, ...rest }: CardProps) {
  return <Box p={p} rounded={rounded} shadow={shadow} bg={bg} className={className ? `card ${className}` : "card"} {...rest} />;
}

/** "TantuUI" in the two brand colors: Tantu in navy, UI in the accent gradient */
export function BrandName({ className }: { className?: string }) {
  return (
    <span className={`brand-name${className ? ` ${className}` : ""}`}>
      Tantu<span className="brand-name__accent">UI</span>
    </span>
  );
}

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
    <Card as="article" p="0" rounded="2xl" className="project-card">
      <Link to={`/products/${project.id}`} className="project-card__media" tabIndex={-1} aria-hidden="true">
        <Thumbnail id={project.id} />
      </Link>
      <div className="project-card__body">
        <div className="project-card__meta">
          <Pill size="xs" variant="subtle" intent={project.plan === "Free" ? "success" : "warning"} label={project.plan} />
          <Pill size="xs" variant="outlined" intent="default" label={`v${project.version}`} />
          <Pill size="xs" variant="subtle" intent="info" label={project.status} />
        </div>
        <Text as="h3" size="lg" weight="semibold">
          <Link to={`/products/${project.id}`} className="project-card__link">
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
        <Button size="sm" intent="primary" onClick={() => navigate(`/products/${project.id}`)} aria-label={`Open the ${project.name} demo`}>
          Open demo
        </Button>
        <code className="install">{project.install}</code>
      </div>
    </Card>
  );
}

/** A row of buttons where one is selected. Used for filters and tabs instead of chips. */
export function ToggleGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  intent = "primary",
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  intent?: "primary" | "success" | "warning";
}) {
  return (
    <div className="button-group" role="group" aria-label={label}>
      {options.map((o) => (
        <Button key={o.value} size="sm" intent={intent} variant={o.value === value ? "solid" : "outline"} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </Button>
      ))}
    </div>
  );
}

export function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="code">
      <code>{children}</code>
    </pre>
  );
}
