// Every option of @tantuui/file-gallary, as in the library's own demo: controls and presets on the left,
// the live gallery, the code, a launcher and an event log on the right.
import { Button, Input, Select, Switch, Text } from "@tantuui/react";
import { TuiFileGallery, type GalleryItem } from "@tantuui/file-gallary/react";
import { useMemo, useState, type CSSProperties } from "react";
import { Card, CodeBlock, PageTitle } from "../../components";
import { sampleFiles } from "./data";
import { buildOptions, DEFAULT_PRESETS, effectiveState, FIELDS, groupOf, modalWindow, PRESET_GROUPS, PRESETS, snippet, type Field, type Framework } from "./galleryOptions";

type Values = Record<string, unknown>;

/** Example of a custom renderer for files with no preview (zip and other) */
const customRenderers = {
  other: (item: GalleryItem) => {
    const el = document.createElement("div");
    el.className = "fgplay__custom";
    el.textContent = `Custom renderer for ${item.name ?? item.src}`;
    return { element: el };
  },
};

const CUSTOM = "custom";

/** A size option: pick xxs..3xl from the drop-down, or "custom" to type a number (px) or any CSS length */
function SizeControl({ f, value, onChange }: { f: Field; value: string; onChange: (v: unknown) => void }) {
  const [custom, setCustom] = useState(false);
  const sizes = f.suggestions!;
  const isCustom = custom || !sizes.includes(value);
  return (
    <span className="fgplay__size">
      <Select
        size="sm"
        value={isCustom ? CUSTOM : value}
        onChange={(e) => {
          const v = e.target.value;
          setCustom(v === CUSTOM);
          onChange(v === CUSTOM ? (f.customDefault ?? "") : v);
        }}
        aria-label={f.label}
      >
        {sizes.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
        <option value={CUSTOM}>custom</option>
      </Select>
      {isCustom && <Input size="sm" value={value} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} aria-label={`${f.label} custom value`} />}
    </span>
  );
}

function Control({ f, value, onChange }: { f: Field; value: unknown; onChange: (v: unknown) => void }) {
  const str = value === undefined || value === null ? "" : String(value);
  if (f.kind === "bool") return <Switch size="sm" intent="primary" checked={Boolean(value)} onChange={(v) => onChange(v)} label={f.label} />;
  return (
    <label className="fgplay__field">
      <Text as="span" size="xs" weight="medium" color="secondary">
        {f.label}
      </Text>
      {f.kind === "select" ? (
        <Select size="sm" value={str} onChange={(e) => onChange(e.target.value)} aria-label={f.label}>
          {f.options!.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </Select>
      ) : f.kind === "range" ? (
        <input type="range" min={f.min} max={f.max} step={f.step} value={str} onChange={(e) => onChange(e.target.value)} aria-label={f.label} />
      ) : f.kind === "colortext" ? (
        <span className="fgplay__pair">
          <Input size="sm" value={str} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} aria-label={f.label} />
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(str) ? str : "#000000"} onChange={(e) => onChange(e.target.value)} aria-label={`${f.label} picker`} />
        </span>
      ) : f.suggestions ? (
        <SizeControl f={f} value={str} onChange={onChange} />
      ) : (
        <Input size="sm" type={f.kind === "number" ? "number" : "text"} value={str} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} aria-label={f.label} />
      )}
    </label>
  );
}

