// Scheduler demos. Free: scheduling features (recurrence rules, time zones, work week, formats, right to left,
// background events, drag from a list and between calendars, iCalendar import and export).
// Pro: the resource scheduler (timelines to a year, resource day grid, grouped rows, 2,000 rooms, undo and redo, copies, selections, print).
import { Button, Select, Switch, Text } from "@tantuui/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { TuiAttendee, TuiCalendarEvent, TuiCalendarView, TuiResource } from "@tantuui/calendar-pro";
import { makeDraggable, normalizeEvent, parseICS, type TuiCalendarUI, type TuiMountOptions } from "@tantuui/calendar-pro/dom";
import { TuiCalendar } from "@tantuui/calendar-pro/react";
import { Card, CodeBlock, PageTitle } from "../../components";
import { at, day, proPlugin } from "./data";

const stamp = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
function useLog() {
  const [log, setLog] = useState<string[]>([]);
  return { log, add: (...parts: unknown[]) => setLog((l) => [`${stamp()}  ${parts.join(" ")}`, ...l].slice(0, 50)), clear: () => setLog([]) };
}
function LogPanel({ log, clear, empty }: { log: string[]; clear: () => void; empty: string }) {
  return (
    <Card as="section" className="panel cplay__log" aria-live="polite" aria-label="Event log">
      <div className="cplay__log-head">
        <Text as="h2" size="sm" weight="semibold">
          Event log
        </Text>
        <Button size="xs" variant="plain" onClick={clear}>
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
          {empty}
        </Text>
      )}
    </Card>
  );
}

// ------------------------------------------------------------------ Free: scheduling features
const year = new Date().getFullYear();
const TYPES = {
  meeting: { label: "Meeting", color: "indigo", icon: "👥" },
  call: { label: "Call", color: "orange", icon: "📞" },
  focus: { label: "Focus", color: "teal", icon: "🎧" },
};
const freeEvents = (): TuiCalendarEvent[] => [
  { id: "standup", title: "Standup (Mon, Wed, Fri)", type: "meeting", start: at(-14, 540), end: at(-14, 555), recurrence: { frequency: "weekly", byWeekday: ["MO", "WE", "FR"] } },
  { id: "review", title: "Review (2nd Tuesday)", type: "meeting", start: at(-30, 900), end: at(-30, 960), location: "Room Atlas", attendees: [{ name: "Ana Silva", email: "ana@example.com" }, { name: "Ben Ito", email: "ben@example.com" }], recurrence: { rrule: "FREQ=MONTHLY;BYDAY=2TU" } },
  { id: "payday", title: "Payday (last workday)", start: day(-40), end: day(-40), allDay: true, color: "success", recurrence: { frequency: "monthly", byWeekday: ["MO", "TU", "WE", "TH", "FR"], bySetPos: [-1] } },
  { id: "focus", title: "Focus block (10 times)", type: "focus", start: at(0, 600), end: at(0, 690), recurrence: { frequency: "daily", count: 10, byWeekday: ["MO", "TU", "WE", "TH", "FR"] } },
  { id: "anniversary", title: "Company anniversary", start: `${year}-03-14`, end: `${year}-03-14`, allDay: true, color: "rose", recurrence: { frequency: "yearly" } },
  { id: "lunch", title: "Lunch", start: at(-30, 720), end: at(-30, 780), display: "background", recurrence: { frequency: "daily" } },
  { id: "xmas", title: "Holiday", start: `${year}-12-25`, end: `${year}-12-26`, allDay: true, display: "background", color: "rose" },
  ...Array.from({ length: 6 }, (_, i) => ({ id: `busy-${i}`, title: `Call ${i + 1}`, type: "call", start: at(2, (13 + i) * 60), end: at(2, (13 + i) * 60 + 30) })),
  { id: "trip", title: "Conference", start: day(5), end: day(7), allDay: true, color: "info" },
];
const DIRECTORY: TuiAttendee[] = [
  { name: "Ana Silva", email: "ana@example.com" },
  { name: "Ben Ito", email: "ben@example.com" },
  { name: "Chloe Martin", email: "chloe@example.com" },
  { name: "Dev Patel", email: "dev@example.com" },
  { name: "Eva Novak", email: "eva@example.com" },
];
/** Like a request to your user directory: async, cancelled when the user keeps typing */
const searchPeople = (query: string, signal: AbortSignal) =>
  new Promise<TuiAttendee[]>((resolve, reject) => {
    const t = setTimeout(() => resolve(DIRECTORY.filter((p) => `${p.name} ${p.email}`.toLowerCase().includes(query.toLowerCase()))), 150);
    signal.addEventListener("abort", () => (clearTimeout(t), reject(new DOMException("aborted", "AbortError"))));
  });
