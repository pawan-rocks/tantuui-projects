// The FullCalendar-style API: new TuiFullCalendar(el, options) with FullCalendar option and callback names.
// The page follows the playground of the calendar package (site/demos/playground): a header with the main switches,
// view tabs grouped by kind, a settings panel, the calendar, and Event log / Theme / Code tabs below it.
// The Free package has the classic, year and list views; Pro adds resource timelines and resource columns.
import { Button, Select, Switch, Text } from "@tantuui/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { addDays, parseLocal, toDateKey } from "@tantuui/calendar-pro";
import { listThemes, unregisterPlugin, type TuiEventDialogInfo } from "@tantuui/calendar-pro/dom";
import { enablePro } from "@tantuui/calendar-pro/pro";
import { TuiFullCalendar, type TuiFullCalendarOptions } from "@tantuui/calendar-pro/fullcalendar";
import { Card, CodeBlock, PageTitle, ToggleGroup } from "../../components";
import { EVENT_TYPES, PRO_OPTIONS, PRO_PLUGIN_NAME, roomEvents, ROOMS, teamEvents, type Meta } from "./data";
import { EventModal } from "./EventModal";

type Edition = "free" | "pro";
type Pane = "log" | "theme" | "code";

/** View tabs, in FullCalendar's names. Groups marked pro need the Pro package. */
const VIEW_GROUPS: { title: string; pro?: boolean; views: [string, string][] }[] = [
  { title: "Classic", views: [["dayGridMonth", "Month"], ["timeGridWeek", "Week"], ["timeGridDay", "Day"]] },
  { title: "Year", views: [["multiMonthYear", "Year"], ["yearContinuous", "Year continuous"]] },
  { title: "List", views: [["listDay", "Day"], ["listWeek", "Week"], ["listMonth", "Month"], ["listYear", "Year"]] },
  { title: "Resource timeline", pro: true, views: [["resourceTimelineDay", "Day"], ["resourceTimelineWeek", "Week"], ["resourceTimelineMonth", "Month"]] },
  { title: "Resource columns", pro: true, views: [["resourceTimeGridDay", "Day"], ["resourceTimeGridWeek", "Week"]] },
];
const PRO_VIEWS = new Set(VIEW_GROUPS.filter((g) => g.pro).flatMap((g) => g.views.map(([id]) => id)));
const ALL_VIEWS = new Set(VIEW_GROUPS.flatMap((g) => g.views.map(([id]) => id)));
const FREE_START = "timeGridWeek";
const PRO_START = "resourceTimelineDay";

const TIME_ZONES: [string, string][] = [["local", "This browser"], ["UTC", "UTC"], ["America/New_York", "New York"], ["Europe/Berlin", "Berlin"], ["Asia/Tokyo", "Tokyo"]];
const LOCALES: [string, string][] = [["en-US", "English (US)"], ["en-GB", "English (UK)"], ["de-DE", "Deutsch"], ["fr-FR", "Français"], ["es-ES", "Español"], ["ja-JP", "日本語"], ["hi-IN", "हिन्दी"]];
const ACCENTS = ["#4f46e5", "#0284c7", "#0d9488", "#16a34a", "#ea580c", "#e11d48", "#9333ea", "#475569"];
const THEMES = listThemes();

interface Settings {
  theme: string;
  accent: string;
  radius: number;
  square: boolean;
  borderless: boolean;
  editable: boolean;
  creatable: boolean;
  rtl: boolean;
  clickOpens: "view" | "form" | "dialog" | "none";
  timeZone: string;
  timeFormat: "" | "12h" | "24h";
  days: "week" | "work";
  selectable: boolean;
  business: boolean;
  noOverlap: boolean;
  weekNumbers: boolean;
  nowIndicator: boolean;
  monday: boolean;
  slot: number;
  hours: "full" | "work";
  hourHeight: number;
  maxEvents: number;
  locale: string;
  resHeader: string;
  resVisible: boolean;
  resWidth: number;
  dayHours: number;
  nowLead: number;
}
const DEFAULTS: Settings = {
  theme: "light",
  accent: "",
  radius: 6,
  square: false,
  borderless: false,
  editable: true,
  creatable: true,
  rtl: false,
  clickOpens: "view",
  timeZone: "local",
  timeFormat: "",
  days: "week",
  selectable: true,
  business: true,
  noOverlap: false,
  weekNumbers: false,
  nowIndicator: true,
  monday: false,
  slot: 30,
  hours: "full",
  hourHeight: 48,
  maxEvents: 3,
  locale: "en-US",
  resHeader: "Rooms",
  resVisible: true,
  resWidth: 192,
  dayHours: 48,
  nowLead: 120,
};

