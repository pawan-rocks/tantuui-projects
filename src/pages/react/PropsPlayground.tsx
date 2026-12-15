// A playground for any @tantuui/react component. Controls come from props.generated.json (read
// from the library's type definitions), so every boolean, choice, text and number prop is there.
// Fixtures give each component the sample data it needs (options, rows, steps, state).
import * as UI from "@tantuui/react";
import { Button, Input, Select, Switch, Text } from "@tantuui/react";
import { createElement, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode, type RefObject } from "react";
import { Card, CodeBlock } from "../../components";
import PROPS from "./props.generated.json";
import { Icon } from "../../Icon";

type AnyProps = Record<string, any>;
export interface PropInfo {
  name: string;
  type: string;
  required: boolean;
  description: string;
  default?: string;
  kind: "boolean" | "enum" | "string" | "number" | "function" | "node" | "other";
  options?: string[];
}
export const PROP_DATA = PROPS as { version: string; components: Record<string, { props: PropInfo[]; html?: string }> };
const lib = UI as unknown as Record<string, ComponentType<AnyProps>>;

const SIZE_ORDER = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"];
export const sortOptions = (o: string[]) => (o.every((x) => SIZE_ORDER.includes(x)) ? [...o].sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b)) : o);

// ---------- sample data ----------
const OPTIONS = ["React", "Vue", "Angular", "Svelte", "Solid", "Qwik"].map((l) => ({ value: l.toLowerCase(), label: l, subtitle: `${l} framework` }));
interface Person {
  id: string;
  name: string;
  role: string;
  status: string;
}
const ROWS: Person[] = [
  { id: "1", name: "Mira Shah", role: "Designer", status: "Active" },
  { id: "2", name: "Leo Park", role: "Developer", status: "Invited" },
  { id: "3", name: "Ana Ruiz", role: "Manager", status: "Active" },
];
const COLUMNS = [
  { key: "name", title: "Name", dataIndex: "name" },
  { key: "role", title: "Role", dataIndex: "role" },
  { key: "status", title: "Status", dataIndex: "status" },
];
const STEPS = ["Account", "Profile", "Billing", "Done"].map((label, i) => ({ id: label, label, sublabel: `Step ${i + 1}` }));

// ---------- controlled components keep their own state in the preview ----------
function Controlled({ name, valueProp, changeProp, initial, map, props, children }: { name: string; valueProp: string; changeProp: string; initial: unknown; map?: (...a: any[]) => unknown; props: AnyProps; children?: ReactNode }) {
  const [value, setValue] = useState<unknown>(props[valueProp] ?? initial);
  useEffect(() => {
    if (props[valueProp] !== undefined) setValue(props[valueProp]);
  }, [props, valueProp]);
  return createElement(lib[name], { ...props, [valueProp]: value, [changeProp]: (...a: any[]) => setValue(map ? map(...a) : a[0]) }, children);
}
function WithTrigger({ props, label, render }: { props: AnyProps; label: string; render: (open: boolean, close: () => void, ref: RefObject<HTMLButtonElement | null>) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button ref={ref} intent="primary" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {label}
      </Button>
      {render(open || !!props.isOpen, () => setOpen(false), ref)}
    </>
  );
}
const tableShell = (inner: ReactNode) => (
  <UI.ExTable bordered rounded>
    {inner}
  </UI.ExTable>
);

