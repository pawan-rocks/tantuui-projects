// Docs for every @tantuui/react component: a short description, live examples with their code,
// and the main props. The component pages and the side nav are built from this list.
import {
  Box,
  Button,
  Calendar,
  Checkbox,
  Chip,
  DatePicker,
  Dropdown,
  FormField,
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
  Shimmer,
  Stepper,
  Switch,
  Table,
  Tag,
  Text,
  Textarea,
  TimePicker,
  TimeSelector,
  type TableColumn,
} from "@tantuui/react";
import { useRef, useState, type ReactNode } from "react";
import { Card } from "../../components";
import { COMPONENTS_FOR, EXTRA_DOCS, EXTRA_EXAMPLES } from "./componentExtras";

export interface Example {
  title: string;
  code: string;
  render: () => ReactNode;
}
export interface ComponentDoc {
  slug: string;
  name: string;
  category: "Actions" | "Typography & layout" | "Form" | "Selection" | "Date & time" | "Feedback" | "Overlay" | "Data display" | "Utilities";
  description: string;
  examples: Example[];
  /** Components whose props are listed on the page (default: the one named like the page) */
  components?: string[];
}

const INTENTS = ["primary", "success", "warning", "danger", "info"] as const;
const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
const fmtTime = (t: { hours: number; minutes: number } | null) => (t ? `${String(t.hours).padStart(2, "0")}:${String(t.minutes).padStart(2, "0")}` : "none");

