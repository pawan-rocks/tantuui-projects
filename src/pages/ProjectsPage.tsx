import { Chip, Input } from "@tantuui/react";
import { useMemo, useState } from "react";
import { PageTitle, ProjectCard } from "../components";
import { PROJECTS } from "../projects";

const FILTERS = ["All", "Free", "Free + Pro"] as const;

export function ProjectsPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((p) => (filter === "All" || p.plan === filter) && (!q || [p.name, p.tagline, ...p.tags].some((t) => t.toLowerCase().includes(q))));
  }, [query, filter]);

  return (
    <>
      <PageTitle title="Projects" text="Libraries in the TantuUI family. Each has a live demo." />
      <div className="toolbar">
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects" aria-label="Search projects" clearable onClear={() => setQuery("")} size="md" />
        <div className="chips" role="group" aria-label="Filter by plan">
          {FILTERS.map((f) => (
            <Chip key={f} label={f} size="sm" variant="outlined" intent="primary" isSelected={filter === f} onClick={() => setFilter(f)} />
          ))}
        </div>
      </div>
      {list.length ? (
        <div className="grid">
          {list.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <p className="empty">No project matches “{query}”.</p>
      )}
    </>
  );
}