const pad = (n: number) => String(n).padStart(2, "0");
const duration = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:00`;
/** Our all-day `end` is the last day; FullCalendar's is the day after */
const toFc = <T extends { end: string; allDay?: boolean }>(e: T) => ({ ...e, end: e.allDay ? toDateKey(addDays(parseLocal(e.end), 1)) : e.end });
const readableOn = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? "#111827" : "#ffffff";
};

/** The theme for the library: a preset plus the overrides of the panel */
function themeFor(s: Settings) {
  const theme: Record<string, string | number | boolean> = { preset: s.theme };
  if (s.accent) {
    theme.accent = s.accent;
    theme.accentText = readableOn(s.accent);
  }
  if (s.square) theme.rounded = false;
  else theme.radius = `${s.radius / 16}rem`;
  if (s.borderless) theme.bordered = false;
  return theme;
}

/** Options that can change while the calendar runs. View, date and events are not in here, so they are kept. */
/** What a click on an event opens. Your own dialog (eventDialog) is a Pro feature. */
const clickMode = (s: Settings, pro: boolean) => (s.clickOpens === "dialog" && !pro ? "form" : s.clickOpens);
interface Hooks {
  log: (kind: string, text: string) => void;
  showDialog: (info: TuiEventDialogInfo<Meta>) => void;
}
/**
 * TuiFullCalendar does not pass eventFormMode on to the calendar, so the view mode of the playground
 * (site/demos/playground.js, native API) is out of reach. This subclass adds it to the mount options.
 */
class ViewModeCalendar extends TuiFullCalendar {}
type Buildable = { build(): Record<string, unknown>; options: Record<string, unknown> };
(ViewModeCalendar.prototype as unknown as Buildable).build = function (this: Buildable) {
  return { ...(TuiFullCalendar.prototype as unknown as Buildable).build.call(this), eventFormMode: this.options.eventFormMode };
};

function liveOptions(s: Settings, pro: boolean, { log, showDialog }: Hooks): Partial<TuiFullCalendarOptions> {
  const click = clickMode(s, pro);
  const [from, to] = s.hours === "full" ? [0, 24] : [6, 20];
  return {
    editable: s.editable,
    selectable: s.selectable,
    creatable: s.creatable,
    direction: s.rtl ? "rtl" : "ltr",
    timeZone: s.timeZone,
    eventTimeFormat: s.timeFormat ? { hour: "numeric", minute: "2-digit", hour12: s.timeFormat === "12h" } : undefined,
    hiddenDays: s.days === "work" ? [0, 6] : [],
    businessHours: s.business ? { daysOfWeek: [1, 2, 3, 4, 5], startTime: "09:00", endTime: "18:00" } : false,
    weekNumbers: s.weekNumbers,
    nowIndicator: s.nowIndicator,
    eventOverlap: !s.noOverlap,
    selectOverlap: !s.noOverlap,
    firstDay: s.monday ? 1 : 0,
    slotDuration: duration(s.slot),
    snapDuration: duration(Math.min(15, s.slot)),
    slotMinTime: `${pad(from)}:00:00`,
    slotMaxTime: `${pad(to)}:00:00`,
    hourHeight: s.hourHeight,
    dayMaxEvents: s.maxEvents === 0 ? false : s.maxEvents,
    locale: s.locale,
    eventDialog: click === "dialog" ? (info: TuiEventDialogInfo) => (log("eventDialog", `${info.mode} ${info.event?.title ?? ""}`), showDialog(info as TuiEventDialogInfo<Meta>)) : undefined,
    // "view": the built-in read-only summary with Edit, Delete and Close; Edit switches to the form in the same modal
    eventFormMode: click === "view" ? "view" : "edit",
    eventClick: (i: { event: { title: string }; jsEvent: Event }) => {
      log("eventClick", i.event.title);
      if (click === "none") i.jsEvent.preventDefault();
    },
    ...(pro
      ? {
          resourceAreaHeaderContent: s.resHeader,
          resourceAreaVisible: s.resVisible,
          resourceAreaWidth: s.resWidth,
          dayRange: s.dayHours === 24 ? (false as const) : { anchor: "day" as const, duration: s.dayHours * 60, step: 1440 },
          nowOffset: -s.nowLead,
        }
      : { dayRange: false as const }),
  };
}

function codeFor(s: Settings, pro: boolean, view: string) {
  const [from, to] = s.hours === "full" ? [0, 24] : [6, 20];
  const lines = [
    `import { TuiFullCalendar, type TuiFullCalendarOptions } from "@tantuui/calendar-pro/fullcalendar";`,
    `import "@tantuui/calendar-pro/calendar.css";`,
    ...(pro ? [`import { enablePro } from "@tantuui/calendar-pro/pro";`, ``, `enablePro({ licenseKey });   // once, before the first calendar mounts`] : []),
    ``,
    `const calendar = new TuiFullCalendar(el, {`,
    `  initialView: "${view}",`,
    `  headerToolbar: { left: "today prev,next title", right: "newEvent fullscreen" },`,
    `  builtInForm: true,`,
    `  events: [ /* { id, title, start, end } */ ],`,
    ...(pro ? [`  resources: [ /* { id, title, parentId, eventColor } */ ],`, `  resourceAreaHeaderContent: ${JSON.stringify(s.resHeader)},`, `  resourceAreaWidth: ${s.resWidth},`, ...(s.resVisible ? [] : [`  resourceAreaVisible: false,`]), `  dayRange: ${s.dayHours === 24 ? "false" : `{ anchor: "day", duration: ${s.dayHours * 60}, step: 1440 }`},`] : []),
    `  editable: ${s.editable},`,
    `  selectable: ${s.selectable},`,
    `  creatable: ${s.creatable},`,
    ...(s.business ? [`  businessHours: { daysOfWeek: [1, 2, 3, 4, 5], startTime: "09:00", endTime: "18:00" },`] : []),
    ...(s.weekNumbers ? [`  weekNumbers: true,`] : []),
    `  nowIndicator: ${s.nowIndicator},`,
    ...(s.noOverlap ? [`  eventOverlap: false,`] : []),
    `  firstDay: ${s.monday ? 1 : 0},`,
    `  slotDuration: "${duration(s.slot)}",`,
    `  slotMinTime: "${pad(from)}:00:00",`,
    `  slotMaxTime: "${pad(to)}:00:00",`,
    `  locale: "${s.locale}",`,
    ...(s.timeZone !== "local" ? [`  timeZone: "${s.timeZone}",`] : []),
    ...(s.rtl ? [`  direction: "rtl",`] : []),
    ...(s.days === "work" ? [`  hiddenDays: [0, 6],`] : []),
    `  theme: ${JSON.stringify(themeFor(s))},`,
    ...(clickMode(s, pro) === "dialog"
      ? [`  eventDialog: (info) => openMyModal(info),   // Pro: your own dialog`]
      : clickMode(s, pro) === "none"
        ? [`  eventClick: (info) => info.jsEvent.preventDefault(),`]
        : clickMode(s, pro) === "view"
          ? [`  eventFormMode: "view",   // read-only summary with Edit, Delete and Close; Edit opens the form`]
          : [`  eventClick: (info) => console.log(info.event.title),`]),
    `  dateClick: (info) => console.log(info.dateStr),`,
    `  select: (info) => console.log(info.startStr, info.endStr),`,
    `  eventDrop: (info) => { /* info.revert() to undo */ },`,
    `});`,
    `calendar.render();`,
  ];
  return lines.join("\n");
}