const eventForm: TuiMountOptions["eventForm"] = {
  type: { options: ["meeting", "call", "focus"], noneLabel: "Event" },
  location: { options: [{ value: "Room Atlas", description: "3rd floor · 8 seats" }, { value: "Room Borealis", description: "3rd floor · 4 seats" }, { value: "Studio", description: "Ground floor · 20 seats" }, "Online (video call)"] },
  guests: { me: { name: "You", email: "me@example.com" }, options: searchPeople, max: 20 },
};
const TIME_ZONES: [string, string][] = [["local", "This browser"], ["UTC", "UTC"], ["America/New_York", "New York"], ["Europe/Berlin", "Berlin"], ["Asia/Tokyo", "Tokyo"]];
const DAY_SETS: Record<string, { label: string; dayCount: number; hiddenDays: number[] }> = {
  week: { label: "Week", dayCount: 7, hiddenDays: [] },
  work: { label: "Work week", dayCount: 7, hiddenDays: [0, 6] },
  four: { label: "4 days", dayCount: 4, hiddenDays: [] },
  two: { label: "2 weeks", dayCount: 14, hiddenDays: [] },
};
const TASKS = [
  { id: "t1", title: "Write release notes", duration: 90, type: "focus", label: "90 min" },
  { id: "t2", title: "Customer call", duration: 30, type: "call", label: "30 min" },
  { id: "t3", title: "Offsite", durationDays: 2, allDay: true, label: "2 days" },
  { id: "t4", title: "Design review", duration: 60, type: "meeting", label: "60 min" },
];

