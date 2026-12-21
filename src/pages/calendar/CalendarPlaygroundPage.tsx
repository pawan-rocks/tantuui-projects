// Every calendar option in one place: change it, see it, copy the code.
// Two pages share this code: the Free playground and the Pro playground.
import { Button, Input, Pill, Select, Switch, Text } from "@tantuui/react";
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { TuiCalendarView } from "@tantuui/calendar-pro";
import { listThemes, type TuiCalendarUI, type TuiEventDialogInfo, type TuiMountOptions } from "@tantuui/calendar-pro/dom";
import { TuiCalendar } from "@tantuui/calendar-pro/react";
import { Card, CodeBlock, PageTitle } from "../../components";
import { EVENT_TYPES, FREE_VIEWS, PRO_VIEWS, proPlugin, roomEvents, ROOMS, teamEvents, type Ev, type Meta } from "./data";
import { EventModal } from "./EventModal";

type Value = string | number | boolean;
interface Opt {
  key: string;
  label: string;
  kind: "bool" | "select" | "number" | "color" | "text";
  initial: Value;
  options?: [string, string][];
  min?: number;
  max?: number;
  step?: number;
  pro?: boolean;
  help?: string;
  /** Only shown when this returns true */
  when?: (v: Record<string, Value>) => boolean;
}
interface Group {
  title: string;
  opts: Opt[];
}

const hours = (from: number, to: number): [string, string][] => Array.from({ length: to - from + 1 }, (_, i) => {
  const h = from + i;
  return [`${String(h).padStart(2, "0")}:00`, `${String(h).padStart(2, "0")}:00`];
});
const isPro = (v: Record<string, Value>) => !!v.pro;
const isProView = (view: Value) => PRO_VIEWS.some(([k]) => k === view);