interface Fixture {
  /** Props always passed (sample data); shown in the code as "…" if not simple */
  base?: AnyProps;
  /** Props managed by the fixture: not shown as controls */
  hide?: string[];
  render?: (props: AnyProps) => ReactNode;
  /** Code for the fixture's own setup, shown above the JSX */
  setup?: string;
  children?: ReactNode;
  childrenCode?: string;
}
const FIXTURES: Record<string, Fixture> = {
  Box: { base: { p: "4", rounded: "lg", shadow: "sm" }, children: "Box content", childrenCode: "Box content" },
  Button: { children: "Save changes", childrenCode: "Save changes" },
  Calendar: { hide: ["value", "onSelect"], render: (p) => <Controlled name="Calendar" valueProp="value" changeProp="onSelect" initial={new Date()} props={p} /> },
  Checkbox: { base: { label: "I agree to the terms" }, hide: ["checked", "onChange"], render: (p) => <Controlled name="Checkbox" valueProp="checked" changeProp="onChange" initial={true} map={(e: { target: { checked: boolean } }) => e.target.checked} props={p} /> },
  Chip: { base: { label: "React" } },
  DatePicker: { hide: ["value", "onChange"], render: (p) => <Controlled name="DatePicker" valueProp="value" changeProp="onChange" initial={null} props={p} /> },
  Dropdown: {
    base: { options: OPTIONS, placeholder: "Pick a framework" },
    hide: ["value", "onChange", "values", "onValuesChange", "options"],
    setup: `const options = [{ value: "react", label: "React" }, { value: "vue", label: "Vue" }, …];`,
    render: (p) => (p.multiple ? <Controlled name="Dropdown" valueProp="values" changeProp="onValuesChange" initial={["react"]} props={p} /> : <Controlled name="Dropdown" valueProp="value" changeProp="onChange" initial="react" props={p} />),
  },
  ExTable: {
    render: (p) => (
      <UI.ExTable {...p}>
        <UI.TableHeader>
          <UI.TableRow>
            <UI.TableHeaderCell>Name</UI.TableHeaderCell>
            <UI.TableHeaderCell>Role</UI.TableHeaderCell>
          </UI.TableRow>
        </UI.TableHeader>
        <UI.TableBody>
          {ROWS.map((r) => (
            <UI.TableRow key={r.id}>
              <UI.TableCell>{r.name}</UI.TableCell>
              <UI.TableCell>{r.role}</UI.TableCell>
            </UI.TableRow>
          ))}
        </UI.TableBody>
      </UI.ExTable>
    ),
    childrenCode: "<TableHeader>…</TableHeader>\n  <TableBody>…</TableBody>",
  },
  FormField: { base: { label: "Email", helperText: "We never share it", htmlFor: "pg-ff" }, children: <UI.Input id="pg-ff" placeholder="you@company.com" />, childrenCode: `<Input id="email" />` },
  Input: { base: { placeholder: "Type here" } },
  InputOtp: { base: { length: 6 } },
  Label: { children: "Full name", childrenCode: "Full name" },
  LinkText: { base: { href: "/products/react" }, children: "Read the docs", childrenCode: "Read the docs" },
  ListGroup: {
    base: { header: "Plan" },
    hide: ["value", "onValueChange", "values", "onValuesChange", "items"],
    render: (p) => {
      const kids = [
        <UI.ListItem key="free" value="free" title="Free" subtitle="All calendar views" />,
        <UI.ListItem key="pro" value="pro" title="Pro" subtitle="Timelines and resources" />,
        <UI.ListItem key="team" value="team" title="Team" subtitle="Pro for 10 developers" />,
      ];
      return p.selection === "checkbox" ? (
        <Controlled name="ListGroup" valueProp="values" changeProp="onValuesChange" initial={["pro"]} props={p}>
          {kids}
        </Controlled>
      ) : (
        <Controlled name="ListGroup" valueProp="value" changeProp="onValueChange" initial="pro" props={p}>
          {kids}
        </Controlled>
      );
    },
    childrenCode: `<ListItem value="free" title="Free" />\n  <ListItem value="pro" title="Pro" />`,
  },
  ListItem: { base: { title: "Mira Shah", subtitle: "Designer" } },
  Modal: {
    hide: ["isOpen", "onClose", "header", "footer"],
    render: (p) => (
      <WithTrigger
        props={p}
        label="Open modal"
        render={(open, close) => (
          <UI.Modal {...p} isOpen={open} onClose={close} header={<UI.ModalHeader title="Modal title" subtitle="Subtitle" onClose={close} />} footer={<UI.ModalFooter><Button onClick={close}>Close</Button></UI.ModalFooter>}>
            <Text as="p" size="sm" color="secondary">
              Modal content.
            </Text>
          </UI.Modal>
        )}
      />
    ),
    childrenCode: "…",
  },
  ModalHeader: { base: { title: "Modal title", subtitle: "A short subtitle", showCloseIcon: true } },
  ModalFooter: { children: <><Button variant="outline">Cancel</Button><Button intent="primary">Save</Button></>, childrenCode: "<Button>Cancel</Button>\n  <Button intent=\"primary\">Save</Button>" },
  Pill: { base: { label: "Live" } },
  Popover: {
    hide: ["isOpen", "onClose", "triggerRef", "children"],
    render: (p) => (
      <WithTrigger
        props={p}
        label="Toggle popover"
        render={(open, close, ref) => (
          <UI.Popover {...p} triggerRef={ref} isOpen={open} onClose={close}>
            <Card p="4" rounded="lg" shadow="lg" className="popover-card">
              <Text as="strong" size="sm" weight="semibold">
                Popover
              </Text>
              <Text as="p" size="sm" color="secondary">
                Positioned next to its trigger.
              </Text>
            </Card>
          </UI.Popover>
        )}
      />
    ),
    setup: "const ref = useRef(null);",
    childrenCode: "…",
  },
  Radio: { base: { value: "week", label: "Week", name: "pg-radio" } },
  RadioGroup: {
    base: { name: "pg-view" },
    hide: ["value", "onChange"],
    render: (p) => (
      <Controlled name="RadioGroup" valueProp="value" changeProp="onChange" initial="week" props={p}>
        <UI.Radio value="day" label="Day" />
        <UI.Radio value="week" label="Week" />
        <UI.Radio value="month" label="Month" />
      </Controlled>
    ),
    childrenCode: `<Radio value="day" label="Day" />\n  <Radio value="week" label="Week" />`,
  },
  Select: { children: ["Designer", "Developer", "Manager"].map((o) => <option key={o}>{o}</option>), childrenCode: "<option>Designer</option>\n  <option>Developer</option>" },
  Shimmer: { base: { width: "12rem", height: "1rem" } },
  Stepper: { base: { steps: STEPS }, hide: ["steps", "activeStep", "onStepChange"], setup: `const steps = [{ id: "1", label: "Account" }, { id: "2", label: "Profile" }, …];`, render: (p) => <Controlled name="Stepper" valueProp="activeStep" changeProp="onStepChange" initial={1} props={p} /> },
  Switch: { base: { label: "Notifications" }, hide: ["checked", "onChange"], render: (p) => <Controlled name="Switch" valueProp="checked" changeProp="onChange" initial={true} props={p} /> },
  Table: { base: { columns: COLUMNS, dataSource: ROWS, rowKey: "id" }, hide: ["columns", "dataSource", "rowKey"], setup: `const columns = [{ key: "name", title: "Name", dataIndex: "name" }, …];` },
  TableBody: { render: (p) => tableShell(<UI.TableBody {...p}><UI.TableRow><UI.TableCell>Body row</UI.TableCell></UI.TableRow></UI.TableBody>) },
  TableCell: { base: { title: "Mira Shah", subtitle: "Designer" }, render: (p) => tableShell(<UI.TableBody><UI.TableRow><UI.TableCell {...p} /><UI.TableCell>Other cell</UI.TableCell></UI.TableRow></UI.TableBody>) },
  TableHeader: { render: (p) => tableShell(<UI.TableHeader {...p}><UI.TableRow><UI.TableHeaderCell>Header</UI.TableHeaderCell></UI.TableRow></UI.TableHeader>) },
  TableHeaderCell: { base: { title: "Name" }, render: (p) => tableShell(<UI.TableHeader><UI.TableRow><UI.TableHeaderCell {...p} /><UI.TableHeaderCell>Other</UI.TableHeaderCell></UI.TableRow></UI.TableHeader>) },
  TableRow: { render: (p) => tableShell(<UI.TableBody><UI.TableRow {...p}><UI.TableCell>Row cell</UI.TableCell><UI.TableCell>Row cell</UI.TableCell></UI.TableRow></UI.TableBody>) },
  TableRowLabel: { render: (p) => tableShell(<UI.TableBody><UI.TableRow><UI.TableRowLabel {...p}>Row label</UI.TableRowLabel><UI.TableCell>Value</UI.TableCell></UI.TableRow></UI.TableBody>) },
  Tag: { base: { label: "Design" } },
  Text: { children: "The quick brown fox jumps over the lazy dog", childrenCode: "The quick brown fox jumps over the lazy dog" },
  Textarea: { base: { placeholder: "Write a message", maxLength: 200 } },
  TimePicker: { hide: ["value", "onChange"], render: (p) => <Controlled name="TimePicker" valueProp="value" changeProp="onChange" initial={{ hours: 9, minutes: 30 }} props={p} /> },
  TimeSelector: { hide: ["value", "onChange"], render: (p) => <Controlled name="TimeSelector" valueProp="value" changeProp="onChange" initial={{ hours: 14, minutes: 0 }} props={p} /> },
};

