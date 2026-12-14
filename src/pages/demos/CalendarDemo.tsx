import { Chip, Select, Switch, Text } from "@tantuui/react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { addDays, toDateKey, type TuiCalendarEvent, type TuiCalendarView, type TuiResource } from "@tantuui/calendar";
import { pro } from "@tantuui/calendar/pro";
import { TuiCalendar } from "@tantuui/calendar/react";
import { CodeBlock } from "../../components";

// Pro is enabled for the Pro tab only. It needs VITE_TCAL_LICENSE (a key for your domain);
// without it the Pro tab shows a notice instead of the timeline.
const proPlugin = pro({ licenseKey: (import.meta.env.VITE_TCAL_LICENSE as string | undefined) || undefined, purchaseUrl: "#/contact" });

const pad = (n: number) => String(n).padStart(2, "0");
const day = (n: number) => toDateKey(addDays(new Date(), n));
const at = (n: number, min: number) => `${day(n)}T${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;
const TYPES = {
  meeting: { label: "Meeting", color: "indigo", icon: "👥" },
  call: { label: "Client call", color: "orange", icon: "📞" },
  focus: { label: "Focus time", color: "teal", icon: "🎧" },
  session: { label: "Session", color: "info", icon: "🎙" },
};

function teamEvents(): TuiCalendarEvent[] {
  return [
    { id: "standup", title: "Team standup", type: "meeting", start: at(-14, 540), end: at(-14, 555), recurrence: { frequency: "daily", until: day(60) } },
    { id: "c1", title: "Call with Northwind", type: "call", start: at(0, 660), end: at(0, 720) },
    { id: "f1", title: "Deep work", type: "focus", start: at(1, 570), end: at(1, 720) },
    { id: "d1", title: "Design review", type: "meeting", start: at(0, 780), end: at(0, 870) },
    { id: "r1", title: "Release 2.4", start: at(2, 900), end: at(2, 960), color: "success" },
    { id: "o1", title: "Offsite", start: day(4), end: day(5), allDay: true, color: "rose" },
  ];
}
const ROOMS: TuiResource[] = [
  { id: "sa", title: "Studio A", color: "#f59e0b" },
  { id: "sb", title: "Studio B", color: "teal" },
  { id: "sc", title: "Studio C", color: "info" },
  { id: "lab", title: "Sound lab", color: "rose" },
];
function roomEvents(): TuiCalendarEvent[] {
  const topics = ["Podcast recording", "Product shoot", "Voice-over", "Live stream", "Rehearsal"];
  return ROOMS.flatMap((r, i) =>
    [0, 1].flatMap((d) =>
      [0, 1, 2].map((k) => {
        const start = 420 + i * 50 + k * 220 + d * 30;
        return { id: `${r.id}-${d}-${k}`, title: topics[(i + k + d) % topics.length], type: "session", resourceId: r.id, start: at(d, start), end: at(d, start + 90 + ((i + k) % 3) * 30) };
      }),
    ),
  );
}

export function CalendarDemo() {
  // ?edition=pro opens the Pro tab, so it can be linked to
  const [params, setParams] = useSearchParams();
  const tab = params.get("edition") === "pro" ? "pro" : "free";
  const setTab = (t: "free" | "pro") => setParams(t === "pro" ? { edition: "pro" } : {}, { replace: true });
  const [creatable, setCreatable] = useState(true);
  const [editable, setEditable] = useState(true);
  const [proView, setProView] = useState<TuiCalendarView>("timelineDay");
  const [events, setEvents] = useState(teamEvents);
  const rooms = useMemo(roomEvents, []);

  return (
    <div className="demo-stack">
      <div className="panel demo-controls">
        <div className="chips" role="tablist" aria-label="Edition">
          <Chip label="Free" size="sm" variant="outlined" intent="success" isSelected={tab === "free"} onClick={() => setTab("free")} />
          <Chip label="Pro" size="sm" variant="outlined" intent="warning" isSelected={tab === "pro"} onClick={() => setTab("pro")} />
        </div>
        {tab === "free" ? (
          <>
            <Switch size="sm" intent="primary" checked={creatable} onChange={setCreatable} label="Create events" />
            <Switch size="sm" intent="primary" checked={editable} onChange={setEditable} label="Edit events" />
          </>
        ) : (
          <label className="choice">
            <Text as="span" size="xs" weight="semibold" color="secondary">
              View
            </Text>
            <Select size="sm" value={proView} onChange={(e) => setProView(e.target.value as TuiCalendarView)} aria-label="Pro view">
              <option value="timelineDay">Timeline day (48 h)</option>
              <option value="timelineWeek">Timeline week</option>
              <option value="resourceDay">Resource columns</option>
            </Select>
          </label>
        )}
      </div>
      <div className="panel calendar-stage">
        {tab === "free" ? (
          <TuiCalendar
            key="free"
            view="week"
            views={["day", "week", "month", "agenda", "year", "listWeek"]}
            toolbar={{ left: "today prev,next title", right: "newEvent day,week,month,agenda,year,listWeek" }}
            buttonText={{ listWeek: "List" }}
            events={events}
            eventTypes={TYPES}
            creatable={creatable}
            editable={editable}
            weekStartsOn={1}
            slotMinTime="07:00"
            slotMaxTime="21:00"
            businessHours
            height="34rem"
            onEventCreate={(e) => setEvents((l) => [...l, e])}
            onEventUpdate={(e) => setEvents((l) => l.map((x) => (x.id === e.id ? e : x)))}
            onEventDelete={(e) => setEvents((l) => l.filter((x) => x.id !== e.id))}
          />
        ) : (
          <TuiCalendar
            key="pro" // a separate calendar: plugins are read when it mounts
            plugins={[proPlugin]}
            view={proView}
            views={["timelineDay", "timelineWeek", "resourceDay"]}
            toolbar={{ left: "today prev,next title", right: "fullscreen" }}
            resources={ROOMS}
            events={rooms}
            eventTypes={TYPES}
            resourceAreaHeader="Rooms"
            eventOverlap={false}
            height="26rem"
          />
        )}
      </div>
      <CodeBlock>
        {tab === "free"
          ? `import { TuiCalendar } from "@tantuui/calendar/react";
import "@tantuui/calendar/calendar.css";

<TuiCalendar view="week" events={events} creatable={${creatable}} editable={${editable}}
  onEventCreate={(e) => setEvents((l) => [...l, e])} />`
          : `import { pro } from "@tantuui/calendar/pro";
const proPlugin = pro({ licenseKey });

<TuiCalendar plugins={[proPlugin]} view="${proView}" resources={rooms} events={sessions} />`}
      </CodeBlock>
    </div>
  );
}
