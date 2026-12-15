import { Input, Text } from "@tantuui/react";
import { useMemo, useState, type CSSProperties } from "react";
import { useParams } from "react-router-dom";
import { Card, CodeBlock } from "../../components";
import { NotFoundPage } from "../NotFoundPage";
import { STORYBOOK_TOKENS_URL } from "../../projects";
import { colorSections, groupById, resolveToken, tokensOf, TOKENS, type SampleKind } from "./tokenData";
import { Icon } from "../../Icon";

function Sample({ name, kind }: { name: string; kind: SampleKind }) {
  const v = `var(${name})`;
  const byKind: Record<SampleKind, CSSProperties | null> = {
    color: { background: v },
    spacing: { width: v },
    size: { width: v },
    "font-size": { fontSize: v },
    "font-weight": { fontWeight: v },
    leading: null,
    "font-family": { fontFamily: v },
    radius: { borderRadius: v },
    shadow: { boxShadow: v },
    "border-width": { borderWidth: v },
    opacity: { opacity: v },
    duration: null,
    ease: null,
    z: null,
    screen: null,
    plain: null,
  };
  // Typography has mixed tokens: choose by name
  const k: SampleKind = kind === "font-size" ? (name.includes("weight") ? "font-weight" : name.includes("family") ? "font-family" : name.includes("leading") ? "leading" : "font-size") : kind === "duration" && name.includes("ease") ? "ease" : kind;
  const style = byKind[k];
  if (k === "color") return <span className="tsample tsample--color" style={style ?? undefined} />;
  if (k === "spacing") return <span className="tsample tsample--bar" style={style ?? undefined} />;
  if (k === "radius") return <span className="tsample tsample--radius" style={style ?? undefined} />;
  if (k === "shadow") return <span className="tsample tsample--shadow" style={style ?? undefined} />;
  if (k === "border-width") return <span className="tsample tsample--border" style={style ?? undefined} />;
  if (k === "opacity") return <span className="tsample tsample--color tsample--opacity" style={style ?? undefined} />;
  if (k === "duration" || k === "ease") return <span className="tsample tsample--motion" style={k === "duration" ? { animationDuration: v } : { animationTimingFunction: v }} aria-hidden="true" />;
  if (k === "font-size" || k === "font-weight" || k === "font-family") return <span className="tsample tsample--type" style={style ?? undefined}>Aa</span>;
  if (k === "leading") return <span className="tsample tsample--leading" style={{ lineHeight: v }}>Line one<br />Line two</span>;
  return <span className="tsample tsample--plain" />;
}