export function FileGalleryPlaygroundPage() {
  const files = useMemo(sampleFiles, []);
  const [active, setActive] = useState<string[]>(DEFAULT_PRESETS);
  const [manual, setManual] = useState<Values>({});
  const [framework, setFramework] = useState<Framework>("react");
  const [modalOpen, setModalOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const state = useMemo(() => effectiveState(active, manual), [active, manual]);
  const options = useMemo(() => buildOptions(state), [state]);
  const mode = state.previewMode === "grid" ? "grid" : "inline";
  const addLog = (m: string) => setLog((l) => [`${new Date().toLocaleTimeString()}  ${m}`, ...l].slice(0, 6));

  // Editing a control that a ticked preset sets turns that preset off and keeps its other values as they are
  const edit = (key: string, value: unknown) => {
    const next = { ...manual };
    let nextActive = [...active];
    for (const name of active) {
      const keys = PRESETS[name] ?? {};
      if (!(key in keys)) continue;
      for (const [k, v] of Object.entries(keys)) if (!(k in next)) next[k] = v;
      const group = groupOf(name);
      nextActive = nextActive.filter((n) => n !== name);
      if (group?.exclusive && group.defaultName) nextActive.push(group.defaultName);
    }
    next[key] = value;
    setManual(next);
    setActive(nextActive);
  };

  const toggle = (group: (typeof PRESET_GROUPS)[number], name: string, on: boolean) => {
    let next = [...active];
    if (group.exclusive) {
      next = next.filter((n) => !(n in group.items));
      next.push(on ? name : (group.defaultName ?? name));
    } else next = on ? [...next, name] : next.filter((n) => n !== name);
    // The latest tick wins over earlier manual edits of the same options
    const m = { ...manual };
    for (const key of Object.keys(PRESETS[name] ?? {})) delete m[key];
    setManual(m);
    setActive(next);
  };

  const reset = () => {
    setActive(DEFAULT_PRESETS);
    setManual({});
  };

  const { width: _w, height: _h, ...modalLook } = options;
  const win = modalWindow(state);
  const renderers = state.customRenderer ? customRenderers : undefined;
  const tokenAccent = String(state.tokenAccent ?? "").trim();
  const previewStyle = tokenAccent ? ({ "--tui-color-brand-primary-600": tokenAccent } as CSSProperties) : undefined;
  const code = snippet(framework, state, options);
  const sections = [...new Set(FIELDS.map((f) => f.group))];

  return (
    <>
      <PageTitle title="File Gallery playground" text={`Every option of @tantuui/file-gallary is a control on the left. The preview, the code, the launcher and the modal all use the same settings. ${files.length} sample files: JPG, JPEG, PNG, video, audio, PDF, text, zip and a broken image.`} />
      <div className="rplay fgplay">
        <Card as="aside" className="panel rplay__list fgplay__controls" aria-label="Options">
          <Text as="p" size="xs" color="tertiary">
            Presets are recipes that set several options at once, shown above the controls they change. The default of each "pick one" group starts ticked. Tick recipes in different sections to combine them. Editing a control turns off any preset that sets it.
          </Text>
          <Button size="sm" variant="outline" onClick={reset}>
            Reset everything
          </Button>
          {sections.map((section) => (
            <fieldset key={section} className="fgplay__group">
              <legend>{section}</legend>
              {PRESET_GROUPS.filter((g) => g.section === section).map((g) => (
                <div key={g.title ?? "presets"} className="fgplay__presets">
                  <Text as="h3" size="xs" weight="semibold" color="tertiary">
                    {(g.title ?? "Presets") + (g.exclusive ? " (pick one)" : "")}
                  </Text>
                  <div className="fgplay__chips">
                    {Object.keys(g.items).map((name) => (
                      <label key={name} className="fgplay__chip">
                        <input type="checkbox" checked={active.includes(name)} onChange={(e) => toggle(g, name, e.target.checked)} />
                        {name + (name === g.defaultName ? " (default)" : "")}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              {FIELDS.filter((f) => f.group === section).map((f) => (
                <Control key={f.key} f={f} value={state[f.key]} onChange={(v) => edit(f.key, v)} />
              ))}
            </fieldset>
          ))}
        </Card>

        <div className="rplay__main">
          <Card className="panel">
            <div className="fgplay__toolbar">
              <Text as="h2" size="md" weight="semibold">
                {mode === "grid" ? "Grid preview" : "Inline preview"} (drag the corner to resize the box)
              </Text>
              <Button size="sm" intent="primary" onClick={() => setModalOpen(true)}>
                Open as modal
              </Button>
            </div>
            <div className={`fgplay__preview${state.height === "auto" || mode === "grid" ? " is-auto" : ""}`} style={previewStyle}>
              <TuiFileGallery
                // Rebuild when the layout changes, so each layout starts clean
                key={`${mode}-${String(state.gridLayout)}-${String(state.gridDirection)}`}
                {...options}
                items={files}
                mode={mode}
                index={index}
                style={mode === "inline" && state.height !== "auto" ? { height: "100%" } : undefined}
                renderers={renderers}
                {...(mode === "grid" && Object.keys(win).length ? { modalOptions: win } : {})}
                onIndexChange={(i, item) => (setIndex(i), addLog(`${mode} onChange -> ${i} (${item?.name})`))}
                onClose={() => addLog(`${mode} modal onClose`)}
                onPlayChange={(p) => addLog(`onPlayChange -> ${p ? "playing" : "paused"}`)}
              />
            </div>
          </Card>

          <Card className="panel">
            <div className="fgplay__toolbar">
              <Text as="h2" size="md" weight="semibold">
                Code
              </Text>
              <span className="fgplay__tools">
                <Select size="sm" value={framework} onChange={(e) => setFramework(e.target.value as Framework)} aria-label="Framework">
                  <option value="react">React</option>
                  <option value="vue">Vue</option>
                  <option value="angular">Angular</option>
                  <option value="core">Core (vanilla)</option>
                </Select>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await navigator.clipboard?.writeText(code);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1200);
                  }}
                >
                  {copied ? "Copied" : "Copy"}
                </Button>
              </span>
            </div>
            <CodeBlock>{code}</CodeBlock>
          </Card>

          <Card className="panel">
            <Text as="h2" size="md" weight="semibold">
              Launcher: a horizontal carousel of tiles. Click one to open the modal with the settings above
            </Text>
            <div className="fgplay__launcher">
              <TuiFileGallery
                mode="grid"
                items={files}
                gridLayout="carousel"
                gridDirection="horizontal"
                gridTileSize="sm"
                gridTileAspect="square"
                modalOptions={{ ...modalLook, ...win, renderers }}
                onIndexChange={(i, item) => addLog(`launcher onChange -> ${i} (${item?.name})`)}
                onClose={() => addLog("launcher modal onClose")}
              />
            </div>
          </Card>

          <Card className="panel">
            <Text as="h2" size="md" weight="semibold">
              Events
            </Text>
            <pre className="fgplay__log" aria-live="polite">
              {log.length ? log.join("\n") : "Interact with a gallery to see onChange / onClose events."}
            </pre>
          </Card>
        </div>
      </div>

      <TuiFileGallery {...modalLook} {...win} renderers={renderers} items={files} mode="modal" open={modalOpen} index={index} onIndexChange={(i, item) => (setIndex(i), addLog(`modal onChange -> ${i} (${item?.name})`))} onClose={() => (setModalOpen(false), addLog("modal onClose"))} />
    </>
  );
}