const GROUPS: Group[] = [
  {
    title: "Edition",
    opts: [{ key: "pro", label: "Pro features", kind: "bool", initial: false, help: "Loads @tantuui/calendar/pro: timelines, resource views, 48-hour days, your own dialog" }],
  },
  {
    title: "View and navigation",
    opts: [
      { key: "view", label: "View", kind: "select", initial: "week", options: FREE_VIEWS },
      { key: "weekStartsOn", label: "Week starts on", kind: "select", initial: "1", options: [["0", "Sunday"], ["1", "Monday"], ["6", "Saturday"]] },
      { key: "locale", label: "Language", kind: "select", initial: "en-US", options: [["en-US", "English (US)"], ["en-GB", "English (UK)"], ["de-DE", "Deutsch"], ["fr-FR", "Français"], ["es-ES", "Español"], ["ja-JP", "日本語"], ["hi-IN", "हिन्दी"]] },
      { key: "toolbar", label: "Toolbar", kind: "select", initial: "full", options: [["full", "Navigation and views"], ["nav", "Navigation only"], ["none", "No toolbar"]] },
      { key: "weekNumbers", label: "Week numbers", kind: "bool", initial: false },
      { key: "nowIndicator", label: "Now line", kind: "bool", initial: true },
      { key: "maxEventsPerDay", label: "Events per month cell", kind: "number", initial: 3, min: 1, max: 8, help: "More show as \"+N more\"" },
      { key: "agendaDays", label: "Agenda days", kind: "number", initial: 30, min: 7, max: 90, step: 7 },
      { key: "height", label: "Height", kind: "select", initial: "36rem", options: [["28rem", "Small (28rem)"], ["36rem", "Medium (36rem)"], ["46rem", "Large (46rem)"]] },
    ],
  },
  {
    title: "Time grid",
    opts: [
      { key: "slotDuration", label: "Slot length (min)", kind: "select", initial: "30", options: [["15", "15"], ["30", "30"], ["60", "60"]] },
      { key: "snapDuration", label: "Snap to (min)", kind: "select", initial: "15", options: [["5", "5"], ["15", "15"], ["30", "30"], ["60", "60"]] },
      { key: "slotMinTime", label: "Day starts", kind: "select", initial: "07:00", options: hours(0, 12) },
      { key: "slotMaxTime", label: "Day ends", kind: "select", initial: "21:00", options: hours(13, 24) },
      { key: "hourHeight", label: "Hour height (px)", kind: "number", initial: 48, min: 28, max: 96, step: 4 },
      { key: "businessHours", label: "Business hours", kind: "bool", initial: true, help: "Mon–Fri 9–17 shaded" },
      { key: "scrollToHour", label: "Open at", kind: "select", initial: "8", options: [["now", "Now"], ["8", "8 AM"], ["12", "Noon"]] },
    ],
  },
  {
    title: "Editing",
    opts: [
      { key: "editable", label: "Edit events", kind: "bool", initial: true, help: "Drag, resize and open the form" },
      { key: "creatable", label: "Create events", kind: "bool", initial: true, help: "Click or drag on empty time" },
      { key: "selectable", label: "Drag to select", kind: "bool", initial: true },
      { key: "eventOverlap", label: "Events may overlap", kind: "bool", initial: true },
      { key: "defaultEventDuration", label: "New event length (min)", kind: "select", initial: "60", options: [["30", "30"], ["60", "60"], ["90", "90"]] },
    ],
  },
  {
    title: "Look",
    opts: [
      { key: "theme", label: "Theme", kind: "select", initial: "light", options: listThemes().map((t) => [t.name, t.label] as [string, string]) },
      { key: "accent", label: "Accent color", kind: "color", initial: "" },
      { key: "radius", label: "Corner radius (px)", kind: "number", initial: 8, min: 0, max: 20 },
      { key: "cards", label: "Event cards", kind: "select", initial: "default", options: [["default", "Built-in blocks"], ["template", "HTML template (eventContent)"]] },
    ],
  },
  {
    title: "Resources and timeline",
    opts: [
      { key: "resourceAreaVisible", label: "Resource column", kind: "bool", initial: true, pro: true },
      { key: "resourceAreaWidth", label: "Resource column width", kind: "number", initial: 180, min: 100, max: 320, step: 10, pro: true },
      { key: "resourceAreaHeader", label: "Column header", kind: "text", initial: "Rooms", pro: true },
      { key: "timelineSlotWidth", label: "Timeline slot width (px)", kind: "number", initial: 40, min: 24, max: 96, step: 4, pro: true },
      { key: "dayHours", label: "One-day views show", kind: "select", initial: "48", options: [["24", "24 hours"], ["48", "48 hours"], ["72", "72 hours"]], pro: true },
      { key: "nowOffset", label: "Now line from the start (min)", kind: "number", initial: 120, min: 0, max: 480, step: 30, pro: true },
    ],
  },
  {
    title: "Pro features",
    opts: [
      { key: "undo", label: "Undo and redo", kind: "bool", initial: true, pro: true, help: "Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z" },
      { key: "duplicateOnAltDrag", label: "Alt+drag copies", kind: "bool", initial: true, pro: true },
      { key: "multiSelect", label: "Select several events", kind: "bool", initial: true, pro: true, help: "Ctrl/Cmd/Shift+click" },
      { key: "resourceAreaResizable", label: "Resizable resource column", kind: "bool", initial: true, pro: true },
    ],
  },
  {
    title: "Clicks",
    opts: [{ key: "dialog", label: "Clicking an event opens", kind: "select", initial: "form", options: [["form", "The built-in form"], ["modal", "Your TantuUI modal (eventDialog)"], ["none", "Nothing (onEventClick only)"]] }],
  },
];
type Edition = "free" | "pro";
const ALL = GROUPS.flatMap((g) => g.opts);
const initialFor = (edition: Edition) => ({ ...(Object.fromEntries(ALL.map((o) => [o.key, o.initial])) as Record<string, Value>), pro: edition === "pro", view: edition === "pro" ? "timelineDay" : "week" });
/** The Edition switch is replaced by the two pages. Both pages show every control: on the free page the Pro ones are locked and marked PRO. */
const groupsFor = () => GROUPS.filter((g) => g.title !== "Edition");
const CARD = `<div class="pcard" style="--c: {{color}}"><b>{{title}}</b><span>{{time}}</span></div>`;

function toolbarFor(v: Record<string, Value>, views: TuiCalendarView[]): TuiMountOptions["toolbar"] {
  if (v.toolbar === "none") return false;
  const left = "today prev,next title";
  return v.toolbar === "nav" ? { left, right: "fullscreen" } : { left, right: `newEvent ${views.join(",")} fullscreen` };
}