interface LogLine {
  time: string;
  kind: string;
  text: string;
}

interface OptProps {
  s: Settings;
  up: (patch: Partial<Settings>) => void;
}
function Row({ label, help, locked, children }: { label: string; help?: string; locked?: boolean; children: ReactNode }) {
  return (
    <label className={`cplay__opt${locked ? " is-disabled" : ""}`}>
      <span className="cplay__label">
        {label}
        {locked && <span className="tag-pro">PRO</span>}
        {help && <small>{help}</small>}
      </span>
      {children}
    </label>
  );
}
function Toggle({ s, up, k, label, help, locked }: OptProps & { k: keyof Settings; label: string; help?: string; locked?: boolean }) {
  return (
    <Row label={label} help={help} locked={locked}>
      <Switch size="xs" intent="primary" checked={!!s[k]} disabled={locked} onChange={(on) => up({ [k]: on } as Partial<Settings>)} aria-label={label} />
    </Row>
  );
}
function Pick({ s, up, k, label, options, number, locked }: OptProps & { k: keyof Settings; label: string; options: [string | number, string][]; number?: boolean; locked?: boolean }) {
  return (
    <Row label={label} locked={locked}>
      <Select size="xs" value={String(s[k])} disabled={locked} aria-label={label} onChange={(e) => up({ [k]: number ? Number(e.target.value) : e.target.value } as Partial<Settings>)}>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </Select>
    </Row>
  );
}
function Range({ s, up, k, label, min, max, step = 1, unit = "", locked }: OptProps & { k: keyof Settings; label: string; min: number; max: number; step?: number; unit?: string; locked?: boolean }) {
  return (
    <Row label={label} locked={locked}>
      <span className="cplay__range">
        <input type="range" min={min} max={max} step={step} value={Number(s[k])} disabled={locked} aria-label={label} onChange={(e) => up({ [k]: Number(e.target.value) } as Partial<Settings>)} />
        <output>
          {String(s[k])}
          {unit}
        </output>
      </span>
    </Row>
  );
}