const EDITABLE = new Set(["boolean", "enum", "string", "number"]);
const SKIP = new Set(["className", "testId", "ghostWidth", "ghostHeight", "wrapperClassName"]);

export function editableProps(name: string) {
  const info = PROP_DATA.components[name];
  const hide = new Set(FIXTURES[name]?.hide ?? []);
  return (info?.props ?? []).filter((p) => EDITABLE.has(p.kind) && !hide.has(p.name) && !SKIP.has(p.name));
}

function jsxValue(v: unknown) {
  if (typeof v === "string") return `"${v}"`;
  return `{${typeof v === "object" ? "…" : String(v)}}`;
}
function toJsx(name: string, values: AnyProps) {
  const f = FIXTURES[name] ?? {};
  const base = Object.entries(f.base ?? {}).filter(([k]) => !(k in values));
  const attrs = [...base, ...Object.entries(values)].map(([k, v]) => (v === true ? k : `${k}=${jsxValue(v)}`));
  const open = attrs.length > 3 ? `<${name}\n  ${attrs.join("\n  ")}\n` : `<${name}${attrs.length ? " " + attrs.join(" ") : ""}`;
  const body = f.childrenCode;
  const tag = body ? `${open}>${body.includes("\n") || attrs.length > 3 ? `\n  ${body}\n` : body}</${name}>` : `${open}${attrs.length > 3 ? "" : " "}/>`;
  return `import { ${name} } from "@tantuui/react";\n${f.setup ? `\n${f.setup}\n` : ""}\n${tag}`;
}

