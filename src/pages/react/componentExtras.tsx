// More examples per component, the composable table (ExTable) and the helpers and hooks.
// Merged into COMPONENT_DOCS in componentDocs.tsx.
import {
  Box,
  Button,
  Calendar,
  Checkbox,
  Chip,
  cn,
  DatePicker,
  DEFAULT_RANGE_PRESETS,
  Dropdown,
  ExTable,
  FormField,
  getCSSVar,
  Input,
  InputOtp,
  Label,
  LinkText,
  ListGroup,
  ListItem,
  Modal,
  ModalFooter,
  ModalHeader,
  Pill,
  Popover,
  Radio,
  RadioGroup,
  Select,
  setCSSVar,
  Shimmer,
  Stepper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  TableRowLabel,
  Tag,
  Text,
  Textarea,
  TimePicker,
  TimeSelector,
  tokenVar,
  type TableColumn,
} from "@tantuui/react";
import { Card } from "../../components";
import { useRef, useState, type ReactNode } from "react";
import type { ComponentDoc, Example } from "./componentDocs";

const INTENTS = ["primary", "success", "warning", "danger", "info"] as const;
const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
const PLACEMENTS = ["left", "top", "bottom", "fullscreen"] as const;
const Plus = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const Search = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

// ---------- stateful examples ----------
function AsyncDropdown() {
  const [value, setValue] = useState<string | null>(null);
  const all = ["Amsterdam", "Berlin", "Bengaluru", "Lisbon", "London", "Madrid", "Mumbai", "Paris", "Pune", "Tokyo"];
  const load = (q: string) => new Promise<{ value: string; label: string }[]>((r) => setTimeout(() => r(all.filter((c) => c.toLowerCase().includes(q.toLowerCase())).map((c) => ({ value: c, label: c }))), 400));
  return <Dropdown value={value} onChange={setValue} loadOptions={load} autocomplete placeholder="Search a city" noResults="No city found" clearable />;
}
function RichDropdown() {
  const [value, setValue] = useState<string | null>("pro");
  const options = [
    { value: "free", label: "Free", subtitle: "All calendar views" },
    { value: "pro", label: "Pro", subtitle: "Timelines and resources" },
    { value: "enterprise", label: "Enterprise", subtitle: "Contact sales", disabled: true },
  ];
  return <Dropdown options={options} value={value} onChange={setValue} placeholder="Pick a plan" />;
}
function DateRangeExample() {
  const [start, setStart] = useState<Date | null>(null);
  const [end, setEnd] = useState<Date | null>(null);
  return <DatePicker isRange rangeStart={start} rangeEnd={end} onRangeChange={(s, e) => (setStart(s), setEnd(e))} presets={DEFAULT_RANGE_PRESETS} placeholder="Pick a range" isClearable />;
}
function LimitedDateExample() {
  const [d, setD] = useState<Date | null>(null);
  const today = new Date();
  const max = new Date(today.getFullYear(), today.getMonth() + 2, 0);
  return <DatePicker value={d} onChange={setD} minDate={today} maxDate={max} isDateDisabled={(x) => x.getDay() === 0 || x.getDay() === 6} placeholder="Weekdays in the next 2 months" />;
}
function TimeRangeExample() {
  const [s, setS] = useState<{ hours: number; minutes: number } | null>({ hours: 9, minutes: 0 });
  const [e, setE] = useState<{ hours: number; minutes: number } | null>({ hours: 17, minutes: 30 });
  return <TimePicker isRange rangeStart={s} rangeEnd={e} onRangeChange={(a, b) => (setS(a), setE(b))} format="24h" minuteStep={30} />;
}
function TwelveHourExample() {
  const [t, setT] = useState<{ hours: number; minutes: number; seconds?: number } | null>(null);
  return <TimePicker value={t} onChange={setT} format="12h" showSeconds minTime={{ hours: 8, minutes: 0 }} maxTime={{ hours: 20, minutes: 0 }} placeholder="Between 8 AM and 8 PM" />;
}
function CalendarLimits() {
  const [d, setD] = useState<Date | null>(null);
  const today = new Date();
  return <Calendar value={d} onSelect={setD} showWeekNumbers minDate={today} isDateDisabled={(x) => x.getDay() === 0} intent="success" isBorderless />;
}
function PopoverPlacements() {
  const refs = [useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null)];
  const [open, setOpen] = useState(-1);
  const places = ["top", "right", "bottom-end"] as const;
  return (
    <div className="row">
      {places.map((p, i) => (
        <span key={p}>
          <Button ref={refs[i]} variant="outline" size="sm" onClick={() => setOpen(open === i ? -1 : i)}>
            {p}
          </Button>
          <Popover triggerRef={refs[i]} isOpen={open === i} onClose={() => setOpen(-1)} placement={p} offset={8}>
            <Card p="4" rounded="lg" shadow="lg" className="popover-card">
              <Text as="span" size="sm">
                placement="{p}"
              </Text>
            </Card>
          </Popover>
        </span>
      ))}
    </div>
  );
}
function ModalPlacements() {
  const [open, setOpen] = useState<(typeof PLACEMENTS)[number] | null>(null);
  return (
    <>
      <div className="row">
        {PLACEMENTS.map((p) => (
          <Button key={p} variant="outline" onClick={() => setOpen(p)}>
            {p}
          </Button>
        ))}
      </div>
      <Modal isOpen={!!open} onClose={() => setOpen(null)} placement={open ?? "center"} size="sm" header={<ModalHeader title={`placement="${open}"`} onClose={() => setOpen(null)} />} footer={<ModalFooter><Button onClick={() => setOpen(null)}>Close</Button></ModalFooter>}>
        <Text as="p" size="sm" color="secondary">
          The same Modal slides in from any side, or covers the screen.
        </Text>
      </Modal>
    </>
  );
}
function OtpPassword() {
  return <InputOtp length={4} type="password" inputMode="numeric" isInvalid />;
}
interface Person {
  id: string;
  name: string;
  role: string;
  age: number;
}
const PEOPLE: Person[] = [
  { id: "1", name: "Mira Shah", role: "Designer", age: 31 },
  { id: "2", name: "Leo Park", role: "Developer", age: 27 },
  { id: "3", name: "Ana Ruiz", role: "Manager", age: 39 },
  { id: "4", name: "Tomas Berg", role: "Developer", age: 45 },
];
const PEOPLE_COLUMNS: TableColumn<Person>[] = [
  { key: "name", title: "Name", dataIndex: "name", sorter: (a, b) => a.name.localeCompare(b.name) },
  { key: "role", title: "Role", dataIndex: "role" },
  { key: "age", title: "Age", dataIndex: "age", align: "right", sorter: (a, b) => a.age - b.age },
];
function SortSelectTable() {
  const [sort, setSort] = useState<{ columnKey: string; order: "asc" | "desc" } | null>({ columnKey: "name", order: "asc" });
  const [selected, setSelected] = useState<(string | number)[]>(["2"]);
  return (
    <div className="stack">
      <Table<Person> columns={PEOPLE_COLUMNS} dataSource={PEOPLE} rowKey="id" sortState={sort} onSortChange={setSort} rowSelection={{ type: "checkbox", selectedRowKeys: selected, onChange: (keys) => setSelected(keys) }} bordered rounded hoverable />
      <Text as="span" size="sm" color="secondary">
        Sorted by {sort ? `${sort.columnKey} (${sort.order})` : "none"} · selected: {selected.join(", ") || "none"}
      </Text>
    </div>
  );
}
function ExpandableTable() {
  return <Table<Person> columns={PEOPLE_COLUMNS.map((c) => ({ ...c, sorter: undefined }))} dataSource={PEOPLE} rowKey="id" expandable={{ expandedRowRender: (r) => <Text as="p" size="sm" color="secondary">{r.name} has been a {r.role.toLowerCase()} for {Math.round(r.age / 5)} years.</Text>, accordion: true }} bordered rounded />;
}
function LoadingTable() {
  const [ghost, setGhost] = useState(true);
  return (
    <div className="stack">
      <Switch size="sm" checked={ghost} onChange={setGhost} label="Loading" />
      <Table<Person> columns={PEOPLE_COLUMNS} dataSource={PEOPLE} rowKey="id" isGhost={ghost} ghostRowsCount={3} striped compact bordered rounded />
    </div>
  );
}
function SelectableItems() {
  const [checked, setChecked] = useState([true, false]);
  return (
    <div className="stack">
      {["Email notifications", "Weekly summary"].map((t, i) => (
        <ListItem key={t} title={t} subtitle={checked[i] ? "On" : "Off"} selection={{ type: "checkbox", checked: checked[i], onChange: (c) => setChecked((l) => l.map((v, k) => (k === i ? c : v))) }} selectionPosition="right" bordered />
      ))}
      <ListItem title="Disabled item" subtitle="Cannot be selected" disabled bordered />
    </div>
  );
}
function CheckboxGroup() {
  const [values, setValues] = useState<string[]>(["react"]);
  return (
    <ListGroup header="Frameworks" footer={`${values.length} selected`} selection="checkbox" values={values} onValuesChange={setValues} bordered rounded separators>
      <ListItem value="react" title="React" />
      <ListItem value="vue" title="Vue" />
      <ListItem value="angular" title="Angular" />
    </ListGroup>
  );
}
function VerticalStepper() {
  const steps = [
    { id: "a", label: "Order placed", sublabel: "Dec 10", status: "completed" as const },
    { id: "b", label: "Shipped", sublabel: "Dec 11", status: "completed" as const },
    { id: "c", label: "Out for delivery", sublabel: "Today", status: "in-progress" as const },
    { id: "d", label: "Delivered", status: "pending" as const },
  ];
  return <Stepper steps={steps} orientation="vertical" activeStep={2} showStatus intent="success" />;
}
function RadioBoxes() {
  const [v, setV] = useState("monthly");
  return (
    <RadioGroup name="billing" value={v} onChange={setV} orientation="vertical">
      <Radio type="box" value="monthly" title="Monthly" subtitle="Pay every month" />
      <Radio type="box" value="yearly" title="Yearly" subtitle="Two months free" />
    </RadioGroup>
  );
}
function UtilitiesDemo() {
  const [accent, setAccent] = useState(() => getCSSVar("--tui-color-primary-default"));
  const flip = () => {
    const next = accent.trim() === "#0d9488" ? "" : "#0d9488";
    setCSSVar("--tui-color-primary-default", next || getComputedStyle(document.documentElement).getPropertyValue("--tui-color-brand-primary-600"));
    setAccent(next || getCSSVar("--tui-color-primary-default"));
  };
  return (
    <div className="stack">
      <Text as="p" size="sm">
        <code>cn("a", false && "b", "c")</code> → <code>{cn("a", false, "c")}</code>
      </Text>
      <Text as="p" size="sm">
        <code>tokenVar("--tui-spacing-4")</code> → <code>{tokenVar("--tui-spacing-4")}</code>
      </Text>
      <Text as="p" size="sm">
        <code>getCSSVar("--tui-color-primary-default")</code> → <code>{accent || "(empty)"}</code>
      </Text>
      <div className="row">
        <Button intent="primary" onClick={flip}>
          setCSSVar: switch the primary color
        </Button>
      </div>
    </div>
  );
}