export function CalendarFullCalendarPage() {
  const host = useRef<HTMLDivElement>(null);
  const calendar = useRef<TuiFullCalendar | null>(null);
  const [edition, setEdition] = useState<Edition>("free");
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [view, setView] = useState(FREE_START);
  const [log, setLog] = useState<LogLine[]>([]);
  const [pane, setPane] = useState<Pane>("log");
  const [copied, setCopied] = useState(false);
  const pro = edition === "pro";
  const up = (patch: Partial<Settings>) => setS((old) => ({ ...old, ...patch }));

  const addLog = useMemo(
    () => (kind: string, text: string) => setLog((l) => [{ time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }), kind, text }, ...l].slice(0, 80)),
    [],
  );
  // Latest values for the mount effect, which must only re-run when the package changes
  const [dialog, setDialog] = useState<TuiEventDialogInfo<Meta> | null>(null);
  const hooks = useMemo<Hooks>(() => ({ log: addLog, showDialog: setDialog }), [addLog]);
  const latest = useRef({ s, view });
  latest.current = { s, view };
  const liveKey = JSON.stringify([s, pro]);
  const applied = useRef("");

  useEffect(() => {
    if (!host.current) return;
    const { s: cur, view: curView } = latest.current;
    // The package turns Pro on for every calendar that is mounted afterwards, so set it before mounting and put it back on leaving
    if (pro) enablePro(PRO_OPTIONS);
    else unregisterPlugin(PRO_PLUGIN_NAME);
    const startView = pro ? (PRO_VIEWS.has(curView) ? curView : PRO_START) : PRO_VIEWS.has(curView) ? FREE_START : curView;
    const resource = (r?: { title: string } | null) => (r ? `  on ${r.title}` : "");
    const cal = new ViewModeCalendar(host.current, {
      ...liveOptions(cur, pro, hooks),
      initialView: startView,
      headerToolbar: { left: "today prev,next title", right: "newEvent fullscreen" },
      builtInForm: true,
      eventTypes: EVENT_TYPES,
      theme: themeFor(cur),
      height: "34rem",
      events: pro ? roomEvents().map(toFc) : teamEvents().map(toFc),
      ...(pro ? { resources: ROOMS.map((r) => ({ id: r.id, title: r.title, parentId: r.parentId, eventColor: r.color })), resourceAreaResizable: true } : {}),
      datesSet: (i: { view: { type: string; title: string } }) => {
        if (ALL_VIEWS.has(i.view.type)) setView(i.view.type);
        addLog("datesSet", `${i.view.type}  ${i.view.title}`);
      },
      dateClick: (i: { dateStr: string; resource?: { title: string } }) => addLog("dateClick", `${i.dateStr}${resource(i.resource)}`),
      select: (i: { startStr: string; endStr: string; resource?: { title: string } }) => addLog("select", `${i.startStr} to ${i.endStr}${resource(i.resource)}`),
      eventDrop: (i: { event: { title: string }; delta: { days: number }; oldResource?: { title: string } | null; newResource?: { title: string } | null }) =>
        addLog("eventDrop", `${i.event.title}  ${i.delta.days}d${i.newResource ? `  ${i.oldResource?.title} to ${i.newResource.title}` : ""}`),
      eventResize: (i: { event: { title: string } }) => addLog("eventResize", i.event.title),
      eventAdd: (i: { event: { title: string } }) => addLog("eventAdd", i.event.title),
      eventChange: (i: { event: { title: string } }) => addLog("eventChange", i.event.title),
      eventRemove: (i: { event: { title: string } }) => addLog("eventRemove", i.event.title),
      loading: (on: boolean) => addLog("loading", String(on)),
    });
    cal.render();
    calendar.current = cal;
    applied.current = JSON.stringify([cur, pro]);
    setView(startView);
    addLog("package", pro ? "@tantuui/calendar-pro: free and Pro features" : "@tantuui/calendar: free features, Pro views are off");
    return () => {
      cal.destroy();
      calendar.current = null;
      unregisterPlugin(PRO_PLUGIN_NAME);
    };
  }, [pro, addLog, hooks]);

  // Settings that can change while the calendar runs (view, date and events are kept)
  useEffect(() => {
    if (!calendar.current || applied.current === liveKey) return;
    applied.current = liveKey;
    calendar.current.setOptions(liveOptions(s, pro, hooks));
    calendar.current.setTheme(themeFor(s) as Record<string, string | number | null>, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveKey]);

  const pickView = (id: string) => {
    setView(id);
    calendar.current?.changeView(id);
  };
  const reset = () => {
    setS(DEFAULTS);
    setLog([]);
  };

  const themeCss = useMemo(() => {
    const t = themeFor(s);
    return `// From code\nnew TuiFullCalendar(el, { theme: ${JSON.stringify(t, null, 2).replace(/\n/g, "\n  ").replace(/"(\w+)":/g, "$1:")} });\n\n// or later\ncalendar.setTheme(${JSON.stringify(s.theme)});`;
  }, [s]);
  const code = useMemo(() => codeFor(s, pro, view), [s, pro, view]);
  const copy = async () => {
    const text = pane === "log" ? log.map((l) => `${l.time}  ${l.kind}  ${l.text}`).join("\n") : pane === "theme" ? themeCss : code;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* clipboard may be unavailable */
    }
  };

  const o = { s, up };

  return (
    <>
      <PageTitle
        title="Calendar: FullCalendar-style API"
        text="new TuiFullCalendar(el, options) with FullCalendar's option and callback names: views, toolbar, event sources, eventContent, eventClick, dateClick, select, eventDrop. Switch from FullCalendar with few changes. Change a setting and the calendar updates."
      >
        <div className="row">
          <Button size="sm" variant="outline" onClick={() => calendar.current?.today()}>
            Go to today
          </Button>
          <Button size="sm" variant="outline" onClick={reset}>
            Reset all
          </Button>
        </div>
      </PageTitle>

      <Card className="panel demo-controls cfc__head">
        <ToggleGroup
          label="Package"
          intent={pro ? "warning" : "primary"}
          value={edition}
          options={[
            { value: "free", label: "Free" },
            { value: "pro", label: "Pro (free + pro)" },
          ]}
          onChange={setEdition}
        />
        <label className="choice">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            Theme
          </Text>
          <Select size="xs" value={s.theme} aria-label="Theme" onChange={(e) => up({ theme: e.target.value, accent: "" })}>
            {THEMES.map((t) => (
              <option key={t.name} value={t.name}>
                {t.label}
              </option>
            ))}
          </Select>
        </label>
        <Switch size="xs" intent="primary" checked={s.square} onChange={(on) => up({ square: on })} label="Square corners" />
        <Switch size="xs" intent="primary" checked={s.borderless} onChange={(on) => up({ borderless: on })} label="No borders" />
        <Switch size="xs" intent="primary" checked={s.editable} onChange={(on) => up({ editable: on })} label="Editable" />
        <Switch size="xs" intent="primary" checked={s.creatable} onChange={(on) => up({ creatable: on })} label="Create events" />
        <Switch size="xs" intent="primary" checked={s.rtl} onChange={(on) => up({ rtl: on })} label="Right to left" />
        <label className="choice">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            Click an event
          </Text>
          <Select size="xs" value={s.clickOpens} aria-label="Click an event" onChange={(e) => up({ clickOpens: e.target.value as Settings["clickOpens"] })}>
            <option value="view">Opens view mode first</option>
            <option value="form">Opens the edit form</option>
            <option value="dialog" disabled={!pro}>
              Opens a custom dialog{!pro ? " (Pro)" : ""}
            </option>
            <option value="none">Does nothing</option>
          </Select>
        </label>
        <label className="choice">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            Time zone
          </Text>
          <Select size="xs" value={s.timeZone} aria-label="Time zone" onChange={(e) => up({ timeZone: e.target.value })}>
            {TIME_ZONES.map(([v, t]) => (
              <option key={v} value={v}>
                {t}
              </option>
            ))}
          </Select>
        </label>
        <label className="choice">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            Time
          </Text>
          <Select size="xs" value={s.timeFormat} aria-label="Time format" onChange={(e) => up({ timeFormat: e.target.value as Settings["timeFormat"] })}>
            <option value="">Locale</option>
            <option value="12h">12-hour</option>
            <option value="24h">24-hour</option>
          </Select>
        </label>
        <label className="choice">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            Days
          </Text>
          <Select size="xs" value={s.days} aria-label="Days" onChange={(e) => up({ days: e.target.value as Settings["days"] })}>
            <option value="week">Week</option>
            <option value="work">Work week</option>
          </Select>
        </label>
      </Card>

      <Card className="panel cfc__views" role="tablist" aria-label="Calendar view">
        {VIEW_GROUPS.map((g) => (
          <div key={g.title} className="cfc__viewgroup">
            <Text as="span" size="2xs" weight="bold" color="tertiary" className="cfc__viewtitle">
              {g.title}
            </Text>
            {g.views.map(([id, label]) => {
              const locked = !!g.pro && !pro;
              const active = view === id;
              return (
                <Button key={id} size="xs" variant={active ? "solid" : "outline"} role="tab" aria-selected={active} disabled={locked} title={locked ? "Part of @tantuui/calendar-pro" : undefined} onClick={() => pickView(id)}>
                  {label}
                </Button>
              );
            })}
            {g.pro && <span className="tag-pro">PRO</span>}
          </div>
        ))}
      </Card>

      <div className="cplay">
        <Card as="aside" className="panel cplay__panel" aria-label="Calendar options">
          <details className="cplay__group" open>
            <summary>Theme</summary>
            <Row label="Accent color">
              <span className="cfc__swatches">
                {ACCENTS.map((c) => (
                  <button key={c} type="button" className={`cfc__swatch${s.accent === c ? " is-active" : ""}`} style={{ background: c }} title={c} aria-label={`Accent ${c}`} onClick={() => up({ accent: c })} />
                ))}
                <input type="color" value={s.accent || "#4f46e5"} aria-label="Custom accent" onChange={(e) => up({ accent: e.target.value })} />
                {s.accent && (
                  <Button size="xs" variant="plain" onClick={() => up({ accent: "" })}>
                    Reset
                  </Button>
                )}
              </span>
            </Row>
            <Range {...o} k="radius" label="Corner radius (px)" min={0} max={20} />
          </details>
          <details className="cplay__group" open>
            <summary>Behavior</summary>
            <Toggle {...o} k="selectable" label="Selectable" help="Drag over empty slots" />
            <Toggle {...o} k="business" label="Business hours" help="Mon to Fri, 9 to 18, other time shaded" />
            <Toggle {...o} k="noOverlap" label="No overlap" help="Events cannot share a resource and time" />
            <Toggle {...o} k="weekNumbers" label="Week numbers" />
            <Toggle {...o} k="nowIndicator" label="Now indicator" />
            <Toggle {...o} k="monday" label="Week starts on Monday" />
          </details>
          <details className="cplay__group" open>
            <summary>
              Resources
              <span className="tag-pro">PRO</span>
            </summary>
            <Row label="Resource column title" locked={!pro}>
              <input className="cfc__text" type="text" value={s.resHeader} disabled={!pro} aria-label="Resource column title" onChange={(e) => up({ resHeader: e.target.value })} />
            </Row>
            <Toggle {...o} k="resVisible" label="Show the resource column" locked={!pro} />
            <Range {...o} k="resWidth" label="Resource column width" min={80} max={400} step={8} unit=" px" locked={!pro} />
          </details>
          <details className="cplay__group" open>
            <summary>
              Day range
              <span className="tag-pro">PRO</span>
            </summary>
            <Range {...o} k="dayHours" label="Length of one-day views (hours)" min={24} max={72} step={24} locked={!pro} />
            <Range {...o} k="nowLead" label="Now line from the edge (min)" min={0} max={480} step={30} locked={!pro} />
          </details>
          <details className="cplay__group">
            <summary>Time grid and locale</summary>
            <Pick {...o} k="slot" label="Slot length" number options={[[15, "15 minutes"], [30, "30 minutes"], [60, "1 hour"]]} />
            <Pick {...o} k="hours" label="Week grid hours" options={[["full", "00:00 to 24:00"], ["work", "06:00 to 20:00"]]} />
            <Range {...o} k="hourHeight" label="Hour height (px)" min={32} max={96} step={4} />
            <Pick {...o} k="maxEvents" label="Events per day in month" number options={[[2, "2"], [3, "3"], [5, "5"], [0, "No limit"]]} />
            <Pick {...o} k="locale" label="Locale" options={LOCALES} />
          </details>
        </Card>

        <div className="cplay__main">
          <Card className="panel calendar-stage">
            <div ref={host} />
          </Card>
          <Card as="section" className="panel cfc__bottom" aria-label="Output">
            <div className="cfc__tabbar" role="tablist">
              {([["log", "Event log"], ["theme", "Theme"], ["code", "Code"]] as [Pane, string][]).map(([id, label]) => (
                <Button key={id} size="xs" variant={pane === id ? "soft" : "plain"} role="tab" aria-selected={pane === id} onClick={() => setPane(id)}>
                  {label}
                </Button>
              ))}
              <span className="cfc__spacer" />
              <Button size="xs" variant="outline" onClick={copy}>
                {copied ? "Copied" : "Copy"}
              </Button>
              {pane === "log" && (
                <Button size="xs" variant="outline" onClick={() => setLog([])}>
                  Clear log
                </Button>
              )}
            </div>
            {pane === "log" ? (
              log.length ? (
                <ol className="cfc__log" aria-live="polite">
                  {log.map((l, i) => (
                    <li key={`${i}-${l.time}-${l.kind}`}>
                      <time>{l.time}</time>
                      <b>{l.kind}</b>
                      <span>{l.text}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <Text as="p" size="sm" color="tertiary">
                  Click, drag or create events to see the callbacks.
                </Text>
              )
            ) : (
              <CodeBlock>{pane === "theme" ? themeCss : code}</CodeBlock>
            )}
          </Card>
        </div>
      </div>
      <EventModal info={dialog} onClose={() => setDialog(null)} />
    </>
  );
}