export function CalendarSchedulerFreePage() {
  const { log, add, clear } = useLog();
  const [tz, setTz] = useState("local");
  const [days, setDays] = useState("week");
  const [fmt, setFmt] = useState("");
  const [rtl, setRtl] = useState(false);
  const [tasks, setTasks] = useState(TASKS);
  // The calendar owns the events; this keeps the latest list for when it remounts (time format, direction)
  const events = useRef<TuiCalendarEvent[]>(freeEvents());
  const api = useRef<TuiCalendarUI>(null);
  const teamB = useRef<TuiCalendarEvent[]>([{ id: "b1", title: "Team B sync", start: at(0, 840), end: at(0, 900), color: "teal" }]);
  const list = useRef<HTMLUListElement>(null);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!list.current) return;
    const drag = makeDraggable(list.current, { itemSelector: ".sched-task", onDropped: ({ el }) => setTasks((t) => t.filter((x) => x.id !== el.dataset.id)) });
    return () => drag.destroy();
  }, []);
  const exportIcs = () => {
    const ui = api.current;
    if (!ui) return;
    const blob = new Blob([ui.exportICS({ name: "Demo" })], { type: "text/calendar" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "calendar.ics" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    add("exported", ui.getEvents().length, "events");
  };
  const importIcs = async (file: File | undefined) => {
    const ui = api.current;
    if (!file || !ui) return;
    const added = parseICS(await file.text())
      .map((r, i) => normalizeEvent(r, {}, `ics-${i}`, 60, ui.getTimeZone()))
      .filter((e): e is TuiCalendarEvent => !!e);
    ui.setEvents([...ui.getEvents(), ...added]);
    add("imported", added.length, "events from", file.name);
  };
  const set = DAY_SETS[days];
  return (
    <>
      <PageTitle title="Calendar: free scheduler" text="Scheduling features of the free package: recurrence rules, time zones, work week, 12 or 24 hours, right to left, blocked time, drag from a list and between calendars, and iCalendar import and export." />
      <Card className="panel demo-controls">
        <label className="choice">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            Time zone
          </Text>
          <Select size="sm" value={tz} onChange={(e) => (setTz(e.target.value), add("time zone", e.target.value))} aria-label="Time zone">
            {TIME_ZONES.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
        </label>
        <label className="choice">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            Days
          </Text>
          <Select size="sm" value={days} onChange={(e) => setDays(e.target.value)} aria-label="Days">
            {Object.entries(DAY_SETS).map(([v, d]) => (
              <option key={v} value={v}>
                {d.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="choice">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            Time
          </Text>
          <Select size="sm" value={fmt} onChange={(e) => setFmt(e.target.value)} aria-label="Time format">
            <option value="">Locale</option>
            <option value="12h">12-hour</option>
            <option value="24h">24-hour</option>
          </Select>
        </label>
        <Switch size="sm" intent="primary" checked={rtl} onChange={setRtl} label="Right to left" />
        <span className="row sched-actions">
          <Button size="sm" variant="outline" onClick={exportIcs}>
            Export .ics
          </Button>
          <Button size="sm" variant="outline" onClick={() => file.current?.click()}>
            Import .ics
          </Button>
          <input ref={file} type="file" accept=".ics,text/calendar" hidden onChange={(e) => (importIcs(e.target.files?.[0]), (e.target.value = ""))} aria-label="Import .ics file" />
        </span>
      </Card>
      <Text as="p" size="sm" color="secondary" className="cplay__note">
        Recurring events use RRULE patterns (weekdays, 2nd Tuesday, last workday, yearly). Lunch is blocked time (a background event), Dec 25 a holiday. Drag tasks from the list onto the calendar, or an event onto Team B. Keyboard: arrows move through days and hours, Enter creates, Alt+arrows move a focused event, PageUp/PageDown change the week.
      </Text>
      <div className="sched-layout">
        <Card className="panel calendar-stage">
          <TuiCalendar
            key={`${fmt}|${rtl}`}
            ref={api}
            view="week"
            views={["day", "week", "month", "listWeek"]}
            toolbar={{ left: "today prev,next title", right: "newEvent day,week,month,listWeek" }}
            buttonText={{ listWeek: "List" }}
            events={events.current}
            eventTypes={TYPES}
            eventForm={eventForm}
            creatable
            droppable
            weekStartsOn={1}
            timeZone={tz}
            dayCount={set.dayCount}
            hiddenDays={set.hiddenDays}
            timeFormat={fmt ? (fmt as "12h" | "24h") : undefined}
            direction={rtl ? "rtl" : "ltr"}
            slotMinTime="07:00"
            slotMaxTime="20:00"
            maxEventsPerDay={3}
            height="34rem"
            onChange={(l) => (events.current = l)}
            onEventCreate={(e) => add("created", e.title)}
            onEventUpdate={(e) => add("updated", e.title, e.start, e.recurrence ? "(series)" : "")}
            onEventDelete={(e) => add("deleted", e.title)}
            onEventReceive={(e) => add("received", e.title, e.start)}
            onEventLeave={(e) => add("moved to Team B", e.title)}
          />
        </Card>
        <aside className="sched-side">
          <Card as="section" className="panel">
            <Text as="h2" size="sm" weight="semibold">
              Unscheduled
            </Text>
            <ul className="sched-tasks" ref={list}>
              {tasks.map((t) => {
                const { id, label, ...data } = t;
                return (
                  <li key={id} className="sched-task" data-id={id} data-event={JSON.stringify(data)}>
                    {t.title} <small>{label}</small>
                  </li>
                );
              })}
            </ul>
            {!tasks.length && (
              <Text as="p" size="sm" color="tertiary">
                All tasks are scheduled.
              </Text>
            )}
          </Card>
          <Card as="section" className="panel">
            <Text as="h2" size="sm" weight="semibold">
              Team B
            </Text>
            <TuiCalendar view="day" toolbar={{ left: "today prev,next", right: "" }} events={teamB.current} droppable creatable slotMinTime="08:00" slotMaxTime="18:00" hourHeight={32} dayRange={false} height="18rem" onEventReceive={(e) => add("Team B received", e.title)} />
          </Card>
        </aside>
      </div>
      <div className="cplay__bottom sched-bottom">
        <CodeBlock>{`<TuiCalendar
  view="week"
  droppable                        // accept makeDraggable() items and events from other calendars
  timeZone="America/New_York"      // IANA zone; live prop
  hiddenDays={[0, 6]}              // work week
  dayCount={4}                     // 4 days (14 = two weeks)
  timeFormat="24h"
  direction="rtl"
  events={[
    { id: "s", title: "Standup", start: "2026-12-14T09:00", end: "2026-12-14T09:15",
      recurrence: { frequency: "weekly", byWeekday: ["MO", "WE", "FR"] } },
    { id: "r", title: "Review", start: "2026-12-08T15:00", end: "2026-12-08T16:00",
      recurrence: { rrule: "FREQ=MONTHLY;BYDAY=2TU" } },
    { id: "l", title: "Lunch", start: "2026-12-14T12:00", end: "2026-12-14T13:00",
      display: "background", recurrence: { frequency: "daily" } },
  ]}
/>
makeDraggable(listElement, { itemSelector: ".task" });  // data-event='{"title":"Call","duration":30}'
const ics = ui.exportICS({ name: "Team" });`}</CodeBlock>
        <LogPanel log={log} clear={clear} empty="Changes show up here." />
      </div>
    </>
  );
}

// ------------------------------------------------------------------ Pro: the resource scheduler
const FLOORS = ["Ground floor", "First floor", "Second floor"];
const COLORS = ["#f59e0b", "teal", "info", "rose", "indigo"];
const makeRooms = (n: number): TuiResource[] =>
  Array.from({ length: n }, (_, i) => ({ id: `room-${i + 1}`, title: `Room ${i + 1}`, color: COLORS[i % 5], meta: { floor: FLOORS[i % 3], seats: 4 + ((i * 3) % 12) } }) as TuiResource);
const makeBookings = (rooms: TuiResource[]): TuiCalendarEvent[] =>
  rooms.flatMap((r, i) =>
    [0, 1, 2].map((k) => {
      const start = 8 + ((i + k * 3) % 9);
      const d = ((i + k) % 5) - 1;
      return { id: `${r.id}-${k}`, title: ["Workshop", "Interview", "Planning", "Training", "Client visit"][(i + k) % 5], start: at(d, start * 60), end: at(d, (start + 1 + (k % 2)) * 60 + 30), resourceId: r.id };
    }),
  );
const SCHEDULER_VIEWS: [TuiCalendarView, string, string][] = [
  ["timelineDay", "Timeline day", "Day"],
  ["timelineWeek", "Timeline week", "Week"],
  ["timelineMonth", "Timeline month", "Month"],
  ["timelineYear", "Timeline year", "Year"],
  ["resourceDayGridWeek", "Resource week grid", "Week grid"],
  ["resourceDayGridMonth", "Resource month grid", "Month grid"],
];

export function CalendarSchedulerProPage() {
  const { log, add, clear } = useLog();
  const [view, setView] = useState<TuiCalendarView>("timelineWeek");
  const [group, setGroup] = useState(true);
  const [many, setMany] = useState(false);
  const [selected, setSelected] = useState(0);
  const api = useRef<TuiCalendarUI>(null);
  const rooms = useMemo(() => makeRooms(many ? 2000 : 15), [many]);
  // The calendar owns the events, so undo and redo keep working
  const events = useMemo(() => makeBookings(rooms), [rooms]);
  useEffect(() => add(`${rooms.length} rooms${rooms.length > 300 ? " (only the rows in view are built)" : ""}`), [rooms.length]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <PageTitle title="Calendar: Pro scheduler" text="Resource scheduling for planners: timelines from a day to a year, resource day grid, grouped rows and extra columns, 2,000 rooms, undo and redo, Alt+drag copies, multi-select and print. Pro needs a license key (VITE_TCAL_LICENSE)." />
      <Card className="panel demo-controls">
        <label className="choice">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            View
          </Text>
          <Select size="sm" value={view} onChange={(e) => setView(e.target.value as TuiCalendarView)} aria-label="View">
            {SCHEDULER_VIEWS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
        </label>
        <Switch size="sm" intent="primary" checked={group} onChange={setGroup} label="Group by floor" />
        <Switch size="sm" intent="primary" checked={many} onChange={setMany} label="2,000 rooms" />
        <span className="row sched-actions">
          <Text as="span" size="xs" color="tertiary" aria-live="polite">
            {selected ? `${selected} selected` : ""}
          </Text>
          <Button size="sm" variant="outline" onClick={() => api.current?.undo() || add("nothing to undo")}>
            Undo
          </Button>
          <Button size="sm" variant="outline" onClick={() => api.current?.redo() || add("nothing to redo")}>
            Redo
          </Button>
          <Button size="sm" variant="outline" onClick={() => api.current?.print()}>
            Print
          </Button>
        </span>
      </Card>
      <Text as="p" size="sm" color="secondary" className="cplay__note">
        Hold Alt (Option) while dragging to drop a copy. Cmd/Ctrl+click selects several bookings; drag one to move them all, Delete removes them. Ctrl/Cmd+Z undoes any change. With 2,000 rooms only the rows in view are built.
      </Text>
      <Card className="panel calendar-stage">
        <TuiCalendar
          key={`${group}|${many}`}
          ref={api}
          plugins={[proPlugin]}
          view={view}
          views={SCHEDULER_VIEWS.map(([v]) => v)}
          toolbar={{ left: "today prev,next title", right: SCHEDULER_VIEWS.map(([v]) => v).join(",") }}
          buttonText={Object.fromEntries(SCHEDULER_VIEWS.map(([v, , short]) => [v, short]))}
          resources={rooms}
          events={events}
          resourceAreaColumns={[{ field: "title", header: "Room" }, { field: "meta.seats", header: "Seats", width: 56 }]}
          resourceGroupField={group ? "meta.floor" : undefined}
          resourceAreaWidth={220}
          creatable
          weekStartsOn={1}
          businessHours
          dayRange={false}
          slotMinTime="07:00"
          slotMaxTime="20:00"
          height="36rem"
          onEventUpdate={(e) => add("updated", e.title, e.start, e.resourceId ?? "")}
          onEventCreate={(e) => add("created", e.title, e.start)}
          onEventDelete={(e) => add("deleted", e.title)}
          onSelectionChange={(l) => setSelected(l.length)}
          onViewChange={setView}
        />
      </Card>
      <div className="cplay__bottom sched-bottom">
        <CodeBlock>{`import { enablePro } from "@tantuui/calendar/pro";
enablePro({ licenseKey });

<TuiCalendar
  view="timelineYear"                       // or resourceDayGridWeek, resourceDayGridMonth ...
  resources={rooms}                         // an array, a function or a URL; 2,000+ rows are virtual
  events={bookings}
  resourceAreaColumns={[{ field: "title", header: "Room" }, { field: "meta.seats", header: "Seats", width: 56 }]}
  resourceGroupField="meta.floor"           // a header row per floor
  creatable
/>
// ui.undo(), ui.redo(), ui.print()  ·  Alt+drag copies  ·  Cmd/Ctrl+click selects several`}</CodeBlock>
        <LogPanel log={log} clear={clear} empty="Move, resize or create bookings to see the callbacks." />
      </div>
    </>
  );
}
