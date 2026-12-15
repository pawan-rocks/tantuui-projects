import { Button, Input, Text } from "@tantuui/react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Card, CodeBlock, ToggleGroup } from "../../components";
import { NotFoundPage } from "../NotFoundPage";
import { componentBySlug, COMPONENT_DOCS, type Example } from "./componentDocs";
import { PLAYABLE, PROP_DATA, PropsPlayground, sortOptions } from "./PropsPlayground";
import { Icon } from "../../Icon";

function ExampleBlock({ example }: { example: Example }) {
  const [showCode, setShowCode] = useState(false);
  return (
    <Card as="section" p="0" shadow="none" className="example">
      <header className="example__head">
        <Text as="h3" size="md" weight="semibold">
          {example.title}
        </Text>
        <Button size="xs" variant="plain" intent="primary" onClick={() => setShowCode((s) => !s)} aria-expanded={showCode}>
          {showCode ? "Hide code" : "Show code"}
        </Button>
      </header>
      <div className="example__preview">{example.render()}</div>
      {showCode && <CodeBlock>{example.code}</CodeBlock>}
    </Card>
  );
}

const KIND_LABEL: Record<string, string> = { boolean: "boolean", enum: "choice", string: "text", number: "number", function: "callback", node: "content", other: "object" };

/** Every prop of one component, from the library's type definitions */
export function PropsTable({ name }: { name: string }) {
  const info = PROP_DATA.components[name];
  const [q, setQ] = useState("");
  const rows = useMemo(() => (info?.props ?? []).filter((p) => !q || `${p.name} ${p.description} ${p.type}`.toLowerCase().includes(q.toLowerCase())), [info, q]);
  if (!info) return null;
  return (
    <section className="doc__section">
      <div className="token-bar">
        <Text as="h2" size="xl" weight="semibold">
          {name} props <span className="count">{info.props.length}</span>
        </Text>
        {info.props.length > 10 && (
          <div className="fit fit--lg">
            <Input leadingIcon={<Icon name="search" className="icon--sm" />} size="sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter props" aria-label={`Filter ${name} props`} clearable onClear={() => setQ("")} />
          </div>
        )}
      </div>
      <Card p="0" shadow="none" className="table-wrap">
        <table className="props">
          <thead>
            <tr>
              <th scope="col">Prop</th>
              <th scope="col">Type</th>
              <th scope="col">Description</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.name}>
                <td>
                  <code>{p.name}</code>
                  {p.required && <span className="control__req" title="Required"> *</span>}
                  <div className="props__kind">{KIND_LABEL[p.kind]}</div>
                </td>
                <td>
                  {p.options && p.options.length <= 18 ? (
                    <span className="props__options">
                      {sortOptions(p.options).map((o) => (
                        <code key={o}>&quot;{o}&quot;</code>
                      ))}
                    </span>
                  ) : (
                    <code className="props__type">{p.type}</code>
                  )}
                </td>
                <td>
                  {p.description}
                  {p.default && (
                    <div className="props__default">
                      Default: <code>{p.default}</code>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {info.html && (
        <Text as="p" size="sm" color="tertiary">
          Also accepts the standard attributes of <code>{`<${info.html.replace(/^HTML|Element$/g, "").toLowerCase() || "element"}>`}</code> ({info.html}): id, aria-*, data-*, event handlers.
        </Text>
      )}
    </section>
  );
}

/** A fresh page per component, so nothing carries over from the previous one */
export function ComponentPage() {
  const slug = useParams().name;
  return <ComponentDocPage key={slug} slug={slug} />;
}

function ComponentDocPage({ slug }: { slug: string | undefined }) {
  const doc = componentBySlug(slug);
  const [playing, setPlaying] = useState<string | null>(null);
  if (!doc) return <NotFoundPage />;
  const names = doc.components ?? [doc.name];
  const playable = names.filter((n) => PLAYABLE.includes(n));
  const current = playing && playable.includes(playing) ? playing : playable[0];
  const related = COMPONENT_DOCS.filter((c) => c.category === doc.category && c.slug !== doc.slug);

  return (
    <article className="doc">
      <header className="doc__head">
        <Text as="h1" size="3xl" weight="bold">
          {doc.name}
        </Text>
        <Text as="p" size="md" color="secondary">
          {doc.description}
        </Text>
        {names.length > 0 && <CodeBlock>{`import { ${names.join(", ")} } from "@tantuui/react";`}</CodeBlock>}
        <nav className="toc" aria-label="On this page">
          <a href={`/products/react/components/${doc.slug}`} onClick={(e) => (e.preventDefault(), document.getElementById("examples")?.scrollIntoView())}>
            Examples ({doc.examples.length})
          </a>
          {current && (
            <a href={`/products/react/components/${doc.slug}`} onClick={(e) => (e.preventDefault(), document.getElementById("try")?.scrollIntoView())}>
              Try every prop
            </a>
          )}
          {names.length > 0 && (
            <a href={`/products/react/components/${doc.slug}`} onClick={(e) => (e.preventDefault(), document.getElementById("props")?.scrollIntoView())}>
              Props
            </a>
          )}
        </nav>
      </header>

      <div id="examples" className="doc__section">
        {doc.examples.map((e) => (
          <ExampleBlock key={e.title} example={e} />
        ))}
      </div>

      {current && (
        <section id="try" className="doc__section">
          <div className="token-bar">
            <Text as="h2" size="xl" weight="semibold">
              Try every prop
            </Text>
            {playable.length > 1 && (
              <ToggleGroup label="Component" value={current} options={playable.map((n) => ({ value: n, label: n }))} onChange={(n) => setPlaying(n)} />
            )}
          </div>
          <PropsPlayground key={current} name={current} compact />
        </section>
      )}

      <div id="props" className="doc__section">
        {names.map((n) => (
          <PropsTable key={n} name={n} />
        ))}
      </div>

      {related.length > 0 && (
        <section className="doc__section">
          <Text as="h2" size="xl" weight="semibold">
            More in {doc.category}
          </Text>
          <ul className="component-index__list">
            {related.map((c) => (
              <li key={c.slug}>
                <Card as={Link} p="4" rounded="lg" shadow="none" to={`/products/react/components/${c.slug}`} className="component-card">
                  <strong>{c.name}</strong>
                  <span className="component-card__desc">{c.description}</span>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

/** All components grouped by category (React overview) */
export function ComponentIndex() {
  const groups = [...new Set(COMPONENT_DOCS.map((c) => c.category))];
  return (
    <div className="component-index">
      {groups.map((g) => (
        <section key={g} className="component-index__group">
          <Text as="h3" size="sm" weight="semibold" color="tertiary" className="component-index__cat">
            {g}
          </Text>
          <ul>
            {COMPONENT_DOCS.filter((c) => c.category === g).map((c) => (
              <li key={c.slug}>
                <Card as={Link} p="4" rounded="lg" shadow="none" to={`/products/react/components/${c.slug}`} className="component-card">
                  <span className="component-card__top">
                    <strong>{c.name}</strong>
                    <span className="count">{c.examples.length === 1 ? "1 example" : `${c.examples.length} examples`}</span>
                  </span>
                  <span className="component-card__desc">{c.description}</span>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