/** Color tokens grouped by family: palettes as 50→950 strips, statuses and roles as swatch cards */
function ColorGroups({ groupId, names, copied, onCopy }: { groupId: string; names: string[]; copied: string; onCopy: (n: string) => void }) {
  const sections = colorSections(groupId, names);
  const scale = groupId === "color-scales";
  if (!sections.length)
    return (
      <Text as="p" size="sm" color="tertiary">
        No tokens match the filter.
      </Text>
    );
  return (
    <div className={`cgroups${groupId === "status-colors" ? " cgroups--status" : ""}`}>
      {sections.map((s) => (
        <Card as="section" shadow="none" key={s.id} className={`cgroup${groupId === "semantic-colors" ? "" : " cgroup--palette"}`} aria-label={s.title}>
          <header className="cgroup__head">
            <Text as="h3" size="md" weight="semibold">
              {s.title}
            </Text>
            <span className="count">{s.tokens.length}</span>
          </header>
          <ul className={scale ? "cstrip" : "cswatches"}>
            {s.tokens.map((t) => {
              const value = resolveToken(t.name);
              const isCopied = copied === t.name;
              return (
                <li key={t.name}>
                  <button type="button" className={`cswatch${isCopied ? " is-copied" : ""}`} onClick={() => onCopy(t.name)} title={`Copy var(${t.name})`} aria-label={`Copy var(${t.name}), ${value}`}>
                    {s.text ? (
                      <span className={`cswatch__color cswatch__color--text${t.label === "inverse" ? " cswatch__color--inverse" : ""}`} style={{ color: `var(${t.name})` }}>
                        Aa
                      </span>
                    ) : (
                      <span className="cswatch__color" style={{ background: `var(${t.name})` }} />
                    )}
                    <span className="cswatch__meta">
                      <strong>{isCopied ? "Copied" : t.label}</strong>
                      {!scale && <code>{t.name}</code>}
                      <code className="cswatch__value">{value}</code>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {s.status && (
            <div className="cgroup__sample" style={{ background: `var(--tui-color-${s.status}-subtle)`, color: `var(--tui-color-${s.status}-text)`, borderColor: `var(--tui-color-${s.status}-default)` }}>
              Sample: subtle background, text color, default accent
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

/** A fresh page per group, so the filter and copy state never carry over */
export function TokenGroupPage() {
  const id = useParams().group;
  return <TokenGroupView key={id} id={id} />;
}

function TokenGroupView({ id }: { id: string | undefined }) {
  const group = groupById(id);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const names = useMemo(() => (group ? tokensOf(group).filter((n) => !query || n.includes(query.toLowerCase().trim())) : []), [group, query]);
  if (!group) return <NotFoundPage />;
  const copy = (n: string) => {
    void navigator.clipboard?.writeText(`var(${n})`);
    setCopied(n);
    setTimeout(() => setCopied(""), 1500);
  };

  return (
    <article className="doc">
      <header className="doc__head">
        <Text as="h1" size="3xl" weight="bold">
          {group.title}
        </Text>
        <Text as="p" size="md" color="secondary">
          {group.intro}
        </Text>
        <Text as="p" size="sm">
          <a href={STORYBOOK_TOKENS_URL} target="_blank" rel="noreferrer">
            See {group.title} in Storybook ↗
          </a>
        </Text>
      </header>
      <Card as="section" className="panel doc__section">
        <Text as="h2" size="lg" weight="semibold">
          When to use which
        </Text>
        <ul className="guidance">
          {group.guidance.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        {group.utility && (
          <Text as="p" size="sm" color="secondary">
            Utility classes: <code>{group.utility}</code>
          </Text>
        )}
        <CodeBlock>{group.example}</CodeBlock>
      </Card>
      <section className="doc__section">
        <div className="token-bar">
          <Text as="h2" size="lg" weight="semibold">
            {names.length} tokens
          </Text>
          <div className="fit fit--lg">
            <Input leadingIcon={<Icon name="search" className="icon--sm" />} size="sm" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter tokens" aria-label="Filter tokens" clearable onClear={() => setQuery("")} />
          </div>
          <Text as="span" size="sm" color={copied ? "success" : "tertiary"} role="status">
            {copied ? `Copied var(${copied})` : group.sample === "color" ? "Click a swatch to copy var(…)" : "Click a row to copy var(…)"}
          </Text>
        </div>
        {group.sample === "color" ? (
          <ColorGroups groupId={group.id} names={names} copied={copied} onCopy={copy} />
        ) : (
        <Card p="0" shadow="none" className="table-wrap">
          <table className="tokens">
            <thead>
              <tr>
                <th scope="col">Sample</th>
                <th scope="col">Token</th>
                <th scope="col">Value</th>
                <th scope="col">Resolves to</th>
              </tr>
            </thead>
            <tbody>
              {names.map((n) => {
                const raw = TOKENS.get(n) ?? "";
                const final = resolveToken(n);
                return (
                  <tr key={n} onClick={() => copy(n)} tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), copy(n))} aria-label={`Copy var(${n})`}>
                    <td>
                      <Sample name={n} kind={group.sample} />
                    </td>
                    <td>
                      <code>{n}</code>
                    </td>
                    <td>
                      <code className="tokens__value">{raw}</code>
                    </td>
                    <td>
                      <code className="tokens__value">{final !== raw ? final : ""}</code>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
        )}
      </section>
    </article>
  );
}
