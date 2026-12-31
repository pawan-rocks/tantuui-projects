// Map Studio: install the package, pick a recipe or change any option, watch the map, copy the code.
// Every option of the library is a control with a plain-language help line, grouped like the library:
// Map, Marker, Shape, Points, Heat, Overlays, Controls, Drawing, Tracking and India.
// All controls are @tantuui/react components, styled by @tantuui/tokens.
import { Button, Dropdown, Input, Label, ListGroup, Pill, Slider, Switch, Tabs, Text } from "@tantuui/react";
import { useEffect, useMemo, useState } from "react";
import { Card, CodeBlock, PageTitle } from "../../components";
import { CODE_TABS, codeFor, type CodeTab } from "./mapCode";
import { changedKeys, DEFAULTS, FIELDS, GROUPS, isChanged, NOTES, START, type Field, type GroupId, type State, type Value } from "./mapOptions";
import { useStudioMap } from "./useStudioMap";
const show = (v: Value | undefined) => (v === "" || v === undefined ? "empty" : String(v));
/** A color: type any CSS color; the swatch shows it, and the map only gets a value the browser accepts */
function ColorInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const valid = typeof CSS === "undefined" || CSS.supports("color", text);
  return (
    <Input
      id={id}
      size="md"
      value={text}
      isInvalid={!valid}
      placeholder="#4f46e5"
      prefix={<span className="msf__swatch" style={{ background: valid ? text : "transparent" }} aria-hidden="true" />}
      onChange={(e) => { setText(e.target.value); if (typeof CSS === "undefined" || CSS.supports("color", e.target.value)) onChange(e.target.value); }}
    />
  );
}
/** One option: its name, the control, a help line, and a reset button when it differs from the default */
function Row({ f, value, def, changed, onChange, onReset }: { f: Field; value: Value; def: Value; changed: boolean; onChange: (v: Value) => void; onReset: () => void }) {
  const str = String(value ?? "");
  const id = `ms-${f.key}-${f.section}`.replace(/\W+/g, "-");
  return (
    <div className={`msf${changed ? " is-changed" : ""}${f.main ? " is-main" : ""}`}>
      <div className="msf__head">
        {f.kind === "bool" ? <Switch size="md" intent="primary" checked={Boolean(value)} onChange={(v) => onChange(v)} label={f.label} /> : <Label size="md" htmlFor={id}>{f.label}</Label>}
        {changed && (
          <Button size="xs" variant="plain" onClick={onReset} aria-label={`Reset ${f.label} to ${show(def)}`}>
            Reset
          </Button>
        )}
      </div>
      {f.kind === "select" ? (
        <Dropdown id={id} size="md" value={str} options={f.options!.map(([v, t]) => ({ value: v, label: t }))} onChange={(v) => v !== null && onChange(v)} dropdownWidth="trigger" aria-label={f.label} />
      ) : f.kind === "range" ? (
        <Slider id={id} size="xs" intent="primary" min={f.min} max={f.max} step={f.step ?? 1} value={Number(value)} showValue valuePlacement="end" aria-label={f.label}  onChange={(v) => onChange(v)} />
      ) : f.kind === "color" ? (
        <ColorInput id={id} value={str} onChange={onChange} />
      ) : f.kind === "text" ? (
        <Input id={id} size="md" value={str} placeholder={f.hint} onChange={(e) => onChange(e.target.value)} />
      ) : null}
      <Text as="p" size="xs" color="tertiary">
        {f.help}
        {f.kind !== "bool" || changed ? ` Default: ${show(def)}.` : ""}
      </Text>
    </div>
  );
}
export function MapStudioPage() {
  // The studio opens on the India map; "Reset everything" goes back to the library defaults
  const [s, setS] = useState<State>(START);
  const [group, setGroup] = useState<GroupId>("india");
  const [tab, setTab] = useState<CodeTab>("react");
  const [view, setView] = useState<"code" | "changed">("code");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const { map, readout, error, clearError } = useStudioMap(box, s);
  const set = (g: GroupId, key: string, value: Value) => setS((p) => ({ ...p, [g]: { ...p[g], [key]: value } }));
  const counts = useMemo(() => Object.fromEntries(GROUPS.map((g) => [g.id, changedKeys(s, g.id).length])) as Record<GroupId, number>, [s]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const code = useMemo(() => codeFor(s, tab), [s, tab]);
  const q = query.trim().toLowerCase();
  // A search looks through every group; otherwise show the chosen group
  const visible: { g: GroupId; f: Field }[] = q
    ? GROUPS.flatMap((g) => FIELDS[g.id].filter((f) => `${f.label} ${f.key} ${f.help} ${f.section}`.toLowerCase().includes(q)).map((f) => ({ g: g.id, f })))
    : FIELDS[group].filter((f) => !f.when || f.when(s[group])).map((f) => ({ g: group, f }));
  const sections = [...new Set(visible.map((v) => `${v.g}|${v.f.section}`))];
  const copy = async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(""), 1500); } catch { /* the browser blocked the clipboard */ }
  };
  const changedList = GROUPS.flatMap((g) => FIELDS[g.id].filter((f) => isChanged(s, g.id, f.key)).map((f) => ({ g: g.id, f })));
  const current = GROUPS.find((g) => g.id === group)!;
  return (
    <>
      <PageTitle title="Map Studio" text="Change any option of the map and watch it react, then copy the code for React, Vue, Angular or plain JavaScript. Install it with npm install @tantuui/maps." />
      {/* <section className="msp-steps" aria-label="How Map Studio works">
        <Card className="panel msp-step">
          <Pill size="md" variant="solid" intent="primary" label="1" />
          <div>
            <Text as="h3" size="md" weight="semibold">
              Install
            </Text>
            <CodeBlock>npm install @tantuui/maps</CodeBlock>
            <Text as="p" size="xs" color="tertiary">
              Import the stylesheet once: import "@tantuui/maps/maps.css". Setup steps for each framework are on the setup page.
            </Text>
          </div>
        </Card>
        <Card className="panel msp-step">
          <Pill size="md" variant="solid" intent="primary" label="2" />
          <div>
            <Text as="h3" size="md" weight="semibold">
              Pick a recipe, or tune an option
            </Text>
            <div className="msp-chips">
              {RECIPES.map((r) => (
                <Chip key={r.id} size="md" variant="outlined" intent="primary" label={r.label} title={r.text} onClick={() => { setS(applyRecipe(r)); setGroup(r.group); setQuery(""); clearError(); }} />
              ))}
            </div>
            <Text as="p" size="xs" color="tertiary">
              A recipe resets everything, then sets a few options. Changed options are marked in the list.
            </Text>
          </div>
        </Card>
        <Card className="panel msp-step">
          <Pill size="md" variant="solid" intent="primary" label="3" />
          <div>
            <Text as="h3" size="md" weight="semibold">
              Copy the code
            </Text>
            <Text as="p" size="sm" color="secondary">
              The code under the map is what is running above it, with only the options you changed. {total ? `${total} changed now.` : "Nothing changed yet."}
            </Text>
          </div>
        </Card>
      </section> */}
      <div className="msp">
        <div className="msp__top">
        <Card as="aside" className="panel msp__panel" aria-label="Options">
          <div className="msp__head">
            <Input size="md" type="search" clearable onClear={() => setQuery("")} value={query} placeholder="Search every option (try: cluster, theme, zoom)" onChange={(e) => setQuery(e.target.value)} aria-label="Search options" />
            {!q && (
              <Tabs
                size="md"
                scrollable
                aria-label="Option groups"
                value={group}
                onValueChange={(v) => setGroup(v as GroupId)}
                items={GROUPS.map((g) => ({ id: g.id, title: g.label, badge: counts[g.id] ? <Pill size="md" variant="subtle" intent="warning" label={String(counts[g.id])} /> : undefined }))}
              />
            )}
            <div className="msp__bar">
              <Text as="h2" size="md" weight="semibold">
                {q ? `${visible.length} option${visible.length === 1 ? "" : "s"} match "${query}"` : current.label}
              </Text>
              <Button size="md" variant="outline" onClick={() => { setS(DEFAULTS); clearError(); }} disabled={!total}>
                Reset everything
              </Button>
              {q && (
                <Button size="md" variant="outline" onClick={() => setQuery("")}>
                  Clear search
                </Button>
              )}
            </div>
          </div>
          <div className="msp__body">
            {!q && (
              <Text as="p" size="xs" color="secondary">
                {current.text}
              </Text>
            )}
            {!q && NOTES[group] && (
              <Text as="p" size="xs" color="tertiary">
                {NOTES[group]}
              </Text>
            )}
            {!visible.length && (
              <Text as="p" size="sm" color="secondary">
                No option matches. Try a shorter word.
              </Text>
            )}
            {sections.map((key) => {
              const [g, section] = key.split("|") as [GroupId, string];
              const rows = visible.filter((v) => v.g === g && v.f.section === section);
              return (
                <section key={key} className="msp__section" aria-label={section}>
                  <Text as="h3" size="xs" weight="semibold" color="tertiary" className="msp__heading">
                    {q ? `${GROUPS.find((x) => x.id === g)!.label}: ` : ""}
                    {section}
                    {rows.some((r) => isChanged(s, g, r.f.key)) && <Pill size="md" variant="subtle" intent="warning" label="changed" />}
                  </Text>
                  {rows.map(({ f }) => (
                    <Row key={f.key} f={f} value={s[g][f.key] as Value} def={DEFAULTS[g][f.key] as Value} changed={isChanged(s, g, f.key)} onChange={(v) => set(g, f.key, v)} onReset={() => set(g, f.key, DEFAULTS[g][f.key] as Value)} />
                  ))}
                </section>
              );
            })}
          </div>
        </Card>
        <div className="msp__main">
          <Card className="panel msp__preview">
            <div className="msp__bar">
              <Text as="h2" size="md" weight="semibold">
                Live map
              </Text>
              <Text as="span" size="xs" color="secondary" className="msp__readout">
                {readout || "loading"}
              </Text>
              <Button size="sm" variant="outline" onClick={() => map?.view.setView([Number(s.marker["lat"]), Number(s.marker["lng"])], Math.max(map.view.getZoom(), 12), { animate: true })}>
                Go to the marker
              </Button>
            </div>
            {error && (
              <Text as="p" size="sm" color="danger" role="alert">
                {error}
              </Text>
            )}
            <div ref={setBox} className="msp__map" />
            <Text as="p" size="xs" color="tertiary">
              Click the marker or the shapes for popups. Drag the marker. Scroll to zoom, drag to pan.
            </Text>
          </Card>
        </div>
        </div>
        <Card className="panel msp__code">
          <div className="msp__codebar">
            <Tabs
              size="md"
              aria-label="Show"
              value={view}
              onValueChange={(v) => setView(v as "code" | "changed")}
              items={[{ id: "code", title: "Code" }, { id: "changed", title: "Changed", badge: total ? <Pill size="md" variant="subtle" intent="warning" label={String(total)} /> : undefined }]}
            />
            {view === "code" && <Tabs size="md" aria-label="Framework" value={tab} onValueChange={(v) => setTab(v as CodeTab)} items={CODE_TABS.map((t) => ({ id: t.id, title: t.label }))} />}
            <Button size="md" intent="primary" className="msp__copy" onClick={() => copy(code, "code")}>
              {copied === "code" ? "Copied" : "Copy code"}
            </Button>
          </div>
          {view === "code" ? (
            <CodeBlock>{code}</CodeBlock>
          ) : changedList.length ? (
            <ListGroup
              size="sm"
              separators
              bordered
              items={changedList.map(({ g, f }) => ({
                id: `${g}.${f.key}`,
                title: `${GROUPS.find((x) => x.id === g)!.label}: ${f.label} = ${show(s[g][f.key])}`,
                subtitle: `Default: ${show(DEFAULTS[g][f.key])}`,
                rightSection: (
                  <Button size="xs" variant="outline" onClick={() => set(g, f.key, DEFAULTS[g][f.key] as Value)}>
                    Reset
                  </Button>
                ),
              }))}
            />
          ) : (
            <Text as="p" size="sm" color="secondary">
              Nothing has changed. Change a value or pick a recipe.
            </Text>
          )}
        </Card>
      </div>
    </>
  );
}
