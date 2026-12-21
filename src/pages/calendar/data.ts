// Sample calendar data, generated around today.
import { addDays, toDateKey, type TuiCalendarEvent, type TuiCalendarView, type TuiResource } from "@tantuui/calendar-pro";
import { unregisterPlugin, type TuiEventType } from "@tantuui/calendar-pro/dom";
import { pro } from "@tantuui/calendar-pro/pro";

export interface Meta {
  host?: string;
  status?: "planned" | "live" | "done";
}
export type Ev = TuiCalendarEvent<Meta>;

const pad = (n: number) => String(n).padStart(2, "0");
export const day = (n: number) => toDateKey(addDays(new Date(), n));
export const at = (n: number, min: number) => `${day(n)}T${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;

export const EVENT_TYPES: Record<string, TuiEventType> = {
  meeting: { label: "Meeting", color: "indigo", icon: "👥" },
  call: { label: "Client call", color: "orange", icon: "📞" },
  focus: { label: "Focus time", color: "teal", icon: "🎧" },
  release: { label: "Release", color: "success", icon: "🚀" },
  session: { label: "Session", color: "info", icon: "🎙" },
  pawan : { label: "p1", color: "info", icon: "🎙" },
  pawan1 : { label: "p2", color: "info", icon: "🎙" },
};

export function teamEvents(): Ev[] {
  return [
    { id: "standup", title: "Team standup", type: "meeting", start: at(-14, 540), end: at(-14, 555), recurrence: { frequency: "daily", until: day(60) } },
    { id: "review", title: "Weekly review", type: "meeting", start: at(-12, 960), end: at(-12, 1020), recurrence: { frequency: "weekly", until: day(90) } },
    { id: "c1", title: "Call with Northwind", type: "call", start: at(0, 660), end: at(0, 720), location: "Room Atlas", meta: { host: "Mira Shah", status: "planned" } },
    { id: "c2", title: "Call with Globex", type: "call", start: at(1, 840), end: at(1, 900), location: "Online", meta: { host: "Leo Park", status: "planned" } },
    { id: "f1", title: "Deep work", type: "focus", start: at(1, 570), end: at(1, 720) },
    { id: "f2", title: "Roadmap writing", type: "focus", start: at(2, 600), end: at(2, 780) },
    { id: "d1", title: "Design review", type: "meeting", start: at(0, 780), end: at(0, 870), location: "Room Borealis", meta: { host: "Ana Ruiz", status: "live" } },
    { id: "r1", title: "Version 2.4 release", type: "release", start: at(3, 900), end: at(3, 960) },
    { id: "o1", title: "Offsite", start: day(5), end: day(6), allDay: true, color: "rose" },
    { id: "p1", title: "Planning week", start: day(-3), end: day(-1), allDay: true, color: "teal" },
    { id: "late", title: "Overdue report", start: day(-1), end: day(-1), allDay: true, status: "overdue" },
  ];
}

export const ROOMS: TuiResource[] = [
  { id: "f1", title: "Floor 1" },
  { id: "sa", title: "Studio A", parentId: "f1", color: "#f59e0b" },
  { id: "sb", title: "Studio B", parentId: "f1", color: "teal" },
  { id: "f2", title: "Floor 2" },
  { id: "sc", title: "Studio C", parentId: "f2", color: "info" },
  { id: "lab", title: "Sound lab", parentId: "f2", color: "rose" },
];
const HOSTS = ["Mira Shah", "Leo Park", "Ana Ruiz", "Tomas Berg"];
const TOPICS = ["Podcast recording", "Product shoot", "Voice-over", "Live stream", "Rehearsal"];

export function roomEvents(): Ev[] {
  const rooms = ROOMS.filter((r) => r.parentId);
  return rooms.flatMap((r, i) =>
    [-1, 0, 1, 2, 3].flatMap((d) =>
      [0, 1, 2].map((k) => {
        const start = 420 + ((i * 50 + k * 230 + d * 40) % 600);
        return {
          id: `${r.id}-${d}-${k}`,
          title: TOPICS[(i + k + d + 5) % TOPICS.length],
          type: "session",
          resourceId: r.id,
          start: at(d, start),
          end: at(d, start + 75 + ((i + k) % 3) * 30),
          meta: { host: HOSTS[(i + k) % HOSTS.length], status: d < 0 ? "done" : d === 0 && k === 0 ? "live" : "planned" },
        } satisfies Ev;
      }),
    ),
  );
}

export const FREE_VIEWS: [TuiCalendarView, string][] = [
  ["day", "Day"],
  ["week", "Week"],
  ["month", "Month"],
  ["agenda", "Agenda"],
  ["year", "Year grid"],
  ["yearStacked", "Year stacked"],
  ["yearContinuous", "Year continuous"],
  ["listDay", "List day"],
  ["listWeek", "List week"],
  ["listMonth", "List month"],
  ["listYear", "List year"],
];
export const PRO_VIEWS: [TuiCalendarView, string][] = [
  ["timelineDay", "Timeline day"],
  ["timelineWeek", "Timeline week"],
  ["timelineMonth", "Timeline month"],
  ["resourceDay", "Resource columns day"],
  ["resourceWeek", "Resource columns week"],
];

/** Pro for the Pro pages only. Needs VITE_TCAL_LICENSE (a key for your domain); without it Pro stays off. */
export const PRO_OPTIONS = { licenseKey: (import.meta.env.VITE_TCAL_LICENSE as string | undefined) || undefined, purchaseUrl: "/contact" };
export const proPlugin = pro(PRO_OPTIONS);
/** Name of the Pro plugin, for unregisterPlugin */
export const PRO_PLUGIN_NAME = "tantuui-calendar-pro";
// Importing @tantuui/calendar-pro turns Pro on for every calendar. The free pages must stay free, so switch it off
// here; Pro pages pass plugins={[proPlugin]}, and the FullCalendar page calls enablePro for its Pro edition.
unregisterPlugin(PRO_PLUGIN_NAME);
