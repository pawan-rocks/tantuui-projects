// Every @tantuui/react component, every prop: controls generated from the library's types.
import { Input, Text } from "@tantuui/react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Card, PageTitle } from "../../components";
import { COMPONENT_DOCS } from "./componentDocs";
import { editableProps, PLAYABLE, PROP_DATA, PropsPlayground } from "./PropsPlayground";

/** Category of a component, from the docs (sub-components go with their parent page) */
const CATEGORY: Record<string, { category: string; slug: string }> = Object.fromEntries(COMPONENT_DOCS.flatMap((d) => (d.components ?? [d.name]).map((n) => [n, { category: d.category, slug: d.slug }])));

export function PlaygroundPage() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const name = PLAYABLE.includes(params.get("c") ?? "") ? (params.get("c") as string) : "Button";
  const groups = useMemo(() => {
    const out = new Map<string, string[]>();
    for (const n of PLAYABLE) {
      if (q && !n.toLowerCase().includes(q.toLowerCase())) continue;
      const cat = CATEGORY[n]?.category ?? "Other";
      out.set(cat, [...(out.get(cat) ?? []), n]);
    }
    return [...out];
  }, [q]);
  const total = PLAYABLE.reduce((n, c) => n + editableProps(c).length, 0);
  const doc = CATEGORY[name];

  return (
    <>
      <PageTitle title="React playground" text={`All ${PLAYABLE.length} components of @tantuui/react ${PROP_DATA.version}, with ${total} editable props generated from the library's types. Pick one, change its props, copy the code.`} />
      <div className="rplay">
        <Card as="nav" className="panel rplay__list" aria-label="Components">
          <Input size="sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a component" aria-label="Find a component" clearable onClear={() => setQ("")} />
          {groups.map(([cat, names]) => (
            <section key={cat}>
              <Text as="h2" size="xs" weight="semibold" color="tertiary" className="rplay__cat">
                {cat}
              </Text>
              <ul>
                {names.map((n) => (
                  <li key={n}>
                    <button type="button" className={`rplay__item${n === name ? " is-active" : ""}`} aria-current={n === name ? "true" : undefined} onClick={() => setParams({ c: n }, { replace: true })}>
                      {n}
                      <span className="count">{editableProps(n).length}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Card>
        <div className="rplay__main">
          <div className="rplay__head">
            <Text as="h2" size="xl" weight="semibold">
              {name}
            </Text>
            {doc && (
              <Link to={`/products/react/components/${doc.slug}`} className="rplay__docs">
                Examples and all props →
              </Link>
            )}
          </div>
          <PropsPlayground key={name} name={name} />
        </div>
      </div>
    </>
  );
}