// ---------- small stateful examples ----------
function SwitchExample() {
  const [on, setOn] = useState(true);
  return <Switch checked={on} onChange={setOn} intent="success" label={on ? "Notifications on" : "Notifications off"} />;
}
function CheckboxExample() {
  const [items, setItems] = useState([true, false, true]);
  const all = items.every(Boolean);
  const some = items.some(Boolean) && !all;
  return (
    <div className="stack">
      <Checkbox label="Select all" checked={all} indeterminate={some} onChange={() => setItems(items.map(() => !all))} />
      {["Email", "SMS", "Push"].map((l, i) => (
        <Checkbox key={l} label={l} checked={items[i]} onChange={() => setItems(items.map((v, k) => (k === i ? !v : v)))} intent="primary" />
      ))}
    </div>
  );
}
function RadioExample() {
  const [v, setV] = useState("week");
  return (
    <RadioGroup name="view" value={v} onChange={setV} orientation="horizontal">
      <Radio value="day" label="Day" />
      <Radio value="week" label="Week" />
      <Radio value="month" label="Month" />
    </RadioGroup>
  );
}
function DropdownExample({ multiple }: { multiple?: boolean }) {
  const options = ["React", "Vue", "Angular", "Svelte", "Solid"].map((l) => ({ value: l.toLowerCase(), label: l }));
  const [value, setValue] = useState<string | null>("react");
  const [values, setValues] = useState<string[]>(["react", "vue"]);
  return multiple ? (
    <Dropdown options={options} multiple values={values} onValuesChange={setValues} placeholder="Pick frameworks" autocomplete clearable />
  ) : (
    <Dropdown options={options} value={value} onChange={setValue} placeholder="Pick a framework" autocomplete clearable />
  );
}
function OtpExample() {
  const [done, setDone] = useState("");
  return (
    <div className="stack">
      <InputOtp length={6} onComplete={setDone} inputMode="numeric" />
      <Text as="span" size="sm" color="secondary">
        {done ? `Completed: ${done}` : "Type 6 digits"}
      </Text>
    </div>
  );
}
function CalendarExample({ range }: { range?: boolean }) {
  const [day, setDay] = useState<Date | null>(new Date());
  const [start, setStart] = useState<Date | null>(null);
  const [end, setEnd] = useState<Date | null>(null);
  const pick = (d: Date) => {
    if (!range) return setDay(d);
    if (!start || end) {
      setStart(d);
      setEnd(null);
    } else if (d < start) {
      setEnd(start);
      setStart(d);
    } else setEnd(d);
  };
  return <Calendar value={range ? null : day} isRange={range} rangeStart={start} rangeEnd={end} onSelect={pick} weekStartsOn={1} />;
}
function DatePickerExample({ time }: { time?: boolean }) {
  const [d, setD] = useState<Date | null>(null);
  return <DatePicker value={d} onChange={setD} placeholder={time ? "Date and time" : "Pick a date"} showTime={time} isClearable />;
}
function TimePickerExample() {
  const [t, setT] = useState<{ hours: number; minutes: number } | null>({ hours: 9, minutes: 30 });
  return (
    <div className="stack">
      <TimePicker value={t} onChange={setT} format="24h" minuteStep={15} isClearable />
      <Text as="span" size="sm" color="secondary">
        Selected: {fmtTime(t)}
      </Text>
    </div>
  );
}
function TimeSelectorExample() {
  const [t, setT] = useState({ hours: 14, minutes: 0 });
  return (
    <div className="stack">
      <TimeSelector value={t} onChange={setT} format="12h" minuteStep={5} height={220} />
      <Text as="span" size="sm" color="secondary">
        Selected: {fmtTime(t)}
      </Text>
    </div>
  );
}
function PopoverExample() {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button ref={ref} variant="outline" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        Show details
      </Button>
      <Popover triggerRef={ref} isOpen={open} onClose={() => setOpen(false)} placement="bottom-start">
        <Card p="4" rounded="lg" shadow="lg" className="popover-card">
          <Text as="strong" size="sm" weight="semibold">
            Popover
          </Text>
          <Text as="p" size="sm" color="secondary">
            Positioned next to its trigger. Closes on outside click and Escape.
          </Text>
        </Card>
      </Popover>
    </>
  );
}
function ModalExample({ placement }: { placement: "center" | "right" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button intent="primary" onClick={() => setOpen(true)}>
        Open {placement === "right" ? "drawer" : "modal"}
      </Button>
      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        placement={placement}
        size="sm"
        header={<ModalHeader title={placement === "right" ? "Filters" : "Delete project?"} subtitle={placement === "right" ? "Narrow the list" : "This cannot be undone"} onClose={() => setOpen(false)} />}
        footer={
          <ModalFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button intent={placement === "right" ? "primary" : "danger"} onClick={() => setOpen(false)}>
              {placement === "right" ? "Apply" : "Delete"}
            </Button>
          </ModalFooter>
        }
      >
        <Text as="p" size="sm" color="secondary">
          {placement === "right" ? "Drawers use the same Modal with placement=\"right\"." : "The project and its files will be removed."}
        </Text>
      </Modal>
    </>
  );
}
function StepperExample() {
  const [step, setStep] = useState(1);
  const steps = ["Account", "Profile", "Billing", "Done"].map((label, i) => ({ id: label, label, sublabel: `Step ${i + 1}`, status: (i < step ? "completed" : i === step ? "in-progress" : "pending") as "completed" | "in-progress" | "pending" }));
  return (
    <div className="stack">
      <Stepper steps={steps} activeStep={step} onStepChange={setStep} intent="primary" />
      <div className="row">
        <Button size="sm" variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          Back
        </Button>
        <Button size="sm" intent="primary" disabled={step === steps.length - 1} onClick={() => setStep((s) => s + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
function ListGroupExample() {
  const [v, setV] = useState("pro");
  return (
    <ListGroup header="Plan" bordered rounded separators selection="radio" value={v} onValueChange={setV}>
      <ListItem value="free" title="Free" subtitle="All calendar views" />
      <ListItem value="pro" title="Pro" subtitle="Timelines and resources" />
      <ListItem value="team" title="Team" subtitle="Pro for 10 developers" />
    </ListGroup>
  );
}
function ChipExample() {
  const [chips, setChips] = useState(["Design", "React", "Tokens"]);
  const [selected, setSelected] = useState("React");
  return (
    <div className="row">
      {chips.map((c) => (
        <Chip key={c} label={c} variant="outlined" intent="primary" isSelected={selected === c} onClick={() => setSelected(c)} onRemove={() => setChips((l) => l.filter((x) => x !== c))} />
      ))}
      {chips.length < 3 && (
        <Button size="xs" variant="plain" onClick={() => setChips(["Design", "React", "Tokens"])}>
          Reset
        </Button>
      )}
    </div>
  );
}
function ButtonLoadingExample() {
  const [loading, setLoading] = useState(false);
  return (
    <Button intent="primary" loading={loading} onClick={() => (setLoading(true), setTimeout(() => setLoading(false), 1500))}>
      {loading ? "Saving" : "Save changes"}
    </Button>
  );
}

interface Row {
  id: string;
  name: string;
  role: string;
  status: "Active" | "Invited" | "Paused";
}
const ROWS: Row[] = [
  { id: "1", name: "Mira Shah", role: "Designer", status: "Active" },
  { id: "2", name: "Leo Park", role: "Developer", status: "Invited" },
  { id: "3", name: "Ana Ruiz", role: "Manager", status: "Active" },
  { id: "4", name: "Tomas Berg", role: "Developer", status: "Paused" },
];
const COLUMNS: TableColumn<Row>[] = [
  { key: "name", title: "Name", dataIndex: "name" },
  { key: "role", title: "Role", dataIndex: "role" },
  { key: "status", title: "Status", dataIndex: "status", render: (v: Row["status"]) => <Pill size="xs" variant="subtle" intent={v === "Active" ? "success" : v === "Invited" ? "info" : "default"} label={v} /> },
];

// ---------- the docs ----------
const BASE_DOCS: ComponentDoc[] = [
  {
    slug: "button",
    name: "Button",
    category: "Actions",
    description: "Runs an action. Four variants, every intent and size, a loading state, icons and an icon-only form.",
    examples: [
      {
        title: "Variants and intents",
        code: `<Button variant="solid" intent="primary">Primary</Button>\n<Button variant="outline" intent="danger">Danger</Button>\n<Button variant="soft" intent="success">Soft</Button>\n<Button variant="plain" intent="info">Plain</Button>`,
        render: () => (
          <div className="stack">
            {(["solid", "outline", "soft", "plain"] as const).map((v) => (
              <div key={v} className="row">
                {INTENTS.map((i) => (
                  <Button key={i} variant={v} intent={i}>
                    {i}
                  </Button>
                ))}
              </div>
            ))}
          </div>
        ),
      },
      {
        title: "Sizes",
        code: SIZES.map((s) => `<Button size="${s}">Size ${s}</Button>`).join("\n"),
        render: () => (
          <div className="row">
            {SIZES.map((s) => (
              <Button key={s} size={s} intent="primary">
                Size {s}
              </Button>
            ))}
          </div>
        ),
      },
      { title: "Loading", code: `<Button intent="primary" loading={saving}>Save changes</Button>`, render: () => <ButtonLoadingExample /> },
      {
        title: "Disabled, full width, ghost",
        code: `<Button disabled>Disabled</Button>\n<Button fullWidth intent="primary">Full width</Button>\n<Button isGhost>Loading layout</Button>`,
        render: () => (
          <div className="stack">
            <div className="row">
              <Button disabled>Disabled</Button>
              <Button isGhost>Ghost</Button>
            </div>
            <Button fullWidth intent="primary">
              Full width
            </Button>
          </div>
        ),
      },
    ],
  },
  {
    slug: "text",
    name: "Text",
    category: "Typography & layout",
    description: "Typography with token sizes, weights and colors. Renders any text tag and can truncate.",
    examples: [
      {
        title: "Sizes",
        code: `<Text as="h1" size="4xl" weight="bold">Heading</Text>\n<Text size="md">Body text</Text>\n<Text size="xs" color="tertiary">Caption</Text>`,
        render: () => (
          <div className="stack">
            {(["4xl", "2xl", "xl", "lg", "md", "sm", "xs"] as const).map((s) => (
              <Text key={s} as="p" size={s} weight={s.includes("xl") ? "bold" : "normal"}>
                {s}: The quick brown fox
              </Text>
            ))}
          </div>
        ),
      },
      {
        title: "Colors and truncation",
        code: `<Text color="success">Saved</Text>\n<Text color="danger">Failed</Text>\n<Text truncate={1}>A very long line ...</Text>`,
        render: () => (
          <div className="stack">
            <div className="row">
              {(["primary", "secondary", "tertiary", "success", "warning", "danger", "info"] as const).map((c) => (
                <Text key={c} as="span" color={c} weight="medium">
                  {c}
                </Text>
              ))}
            </div>
            <div className="narrow">
              <Text as="p" truncate={1}>
                A very long line of text that does not fit in the box and ends with an ellipsis instead of wrapping.
              </Text>
            </div>
          </div>
        ),
      },
    ],
  },
  {
    slug: "box",
    name: "Box",
    category: "Typography & layout",
    description: "A layout container. Spacing, flex and grid, radius and shadow, all from tokens.",
    examples: [
      {
        title: "Flex row with gap",
        code: `<Box display="flex" gap="3" p="4" rounded="lg" shadow="sm">\n  <Box p="3" rounded="md" bg="var(--tui-color-primary-subtle)">One</Box>\n  ...\n</Box>`,
        render: () => (
          <Box display="flex" gap="3" p="4" rounded="lg" shadow="sm" className="box-demo">
            {["One", "Two", "Three"].map((t) => (
              <Box key={t} p="3" rounded="md" bg="var(--tui-color-primary-subtle)" color="var(--tui-color-primary-active)">
                {t}
              </Box>
            ))}
          </Box>
        ),
      },
      {
        title: "Column, centered",
        code: `<Box display="flex" direction="column" align="center" gap="2" p="6" rounded="xl" shadow="md">...</Box>`,
        render: () => (
          <Box display="flex" direction="column" align="center" gap="2" p="6" rounded="xl" shadow="md" className="box-demo">
            <Text as="strong" size="lg" weight="semibold">
              Centered card
            </Text>
            <Text as="span" size="sm" color="secondary">
              p="6" rounded="xl" shadow="md"
            </Text>
          </Box>
        ),
      },
    ],
  },
  {
    slug: "link-text",
    name: "LinkText",
    category: "Typography & layout",
    description: "A styled link (or span) with color variants and token type sizes.",
    examples: [
      {
        title: "Variants",
        code: `<LinkText href="/docs" variant="primary">Read the docs</LinkText>\n<LinkText variant="blue" noHoverUnderline>No underline</LinkText>`,
        render: () => (
          <div className="row">
            {(["primary", "secondary", "tertiary", "blue", "black"] as const).map((v) => (
              <LinkText key={v} href="/products/react/components/link-text" variant={v}>
                {v} link
              </LinkText>
            ))}
          </div>
        ),
      },
    ],
  },
  {
    slug: "input",
    name: "Input",
    category: "Form",
    description: "Text input with three variants, intents, icons, prefix and suffix, and a clear button.",
    examples: [
      {
        title: "Variants",
        code: `<Input placeholder="Outline" variant="outline" />\n<Input placeholder="Soft" variant="soft" />\n<Input placeholder="Plain" variant="plain" />`,
        render: () => (
          <div className="stack">
            {(["outline", "soft", "plain"] as const).map((v) => (
              <Input key={v} variant={v} placeholder={`${v} input`} />
            ))}
          </div>
        ),
      },
      {
        title: "Prefix, suffix, clearable, invalid",
        code: `<Input prefix="https://" suffix=".com" />\n<Input clearable defaultValue="Clear me" />\n<Input isInvalid defaultValue="wrong@" />`,
        render: () => (
          <div className="stack">
            <Input prefix="https://" suffix=".com" placeholder="your-site" />
            <Input clearable defaultValue="Clear me" />
            <Input isInvalid defaultValue="wrong@" />
            <Input disabled placeholder="Disabled" />
          </div>
        ),
      },
    ],
  },
  {
    slug: "input-otp",
    name: "InputOtp",
    category: "Form",
    description: "One-time-password input: one box per character, paste support, auto-advance.",
    examples: [{ title: "Six digits", code: `<InputOtp length={6} inputMode="numeric" onComplete={(code) => verify(code)} />`, render: () => <OtpExample /> }],
  },
  {
    slug: "textarea",
    name: "Textarea",
    category: "Form",
    description: "Multi-line text with auto-resize and a character count.",
    examples: [
      {
        title: "Auto-resize with a count",
        code: `<Textarea autoResize maxRows={6} maxLength={280} characterCount />`,
        render: () => <Textarea autoResize maxRows={6} maxLength={280} characterCount placeholder="Write something…" />,
      },
    ],
  },
  {
    slug: "select",
    name: "Select",
    category: "Form",
    description: "A styled native <select>: best on phones and for short lists.",
    examples: [
      {
        title: "Variants",
        code: `<Select variant="outline">\n  <option>Designer</option>\n  <option>Developer</option>\n</Select>`,
        render: () => (
          <div className="stack">
            {(["outline", "soft", "plain"] as const).map((v) => (
              <Select key={v} variant={v} defaultValue="Developer" aria-label={`${v} select`}>
                <option>Designer</option>
                <option>Developer</option>
                <option>Manager</option>
              </Select>
            ))}
          </div>
        ),
      },
    ],
  },
  {
    slug: "dropdown",
    name: "Dropdown",
    category: "Selection",
    description: "A searchable dropdown for one or many values, with async loading, custom options and tags.",
    examples: [
      { title: "Single, searchable", code: `<Dropdown options={options} value={value} onChange={setValue} autocomplete clearable />`, render: () => <DropdownExample /> },
      { title: "Multiple", code: `<Dropdown options={options} multiple values={values} onValuesChange={setValues} />`, render: () => <DropdownExample multiple /> },
    ],
  },
  {
    slug: "checkbox",
    name: "Checkbox",
    category: "Selection",
    description: "Checkbox with label, indeterminate state and a box style with title and subtitle.",
    examples: [
      { title: "Select all (indeterminate)", code: `<Checkbox label="Select all" checked={all} indeterminate={some} onChange={toggleAll} />`, render: () => <CheckboxExample /> },
      {
        title: "Box style",
        code: `<Checkbox type="box" title="Pro" subtitle="Timelines and resources" defaultChecked />`,
        render: () => (
          <div className="row">
            <Checkbox type="box" title="Free" subtitle="All calendar views" />
            <Checkbox type="box" title="Pro" subtitle="Timelines and resources" defaultChecked intent="primary" />
          </div>
        ),
      },
    ],
  },
  {
    slug: "radio",
    name: "Radio",
    category: "Selection",
    description: "Radio buttons inside a RadioGroup that holds the value.",
    examples: [
      {
        title: "Group",
        code: `<RadioGroup name="view" value={view} onChange={setView} orientation="horizontal">\n  <Radio value="day" label="Day" />\n  <Radio value="week" label="Week" />\n</RadioGroup>`,
        render: () => <RadioExample />,
      },
    ],
  },
  {
    slug: "switch",
    name: "Switch",
    category: "Selection",
    description: "An on/off toggle with a label, for settings that apply at once.",
    examples: [
      { title: "Controlled", code: `<Switch checked={on} onChange={setOn} intent="success" label="Notifications" />`, render: () => <SwitchExample /> },
      {
        title: "Intents and sizes",
        code: `<Switch checked intent="danger" size="lg" />`,
        render: () => (
          <div className="row">
            {INTENTS.map((i, k) => (
              <Switch key={i} checked intent={i} size={SIZES[k]} label={i} onChange={() => {}} />
            ))}
          </div>
        ),
      },
    ],
  },
  {
    slug: "form-field",
    name: "FormField",
    category: "Form",
    description: "Label, helper and error text around any input, wired up for screen readers.",
    examples: [
      {
        title: "Helper and error text",
        code: `<FormField label="Email" required helperText="We never share it" htmlFor="email">\n  <Input id="email" type="email" />\n</FormField>`,
        render: () => (
          <div className="stack">
            <FormField label="Email" required helperText="We never share it" htmlFor="ff-email">
              <Input id="ff-email" type="email" placeholder="you@company.com" />
            </FormField>
            <FormField label="Password" errorText="At least 8 characters" htmlFor="ff-pass">
              <Input id="ff-pass" type="password" isInvalid defaultValue="short" />
            </FormField>
          </div>
        ),
      },
    ],
  },
  {
    slug: "label",
    name: "Label",
    category: "Form",
    description: "A form label with a required marker.",
    examples: [{ title: "Required", code: `<Label htmlFor="name" required>Name</Label>`, render: () => <Label required>Full name</Label> }],
  },
  {
    slug: "tag",
    name: "Tag",
    category: "Data display",
    description: "A label for categories and statuses; filled or outlined, removable.",
    examples: [
      {
        title: "Filled and outlined",
        code: `<Tag label="Design" intent="primary" />\n<Tag label="Draft" variant="outlined" onRemove={remove} />`,
        render: () => (
          <div className="stack">
            <div className="row">
              {INTENTS.map((i) => (
                <Tag key={i} label={i} intent={i} />
              ))}
            </div>
            <div className="row">
              {INTENTS.map((i) => (
                <Tag key={i} label={i} intent={i} variant="outlined" borderRadius="full" onRemove={() => {}} />
              ))}
            </div>
          </div>
        ),
      },
    ],
  },
  {
    slug: "chip",
    name: "Chip",
    category: "Selection",
    description: "An interactive chip: select it, remove it, use it as a filter.",
    examples: [{ title: "Select and remove", code: `<Chip label="React" isSelected={selected} onClick={select} onRemove={remove} />`, render: () => <ChipExample /> }],
  },
  {
    slug: "pill",
    name: "Pill",
    category: "Data display",
    description: "A small status indicator: solid, subtle or outlined.",
    examples: [
      {
        title: "Variants",
        code: `<Pill label="Live" intent="success" variant="subtle" />`,
        render: () => (
          <div className="stack">
            {(["solid", "subtle", "outlined"] as const).map((v) => (
              <div key={v} className="row">
                {INTENTS.map((i) => (
                  <Pill key={i} label={i} intent={i} variant={v} />
                ))}
              </div>
            ))}
          </div>
        ),
      },
    ],
  },
  {
    slug: "shimmer",
    name: "Shimmer",
    category: "Feedback",
    description: "A skeleton placeholder while content loads. Most components also have isGhost.",
    examples: [
      {
        title: "Card skeleton",
        code: `<Shimmer shape="circle" width="3rem" height="3rem" />\n<Shimmer width="60%" height="1rem" />`,
        render: () => (
          <div className="row skeleton">
            <Shimmer shape="circle" width="3rem" height="3rem" />
            <div className="stack grow">
              <Shimmer width="60%" height="1rem" />
              <Shimmer width="90%" height="0.75rem" />
              <Shimmer width="40%" height="0.75rem" />
            </div>
          </div>
        ),
      },
    ],
  },
  {
    slug: "calendar",
    name: "Calendar",
    category: "Date & time",
    description: "An inline month calendar for picking a day or a range. For full scheduling, see TantuUI Calendar.",
    examples: [
      { title: "Single day", code: `<Calendar value={day} onSelect={setDay} weekStartsOn={1} />`, render: () => <CalendarExample /> },
      { title: "Range", code: `<Calendar isRange rangeStart={start} rangeEnd={end} onSelect={pick} />`, render: () => <CalendarExample range /> },
    ],
  },
  {
    slug: "date-picker",
    name: "DatePicker",
    category: "Date & time",
    description: "A date input with a popup calendar, presets, ranges and an optional time.",
    examples: [
      { title: "Date", code: `<DatePicker value={date} onChange={setDate} isClearable />`, render: () => <DatePickerExample /> },
      { title: "Date and time", code: `<DatePicker value={date} onChange={setDate} showTime />`, render: () => <DatePickerExample time /> },
    ],
  },
  {
    slug: "time-picker",
    name: "TimePicker",
    category: "Date & time",
    description: "A time input with a popup list of hours and minutes.",
    examples: [{ title: "24-hour, 15-minute steps", code: `<TimePicker value={time} onChange={setTime} format="24h" minuteStep={15} />`, render: () => <TimePickerExample /> }],
  },
  {
    slug: "time-selector",
    name: "TimeSelector",
    category: "Date & time",
    description: "An inline time selector with scrolling columns.",
    examples: [{ title: "12-hour, 5-minute steps", code: `<TimeSelector value={time} onChange={setTime} format="12h" minuteStep={5} />`, render: () => <TimeSelectorExample /> }],
  },
  {
    slug: "popover",
    name: "Popover",
    category: "Overlay",
    description: "Floating content positioned next to a trigger element.",
    examples: [{ title: "Anchored to a button", code: `<Button ref={ref} onClick={toggle}>Show</Button>\n<Popover triggerRef={ref} isOpen={open} onClose={close} placement="bottom-start">…</Popover>`, render: () => <PopoverExample /> }],
  },
  {
    slug: "modal",
    name: "Modal",
    category: "Overlay",
    description: "A dialog or drawer: center, left, right, top, bottom or fullscreen, with header and footer.",
    examples: [
      { title: "Confirm dialog", code: `<Modal isOpen={open} onClose={close} header={<ModalHeader title="Delete?" onClose={close} />} footer={<ModalFooter>…</ModalFooter>}>…</Modal>`, render: () => <ModalExample placement="center" /> },
      { title: "Side drawer", code: `<Modal placement="right" isOpen={open} onClose={close}>…</Modal>`, render: () => <ModalExample placement="right" /> },
    ],
  },
  {
    slug: "table",
    name: "Table",
    category: "Data display",
    description: "A data table with columns, custom cells, sorting, selection, sticky header and scrolling.",
    examples: [
      {
        title: "Striped and hoverable",
        code: `const columns = [\n  { key: "name", title: "Name", dataIndex: "name" },\n  { key: "status", title: "Status", dataIndex: "status", render: (v) => <Pill label={v} /> },\n];\n<Table columns={columns} dataSource={rows} rowKey="id" striped hoverable />`,
        render: () => <Table<Row> columns={COLUMNS} dataSource={ROWS} rowKey="id" striped hoverable bordered rounded />,
      },
    ],
  },
  {
    slug: "list-item",
    name: "ListItem",
    category: "Data display",
    description: "A row with title, subtitle, icons, a right section and selection.",
    examples: [
      {
        title: "Rows",
        code: `<ListItem title="Mira Shah" subtitle="Designer" rightSection={<Pill label="Admin" />} hoverable bordered />`,
        render: () => (
          <div className="stack">
            <ListItem title="Mira Shah" subtitle="Designer" rightSection={<Pill size="xs" variant="subtle" intent="primary" label="Admin" />} hoverable bordered />
            <ListItem title="Leo Park" subtitle="Developer" rightSection={<Button size="xs" variant="outline">Invite</Button>} hoverable bordered />
          </div>
        ),
      },
    ],
  },
  {
    slug: "list-group",
    name: "ListGroup",
    category: "Data display",
    description: "A list of ListItems with a header, separators, and radio or checkbox selection.",
    examples: [{ title: "Radio selection", code: `<ListGroup header="Plan" selection="radio" value={plan} onValueChange={setPlan} bordered rounded separators>\n  <ListItem value="free" title="Free" />\n  …\n</ListGroup>`, render: () => <ListGroupExample /> }],
  },
  {
    slug: "stepper",
    name: "Stepper",
    category: "Feedback",
    description: "Progress through steps, horizontal or vertical, with statuses.",
    examples: [{ title: "Wizard", code: `<Stepper steps={steps} activeStep={step} onStepChange={setStep} />`, render: () => <StepperExample /> }],
  },
];

/** All docs: the base examples, plus the extra examples, plus the extra pages */
export const COMPONENT_DOCS: ComponentDoc[] = [...BASE_DOCS, ...EXTRA_DOCS].map((d) => ({
  ...d,
  examples: [...d.examples, ...(EXTRA_EXAMPLES[d.slug] ?? [])],
  components: COMPONENTS_FOR[d.slug] ?? d.components ?? [d.name],
}));

export const componentBySlug = (slug: string | undefined) => COMPONENT_DOCS.find((c) => c.slug === slug);
