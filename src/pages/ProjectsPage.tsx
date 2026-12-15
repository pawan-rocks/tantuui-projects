import { Input } from "@tantuui/react";
import { useMemo, useState } from "react";
import { PageTitle, ProjectCard, ToggleGroup } from "../components";
import { PROJECTS } from "../projects";
import { Icon } from "../Icon";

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
      <PageTitle title="Products" text="The TantuUI family: design tokens, an accessible React component library and a full calendar for any framework. All three share one set of tokens, and each has a live demo, install steps and documentation. Start with the tokens for one consistent look, add the React components for forms, tables and dialogs, and use the calendar for scheduling." />
      <section className="products-panel" aria-label="All products">
        <div className="toolbar">
          <Input leadingIcon={<Icon name="search" className="icon--sm" />} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" aria-label="Search products" clearable onClear={() => setQuery("")} size="md" />
          <ToggleGroup label="Filter by plan" value={filter} options={FILTERS.map((f) => ({ value: f, label: f }))} onChange={setFilter} />
        </div>
        {list.length ? (
          <div className="grid">
            {list.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        ) : (
          <p className="empty">No product matches “{query}”.</p>
        )}
      </section>
    </>
  );
}