const ex = (title: string, code: string, render: () => ReactNode): Example => ({ title, code, render });

export const EXTRA_EXAMPLES: Record<string, Example[]> = {
  button: [
    ex("Icons and icon-only", `<Button leadingIcon={<Plus />} intent="primary">New</Button>\n<Button trailingIcon={<Arrow />} variant="outline">Next</Button>\n<Button iconOnly aria-label="Add" leadingIcon={<Plus />} />`, () => (
      <div className="row">
        <Button leadingIcon={<Plus />} intent="primary">New</Button>
        <Button trailingIcon={<Arrow />} variant="outline">Next</Button>
        <Button iconOnly aria-label="Add" leadingIcon={<Plus />} intent="primary" />
        <Button iconOnly aria-label="Add" leadingIcon={<Plus />} variant="soft" intent="success" />
      </div>
    )),
  ],
  text: [
    ex("Weights", `<Text weight="light">Light</Text> … <Text weight="black">Black</Text>`, () => (
      <div className="row">
        {(["thin", "light", "normal", "medium", "semibold", "bold", "extrabold", "black"] as const).map((w) => (
          <Text key={w} as="span" size="lg" weight={w}>
            {w}
          </Text>
        ))}
      </div>
    )),
    ex("Clamp to two lines", `<Text truncate={2}>Long paragraph …</Text>`, () => (
      <div className="narrow">
        <Text as="p" truncate={2} size="sm">
          Design tokens keep every color, space and size in one place. Components and utilities read the same variables, so a single change updates the whole product, from buttons to calendars and charts.
        </Text>
      </div>
    )),
  ],
  box: [
    ex("Shadows and radius", `<Box p="4" rounded="lg" shadow="md">…</Box>`, () => (
      <div className="grid-3">
        {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((s, i) => (
          <Box key={s} p="4" rounded={(["sm", "md", "lg", "xl", "2xl", "3xl"] as const)[i]} shadow={s} bg="var(--tui-color-surface-default)">
            shadow="{s}"
          </Box>
        ))}
      </div>
    )),
    ex("Margin and padding", `<Box mt="4" px="6" py="2">…</Box>`, () => (
      <Box p="2" rounded="md" bg="var(--tui-color-bg-muted)">
        <Box mt="4" mx="6" px="6" py="2" rounded="md" bg="var(--tui-color-primary-subtle)" color="var(--tui-color-primary-active)">
          mt="4" mx="6" px="6" py="2"
        </Box>
      </Box>
    )),
  ],
  "link-text": [
    ex("Sizes, weights, disabled", `<LinkText size="lg" weight="semibold">Large</LinkText>\n<LinkText disabled>Disabled</LinkText>`, () => (
      <div className="row">
        <LinkText href="/products/react" size="sm">Small</LinkText>
        <LinkText href="/products/react" size="lg" weight="semibold">Large semibold</LinkText>
        <LinkText href="/products/react" noHoverUnderline>No underline</LinkText>
        <LinkText href="/products/react" disabled>Disabled</LinkText>
      </div>
    )),
  ],
  input: [
    ex("Sizes", SIZES.map((s) => `<Input size="${s}" />`).join("\n"), () => (
      <div className="stack">
        {SIZES.map((s) => (
          <Input key={s} size={s} placeholder={`size="${s}"`} />
        ))}
      </div>
    )),
    ex("Icons and intents", `<Input leadingIcon={<Search />} placeholder="Search" />\n<Input intent="success" defaultValue="Looks good" />`, () => (
      <div className="stack">
        <Input leadingIcon={<Search />} placeholder="Search" />
        <Input trailingIcon={<Arrow />} placeholder="Trailing icon" />
        {INTENTS.map((i) => (
          <Input key={i} intent={i} placeholder={`intent="${i}" (focus me)`} />
        ))}
        <Input isGhost />
      </div>
    )),
  ],
  "input-otp": [ex("Four-digit PIN, hidden, invalid", `<InputOtp length={4} type="password" isInvalid />`, () => <OtpPassword />)],
  textarea: [
    ex("Variants and states", `<Textarea variant="soft" rows={3} />\n<Textarea isInvalid defaultValue="Too short" />\n<Textarea disabled />`, () => (
      <div className="stack">
        <Textarea variant="soft" rows={3} placeholder="Soft" />
        <Textarea isInvalid defaultValue="Too short" />
        <Textarea disabled placeholder="Disabled" />
      </div>
    )),
  ],
  select: [
    ex("Sizes and states", `<Select size="sm" placeholder="Pick one">…</Select>\n<Select isInvalid>…</Select>`, () => (
      <div className="stack">
        {(["sm", "md", "lg"] as const).map((s) => (
          <Select key={s} size={s} placeholder={`size="${s}"`} defaultValue="" aria-label={s}>
            <option>One</option>
            <option>Two</option>
          </Select>
        ))}
        <Select isInvalid aria-label="Invalid">
          <option>Invalid</option>
        </Select>
        <Select disabled aria-label="Disabled">
          <option>Disabled</option>
        </Select>
      </div>
    )),
  ],
  dropdown: [
    ex("Subtitles and disabled options", `<Dropdown options={[{ value: "pro", label: "Pro", subtitle: "Timelines" }, { value: "ent", label: "Enterprise", disabled: true }]} />`, () => <RichDropdown />),
    ex("Async search (loadOptions)", `<Dropdown loadOptions={(q) => fetch("/api/cities?q=" + q).then((r) => r.json())} autocomplete noResults="No city found" />`, () => <AsyncDropdown />),
  ],
  checkbox: [
    ex("Sizes and intents", `<Checkbox size="lg" intent="success" label="Large" defaultChecked />`, () => (
      <div className="stack">
        <div className="row">
          {SIZES.map((s) => (
            <Checkbox key={s} size={s} label={s} defaultChecked />
          ))}
        </div>
        <div className="row">
          {INTENTS.map((i) => (
            <Checkbox key={i} intent={i} label={i} defaultChecked />
          ))}
        </div>
      </div>
    )),
    ex("Label first, invalid, disabled", `<Checkbox label="Label first" labelPlacement="start" />\n<Checkbox isInvalid label="Required" />\n<Checkbox disabled label="Disabled" />`, () => (
      <div className="row">
        <Checkbox label="Label first" labelPlacement="start" />
        <Checkbox isInvalid label="Required" />
        <Checkbox disabled label="Disabled" />
        <Checkbox disabled defaultChecked label="Disabled, on" />
      </div>
    )),
  ],
  radio: [ex("Box style, vertical", `<RadioGroup orientation="vertical" value={v} onChange={setV}>\n  <Radio type="box" value="monthly" title="Monthly" subtitle="Pay every month" />\n</RadioGroup>`, () => <RadioBoxes />)],
  switch: [
    ex("Label first, gray track, disabled", `<Switch label="Dark mode" labelPlacement="start" trackColor="gray" />\n<Switch disabled checked label="Disabled" />`, () => (
      <div className="stack">
        <Switch label="Label first" labelPlacement="start" checked onChange={() => {}} />
        <Switch label="Gray track" trackColor="gray" checked onChange={() => {}} />
        <Switch label="Disabled" disabled checked onChange={() => {}} />
      </div>
    )),
  ],
  "form-field": [
    ex("Sizes and disabled", `<FormField label="Small" size="sm"><Input size="sm" /></FormField>\n<FormField label="Disabled" disabled><Input disabled /></FormField>`, () => (
      <div className="stack">
        <FormField label="Small field" size="sm" htmlFor="ff-sm">
          <Input id="ff-sm" size="sm" />
        </FormField>
        <FormField label="Disabled field" disabled htmlFor="ff-dis" helperText="Not editable">
          <Input id="ff-dis" disabled />
        </FormField>
      </div>
    )),
  ],
  label: [
    ex("Sizes and disabled", `<Label size="lg">Large</Label>\n<Label disabled>Disabled</Label>`, () => (
      <div className="row">
        {SIZES.map((s) => (
          <Label key={s} size={s}>
            {s}
          </Label>
        ))}
        <Label disabled>Disabled</Label>
      </div>
    )),
  ],
  tag: [
    ex("Sizes, selected, disabled", `<Tag size="lg" label="Large" />\n<Tag isSelected label="Selected" />\n<Tag isDisabled label="Disabled" />`, () => (
      <div className="row">
        {SIZES.map((s) => (
          <Tag key={s} size={s} label={s} intent="primary" />
        ))}
        <Tag isSelected label="Selected" intent="primary" variant="outlined" />
        <Tag isDisabled label="Disabled" />
        <Tag leadingIcon={<Plus />} label="With icon" intent="success" />
      </div>
    )),
  ],
  chip: [
    ex("Filled, sizes, radius", `<Chip variant="filled" label="Filled" />\n<Chip size="lg" borderRadius="md" label="Large" />`, () => (
      <div className="stack">
        <div className="row">
          {INTENTS.map((i) => (
            <Chip key={i} variant="filled" intent={i} label={i} />
          ))}
        </div>
        <div className="row">
          {SIZES.map((s) => (
            <Chip key={s} size={s} label={s} variant="outlined" intent="primary" />
          ))}
          <Chip label="radius md" borderRadius="md" variant="outlined" />
          <Chip label="Disabled" isDisabled />
        </div>
      </div>
    )),
  ],
  pill: [
    ex("Sizes and removable", `<Pill size="lg" label="Large" />\n<Pill label="Filter" onRemove={remove} />`, () => (
      <div className="row">
        {SIZES.map((s) => (
          <Pill key={s} size={s} label={s} intent="info" variant="subtle" />
        ))}
        <Pill label="Removable" intent="primary" variant="outlined" onRemove={() => {}} />
      </div>
    )),
  ],
  shimmer: [
    ex("Shapes", `<Shimmer shape="rounded" />\n<Shimmer shape="pill" />\n<Shimmer shape="circle" />`, () => (
      <div className="row">
        <Shimmer shape="rounded" width="8rem" height="3rem" />
        <Shimmer shape="pill" width="8rem" height="1.5rem" />
        <Shimmer shape="circle" width="3rem" height="3rem" />
      </div>
    )),
  ],
  calendar: [ex("Week numbers, limits, borderless", `<Calendar showWeekNumbers minDate={today} isDateDisabled={(d) => d.getDay() === 0} isBorderless intent="success" />`, () => <CalendarLimits />)],
  "date-picker": [
    ex("Range with presets", `<DatePicker isRange rangeStart={start} rangeEnd={end} onRangeChange={setRange} presets={DEFAULT_RANGE_PRESETS} />`, () => <DateRangeExample />),
    ex("Min, max and disabled days", `<DatePicker minDate={today} maxDate={inTwoMonths} isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6} />`, () => <LimitedDateExample />),
  ],
  "time-picker": [
    ex("Range", `<TimePicker isRange rangeStart={start} rangeEnd={end} onRangeChange={setRange} minuteStep={30} />`, () => <TimeRangeExample />),
    ex("12-hour with seconds and limits", `<TimePicker format="12h" showSeconds minTime={{ hours: 8, minutes: 0 }} maxTime={{ hours: 20, minutes: 0 }} />`, () => <TwelveHourExample />),
  ],
  "time-selector": [ex("24-hour with seconds", `<TimeSelector format="24h" showSeconds />`, () => <TimeSelector format="24h" showSeconds height={220} />)],
  popover: [ex("Placements", `<Popover triggerRef={ref} isOpen={open} placement="top" offset={8}>…</Popover>`, () => <PopoverPlacements />)],
  modal: [ex("Every placement", `<Modal placement="left" | "top" | "bottom" | "fullscreen" … />`, () => <ModalPlacements />)],
  table: [
    ex("Sorting and row selection", `<Table columns={columns} dataSource={rows} rowKey="id"\n  sortState={sort} onSortChange={setSort}\n  rowSelection={{ type: "checkbox", selectedRowKeys, onChange: setSelected }} />\n// column: { key: "age", sorter: (a, b) => a.age - b.age }`, () => <SortSelectTable />),
    ex("Expandable rows (accordion)", `<Table expandable={{ expandedRowRender: (row) => <p>…</p>, accordion: true }} … />`, () => <ExpandableTable />),
    ex("Loading (ghost rows), striped, compact", `<Table isGhost={loading} ghostRowsCount={3} striped compact … />`, () => <LoadingTable />),
  ],
  "list-item": [ex("Checkbox selection and disabled", `<ListItem title="Email" selection={{ type: "checkbox", checked, onChange: setChecked }} selectionPosition="right" />`, () => <SelectableItems />)],
  "list-group": [ex("Checkbox selection with footer", `<ListGroup selection="checkbox" values={values} onValuesChange={setValues} footer="2 selected">…</ListGroup>`, () => <CheckboxGroup />)],
  stepper: [ex("Vertical with statuses", `<Stepper orientation="vertical" showStatus steps={[{ label: "Shipped", status: "completed" }, …]} />`, () => <VerticalStepper />)],
};