export const CalendarFreePlaygroundPage = () => <CalendarPlayground edition="free" />;
export const CalendarProPlaygroundPage = () => <CalendarPlayground edition="pro" />;
function CalendarPlayground({ edition }: { edition: Edition }) {
  const INITIAL = useMemo(() => initialFor(edition), [edition]);
  const [v, setV] = useState<Record<string, Value>>(INITIAL);
  const [log, setLog] = useState<string[]>([]);
  const [dialog, setDialog] = useState<TuiEventDialogInfo<Meta> | null>(null);
  const [team, setTeam] = useState<Ev[]>(teamEvents);
  const [rooms, setRooms] = useState<Ev[]>(roomEvents);
  const api = useRef<TuiCalendarUI<Meta>>(null);
  const set = (key: string, value: Value) =>
    setV((old) => {
      const next = { ...old, [key]: value };
      // Leaving Pro: go back to a free view
      if (key === "pro" && !value && isProView(next.view)) next.view = "week";
      if (key === "pro" && value && !isProView(next.view)) next.view = "timelineDay";
      if (key === "pro" && !value && next.dialog === "modal") next.dialog = "form"; // your own dialog is Pro
      return next;
    });
  const add = (...parts: string[]) => setLog((l) => [`${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}  ${parts.join("  ")}`, ...l].slice(0, 50));

  const pro = isPro(v);
  const resourceView = isProView(v.view);
  const views = useMemo<TuiCalendarView[]>(() => (pro ? ["timelineDay", "timelineWeek", "resourceDay", "week", "month"] : ["day", "week", "month", "agenda", "year", "listWeek"]), [pro]);
  const theme = { preset: String(v.theme), ...(v.accent ? { accent: String(v.accent) } : {}), radius: Number(v.radius) };
  const events = resourceView ? rooms : team;
  const setEvents = resourceView ? setRooms : setTeam;

  // Options that are read when the calendar mounts: changing one remounts it
  const mountKey = JSON.stringify(ALL.filter((o) => !["view", "theme", "accent", "radius", "creatable", "editable", "resourceAreaVisible", "resourceAreaWidth"].includes(o.key)).map((o) => v[o.key]));

  const props: TuiMountOptions<Meta> = {
    view: v.view as TuiCalendarView,
    views: Array.from(new Set([...views, v.view as TuiCalendarView])),
    toolbar: toolbarFor(v, views),
    buttonText: { listWeek: "List", timelineDay: "Timeline", timelineWeek: "Timeline week", resourceDay: "Resources" },
    weekStartsOn: Number(v.weekStartsOn),
    locale: String(v.locale),
    weekNumbers: !!v.weekNumbers,
    nowIndicator: !!v.nowIndicator,
    maxEventsPerDay: Number(v.maxEventsPerDay),
    agendaDays: Number(v.agendaDays),
    height: String(v.height),
    slotDuration: Number(v.slotDuration),
    snapDuration: Number(v.snapDuration),
    slotMinTime: String(v.slotMinTime),
    slotMaxTime: String(v.slotMaxTime),
    hourHeight: Number(v.hourHeight),
    businessHours: !!v.businessHours,
    scrollToHour: v.scrollToHour === "now" ? "now" : Number(v.scrollToHour),
    editable: !!v.editable,
    creatable: !!v.creatable,
    selectable: !!v.selectable,
    eventOverlap: !!v.eventOverlap,
    defaultEventDuration: Number(v.defaultEventDuration),
    theme,
    eventTypes: EVENT_TYPES,
    ...(v.cards === "template" ? { eventContent: CARD } : {}),
    ...(pro
      ? {
          plugins: [proPlugin],
          resources: ROOMS,
          resourceAreaVisible: !!v.resourceAreaVisible,
          resourceAreaWidth: Number(v.resourceAreaWidth),
          resourceAreaHeader: String(v.resourceAreaHeader),
          timelineSlotWidth: Number(v.timelineSlotWidth),
          undo: !!v.undo,
          duplicateOnAltDrag: !!v.duplicateOnAltDrag,
          multiSelect: !!v.multiSelect,
          resourceAreaResizable: !!v.resourceAreaResizable,
          dayRange: Number(v.dayHours) === 24 ? false : { anchor: "day" as const, duration: Number(v.dayHours) * 60, step: 1440 },
          nowOffset: -Number(v.nowOffset),
          ...(v.dialog === "modal" ? { eventDialog: (info: TuiEventDialogInfo<Meta>) => (add("eventDialog", info.mode, info.event?.title ?? ""), setDialog(info)) } : {}),
        }
      : { dayRange: false as const }),
    onEventClick: (occ) => (add("onEventClick", occ.event.title), v.dialog === "none" ? false : undefined),
    onEventCreate: (e) => (setEvents((l) => [...l, e]), add("onEventCreate", e.title)),
    onEventUpdate: (e) => (setEvents((l) => l.map((x) => (x.id === e.id ? e : x))), add("onEventUpdate", e.title)),
    onEventDelete: (e) => (setEvents((l) => l.filter((x) => x.id !== e.id)), add("onEventDelete", e.title)),
    onEventDrop: (i) => void add("onEventDrop", i.event.title, `${i.deltaDays} d ${i.deltaMinutes} min`),
    onEventResize: (i) => void add("onEventResize", i.event.title, `${i.deltaMinutes} min`),
    onSelect: (s) => void add("onSelect", s.start.toLocaleString(), "→", s.end.toLocaleTimeString()),
    onViewChange: (view) => (add("onViewChange", view), setV((old) => ({ ...old, view }))),
  };

  // Code: only options that differ from the defaults
  const code = useMemo(() => {
    const lines: string[] = [];
    for (const o of ALL) {
      if (o.key === "pro" || v[o.key] === o.initial || (o.pro && !pro)) continue;
      const val = v[o.key];
      if (o.key === "accent" || o.key === "radius" || o.key === "theme") continue; // written as one theme prop below
      if (o.key === "cards") lines.push(`eventContent={'${CARD}'}`);
      else if (o.key === "dialog") lines.push(val === "modal" ? "eventDialog={(info) => openMyModal(info)}" : "onEventClick={() => false}");
      else if (o.key === "dayHours") lines.push(Number(val) === 24 ? "dayRange={false}" : `dayRange={{ anchor: "day", duration: ${Number(val) * 60} }}`);
      else if (o.key === "nowOffset") lines.push(`nowOffset={${-Number(val)}}`);
      else if (o.key === "toolbar") lines.push(val === "none" ? "toolbar={false}" : `toolbar={{ left: "today prev,next title", right: "fullscreen" }}`);
      else if (typeof val === "boolean") lines.push(val ? o.key : `${o.key}={false}`);
      else if (o.kind === "number" || ["weekStartsOn", "slotDuration", "snapDuration", "defaultEventDuration"].includes(o.key) || (o.key === "scrollToHour" && val !== "now")) lines.push(`${o.key}={${String(val)}}`);
      else lines.push(`${o.key}="${String(val)}"`);
    }
    if (v.theme !== "light" || v.accent || Number(v.radius) !== 8) lines.push(`theme={${JSON.stringify(theme).replace(/"(\w+)":/g, "$1: ")}}`);
    const imports = [`import { TuiCalendar } from "@tantuui/calendar/react";`, `import "@tantuui/calendar/calendar.css";`, ...(pro ? [`import { pro } from "@tantuui/calendar/pro";`, "", "const proPlugin = pro({ licenseKey });"] : [])];
    const attrs = [`view="${String(v.view)}"`, "events={events}", ...(pro ? ["plugins={[proPlugin]}", "resources={rooms}"] : []), ...lines, "onEventUpdate={save}"];
    return `${imports.join("\n")}\n\n<TuiCalendar\n  ${attrs.join("\n  ")}\n/>`;
  }, [v, pro, theme]);

  const viewOptions = pro ? [...PRO_VIEWS, ...FREE_VIEWS] : [...FREE_VIEWS, ...PRO_VIEWS];

  return (
    <>
      <PageTitle
        title={edition === "pro" ? "Calendar: Pro playground" : "Calendar: free playground"}
        text={edition === "pro" ? "Every option, including timelines, resource columns, 48-hour days and your own dialog. Pro needs a license key (VITE_TCAL_LICENSE); the code shows only what you changed." : "Every option of the free calendar. Change one and the calendar updates; the code shows only what you changed."}
      >
        <div className="row">
          <Button size="sm" variant="outline" onClick={() => api.current?.today()}>
            Go to today
          </Button>
          <Button size="sm" variant="outline" disabled={!pro} onClick={() => api.current?.undo()}>
            Undo{!pro ? " (Pro)" : ""}
          </Button>
          <Button size="sm" variant="outline" disabled={!pro} onClick={() => api.current?.redo()}>
            Redo{!pro ? " (Pro)" : ""}
          </Button>
          <Button size="sm" variant="outline" disabled={!pro} onClick={() => api.current?.print()}>
            Print layout{!pro ? " (Pro)" : ""}
          </Button>
          <Button size="sm" variant="outline" onClick={() => (setV(INITIAL), setTeam(teamEvents()), setRooms(roomEvents()), setLog([]))}>
            Reset all
          </Button>
        </div>
      </PageTitle>
      <Text as="p" size="sm" color="secondary" className="cplay__note">
        {pro ? (
          <>
            Every control is on. Compare with the <Link to="/products/calendar/free-playground">free playground</Link>, where the controls marked PRO are locked.
          </>
        ) : (
          <>
            Controls marked PRO are locked in the free package. Open the <Link to="/products/calendar/pro-playground">Pro playground</Link> to switch them on.
          </>
        )}
      </Text>
      <div className="cplay">
        <Card as="aside" className="panel cplay__panel" aria-label="Calendar options">
          {groupsFor().map((g) => (
            <details key={g.title} className="cplay__group" open>
              <summary>
                {g.title}
                {g.opts.every((o) => o.pro) && <span className="tag-pro">PRO</span>}
              </summary>
              {g.opts.map((o) => {
                const disabled = !!o.pro && !pro;
                const options = o.key === "view" ? viewOptions : o.options;
                return (
                  <label key={o.key} className={`cplay__opt${disabled ? " is-disabled" : ""}`}>
                    <span className="cplay__label">
                      {o.label}
                      {o.pro && <span className="tag-pro">PRO</span>}
                      {o.help && <small>{o.help}</small>}
                    </span>
                    {o.kind === "bool" ? (
                      <Switch size="sm" intent={o.key === "pro" ? "warning" : "primary"} checked={!!v[o.key]} onChange={(on) => set(o.key, on)} disabled={disabled} aria-label={o.label} />
                    ) : o.kind === "select" ? (
                      <Select size="sm" value={String(v[o.key])} onChange={(e) => set(o.key, e.target.value)} disabled={disabled} aria-label={o.label}>
                        {(options ?? []).map(([val, label]) => (
                          <option key={val} value={val} disabled={!pro && ((o.key === "dialog" && val === "modal") || (o.key === "view" && isProView(val)))}>
                            {label}
                            {!pro && ((o.key === "dialog" && val === "modal") || (o.key === "view" && isProView(val))) ? " (Pro)" : ""}
                          </option>
                        ))}
                      </Select>
                    ) : o.kind === "number" ? (
                      <span className="cplay__range">
                        <input type="range" min={o.min} max={o.max} step={o.step ?? 1} value={Number(v[o.key])} onChange={(e) => set(o.key, Number(e.target.value))} disabled={disabled} aria-label={o.label} />
                        <output>{String(v[o.key])}</output>
                      </span>
                    ) : o.kind === "color" ? (
                      <span className="cplay__range">
                        <input type="color" value={String(v[o.key] || "#7c3aed")} onChange={(e) => set(o.key, e.target.value)} aria-label={o.label} />
                        {v[o.key] ? (
                          <Button size="xs" variant="plain" onClick={() => set(o.key, "")}>
                            Theme default
                          </Button>
                        ) : (
                          <Text as="span" size="xs" color="tertiary">
                            Theme default
                          </Text>
                        )}
                      </span>
                    ) : (
                      <Input size="sm" value={String(v[o.key])} onChange={(e) => set(o.key, e.target.value)} disabled={disabled} aria-label={o.label} />
                    )}
                  </label>
                );
              })}
            </details>
          ))}
        </Card>
        <div className="cplay__main">
          <Card className="panel calendar-stage">
            <div className="cplay__status">
              <Pill size="xs" variant="subtle" intent={pro ? "warning" : "success"} label={pro ? "Pro" : "Free"} />
              <Text as="span" size="xs" color="tertiary">
                {events.length} events · {resourceView ? `${ROOMS.filter((r) => r.parentId).length} rooms` : "team calendar"}
              </Text>
            </div>
            <TuiCalendar<Meta> key={mountKey} ref={api} {...props} events={events} />
          </Card>
          <div className="cplay__bottom">
            <CodeBlock>{code}</CodeBlock>
            <Card as="section" className="panel cplay__log" aria-live="polite" aria-label="Event log">
              <div className="cplay__log-head">
                <Text as="h2" size="sm" weight="semibold">
                  Event log
                </Text>
                <Button size="xs" variant="plain" onClick={() => setLog([])}>
                  Clear
                </Button>
              </div>
              {log.length ? (
                <ol>
                  {log.map((l, i) => (
                    <li key={`${i}-${l}`}>{l}</li>
                  ))}
                </ol>
              ) : (
                <Text as="p" size="sm" color="tertiary">
                  Click, drag or create events to see the callbacks.
                </Text>
              )}
            </Card>
          </div>
        </div>
      </div>
      <EventModal info={dialog} onClose={() => setDialog(null)} />
    </>
  );
}
