import { Chip, Input, Text } from "@tantuui/react";
import { useMemo, useState } from "react";
// The token stylesheet itself, so the explorer always lists exactly the tokens the package has
import tokensCss from "@tantuui/tokens/css?raw";
import { CodeBlock } from "../../components";

const ALL = [...new Set([...tokensCss.matchAll(/(--tui-[a-z0-9_-]+)\s*:/g)].map((m) => m[1]))];
const GROUPS = {
  Colors: (n: string) => n.startsWith("--tui-color-") && !n.endsWith("-rgb"),
  Spacing: (n: string) => n.startsWith("--tui-spacing-"),
  Radius: (n: string) => n.startsWith("--tui-radius-"),
  Shadow: (n: string) => n.startsWith("--tui-shadow-"),
  Type: (n: string) => n.startsWith("--tui-font-size-") || n.startsWith("--tui-font-weight-"),
} as const;
type Group = keyof typeof GROUPS;

/** Semantic colors first (no number at the end), then the scales */
const isScale = (n: string) => /-\d+$/.test(n);
const sortKey = (n: string) => {
  const m = /^(.*)-(\d+)$/.exec(n);
  return m ? `1${m[1]}-${m[2].padStart(4, "0")}` : `0${n}`;
};
const spacingValue = (n: string) => Number(n.replace("--tui-spacing-", "").replace("_", ".")) || 0;

function Swatch({ name, group, onCopy }: { name: string; group: Group; onCopy: (n: string) => void }) {
  const v = `var(${name})`;
  const sample =
    group === "Colors" ? <span className="swatch__color" style={{ background: v }} />
    : group === "Spacing" ? <span className="swatch__bar" style={{ width: v }} />
    : group === "Radius" ? <span className="swatch__radius" style={{ borderRadius: v }} />
    : group === "Shadow" ? <span className="swatch__shadow" style={{ boxShadow: v }} />
    : name.includes("weight") ? <span className="swatch__type" style={{ fontWeight: v }}>Aa</span>
    : <span className="swatch__type" style={{ fontSize: v }}>Aa</span>;
  return (
    <li>
      <button type="button" className="swatch" onClick={() => onCopy(name)} title={`Copy var(${name})`}>
        {sample}
        <code>{name.replace("--tui-", "")}</code>
      </button>
    </li>
  );
}

export function TokensDemo() {
  const [group, setGroup] = useState<Group>("Colors");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const names = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = ALL.filter(GROUPS[group]).filter((n) => !q || n.includes(q));
    if (group === "Spacing") return list.sort((a, b) => spacingValue(a) - spacingValue(b));
    return list.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  }, [group, query]);
  const semantic = names.filter((n) => !isScale(n));
  const scales = names.filter(isScale);
  const copy = (n: string) => {
    void navigator.clipboard?.writeText(`var(${n})`);
    setCopied(n);
    setTimeout(() => setCopied(""), 1500);
  };

  return (
    <div className="demo-stack">
      <div className="panel demo-controls">
        <div className="chips" role="group" aria-label="Token group">
          {(Object.keys(GROUPS) as Group[]).map((g) => (
            <Chip key={g} label={`${g} (${ALL.filter(GROUPS[g]).length})`} size="sm" variant="outlined" intent="primary" isSelected={g === group} onClick={() => setGroup(g)} />
          ))}
        </div>
        <Input size="sm" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter, e.g. primary" aria-label="Filter tokens" clearable onClear={() => setQuery("")} />
        <Text as="span" size="sm" color={copied ? "success" : "tertiary"} role="status">
          {copied ? `Copied var(${copied})` : "Click a token to copy it"}
        </Text>
      </div>
      {semantic.length > 0 && (
        <section className="panel">
          <Text as="h3" size="md" weight="semibold">
            {group === "Colors" ? "Semantic" : group}
          </Text>
          <ul className={`swatches swatches--${group.toLowerCase()}`}>
            {semantic.map((n) => (
              <Swatch key={n} name={n} group={group} onCopy={copy} />
            ))}
          </ul>
        </section>
      )}
      {scales.length > 0 && (
        <section className="panel">
          <Text as="h3" size="md" weight="semibold">
            {group === "Colors" ? "Scales (50 to 950)" : "Scale"}
          </Text>
          <ul className={`swatches swatches--${group.toLowerCase()}`}>
            {scales.map((n) => (
              <Swatch key={n} name={n} group={group} onCopy={copy} />
            ))}
          </ul>
        </section>
      )}
      {!names.length && <p className="empty">No token matches “{query}”.</p>}
      <CodeBlock>{`/* Use tokens in your CSS */
.card {
  padding: var(--tui-spacing-4);
  border-radius: var(--tui-radius-lg);
  background: var(--tui-color-surface-default);
  color: var(--tui-color-text-primary);
  box-shadow: var(--tui-shadow-sm);
}`}</CodeBlock>
    </div>
  );
}