export const COMPONENTS_FOR: Record<string, string[]> = {
  modal: ["Modal", "ModalHeader", "ModalFooter"],
  radio: ["Radio", "RadioGroup"],
  "ex-table": ["ExTable", "TableHeader", "TableBody", "TableRow", "TableHeaderCell", "TableCell", "TableRowLabel"],
  utilities: [],
};

export const EXTRA_DOCS: ComponentDoc[] = [
  {
    slug: "ex-table",
    name: "ExTable",
    category: "Data display",
    description: "The building blocks behind Table, for full control: ExTable, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell and TableRowLabel.",
    examples: [
      ex(
        "Composed table with row labels and cell details",
        `<ExTable bordered rounded striped>\n  <TableHeader>\n    <TableRow>\n      <TableHeaderCell>Plan</TableHeaderCell>\n      <TableHeaderCell align="right">Price</TableHeaderCell>\n    </TableRow>\n  </TableHeader>\n  <TableBody>\n    <TableRow>\n      <TableRowLabel>Free</TableRowLabel>\n      <TableCell align="right">$0</TableCell>\n    </TableRow>\n  </TableBody>\n</ExTable>`,
        () => (
          <ExTable bordered rounded striped hoverable>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Plan</TableHeaderCell>
                <TableHeaderCell>Includes</TableHeaderCell>
                <TableHeaderCell align="right">Price</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableRowLabel>Free</TableRowLabel>
                <TableCell title="All views" subtitle="Day to year, lists" />
                <TableCell align="right">$0</TableCell>
              </TableRow>
              <TableRow selected>
                <TableRowLabel>Pro</TableRowLabel>
                <TableCell title="Resources" subtitle="Timelines, columns, 48 h days" />
                <TableCell align="right">Contact us</TableCell>
              </TableRow>
              <TableRow disabled>
                <TableRowLabel>Legacy</TableRowLabel>
                <TableCell>No longer sold</TableCell>
                <TableCell align="right">–</TableCell>
              </TableRow>
            </TableBody>
          </ExTable>
        ),
      ),
    ],
  },
  {
    slug: "utilities",
    name: "Helpers & hooks",
    category: "Utilities",
    description: "Functions and hooks exported next to the components: cn() for class names, getCSSVar / setCSSVar / tokenVar for tokens at runtime, useRadioGroupContext and useDropdownPosition for your own components, and the DatePicker presets.",
    examples: [
      ex("Class names and tokens at runtime", `import { cn, getCSSVar, setCSSVar, tokenVar } from "@tantuui/react";\n\ncn("btn", isActive && "is-active");          // "btn is-active"\ngetCSSVar("--tui-color-primary-default");     // "#7c3aed"\nsetCSSVar("--tui-color-primary-default", "#0d9488"); // theme at runtime\ntokenVar("--tui-spacing-4");                  // "var(--tui-spacing-4)"`, () => <UtilitiesDemo />),
      ex(
        "Hooks for your own components",
        `// Inside a custom radio rendered in <RadioGroup>
const group = useRadioGroupContext();   // { name, value, onChange, size, isInvalid, disabled } or undefined

// Position your own floating menu next to a trigger
const { styles, resolvedPlacement, update } = useDropdownPosition(triggerRef, menuRef, { isOpen, placement: "bottom-start", offset: 4 });
<div ref={menuRef} style={styles}>…</div>

// Ready-made DatePicker presets
<DatePicker isRange presets={DEFAULT_RANGE_PRESETS} />
<DatePicker presets={DEFAULT_SINGLE_PRESETS} />`,
        () => (
          <Text as="p" size="sm" color="secondary">
            See the code: these hooks are for building your own components on top of TantuUI.
          </Text>
        ),
      ),
    ],
  },
];