export function PropsPlayground({ name, compact }: { name: string; compact?: boolean }) {
  const props = useMemo(() => editableProps(name), [name]);
  const [values, setValues] = useState<AnyProps>({});
  const [filter, setFilter] = useState("");
  useEffect(() => setValues({}), [name]);
  const set = (k: string, v: unknown) => setValues((old) => {
    const next = { ...old };
    if (v === undefined || v === "") delete next[k];
    else next[k] = v;
    return next;
  });
  const f = FIXTURES[name] ?? {};
  const merged = { ...(f.base ?? {}), ...values };
  const Comp = lib[name];
  const preview = f.render ? f.render(merged) : Comp ? createElement(Comp, merged, f.children) : <Text as="p">Not a component</Text>;
  const shown = props.filter((p) => !filter || p.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className={`playground${compact ? " playground--compact" : ""}`}>
      <Card as="aside" className="panel playground__controls" aria-label={`${name} props`}>
        <div className="playground__controls-head">
          <Text as="h3" size="md" weight="semibold">
            {props.length} props
          </Text>
          <Button size="xs" variant="plain" intent="primary" onClick={() => setValues({})} disabled={!Object.keys(values).length}>
            Reset
          </Button>
        </div>
        {props.length > 8 && <Input leadingIcon={<Icon name="search" className="icon--sm" />} size="sm" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter props" aria-label="Filter props" clearable onClear={() => setFilter("")} />}
        <div className="playground__list">
          {shown.map((p) => {
            const v = values[p.name] ?? f.base?.[p.name];
            return (
              <label key={p.name} className={`control control--${p.kind === "boolean" ? "bool" : "field"}`} title={p.description || undefined}>
                <span className="control__name">
                  {p.name}
                  {p.required && <span className="control__req">*</span>}
                  {p.description && <small>{p.description}</small>}
                </span>
                {p.kind === "boolean" ? (
                  <Switch size="sm" intent="primary" checked={!!v} onChange={(on) => set(p.name, on || (f.base?.[p.name] ? false : undefined))} aria-label={p.name} />
                ) : p.kind === "enum" ? (
                  <Select size="sm" value={v === undefined ? "" : String(v)} onChange={(e) => set(p.name, e.target.value || undefined)} aria-label={p.name}>
                    <option value="">(default)</option>
                    {sortOptions(p.options ?? []).map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </Select>
                ) : p.kind === "number" ? (
                  <Input size="sm" type="number" value={v === undefined ? "" : String(v)} onChange={(e) => set(p.name, e.target.value === "" ? undefined : Number(e.target.value))} aria-label={p.name} />
                ) : (
                  <Input size="sm" value={v === undefined ? "" : String(v)} onChange={(e) => set(p.name, e.target.value)} aria-label={p.name} />
                )}
              </label>
            );
          })}
        </div>
      </Card>
      <div className="playground__main">
        <Card className="panel playground__stage">
          <div className="playground__stage-bar">
            <Text as="span" size="xs" weight="semibold" color="tertiary">
              PREVIEW · {name}
            </Text>
            <Text as="span" size="xs" color="tertiary">
              {Object.keys(values).length} changed
            </Text>
          </div>
          {/* Keyed by component: state of one component's preview never leaks into the next */}
          <div className="playground__preview" key={name}>
            {preview}
          </div>
        </Card>
        <CodeBlock>{toJsx(name, values)}</CodeBlock>
      </div>
    </div>
  );
}

export const PLAYABLE = Object.keys(PROP_DATA.components).filter((n) => lib[n]);
