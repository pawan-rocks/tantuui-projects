// The FullCalendar-style API: new TuiFullCalendar(el, options) with FullCalendar option and callback names,
// so an app that uses FullCalendar can switch with few changes. Mounted from a React effect here;
// it works the same in plain JS, Vue or Angular.
import { Button, Text } from "@tantuui/react";
import { useEffect, useRef, useState } from "react";
import { TuiFullCalendar } from "@tantuui/calendar/fullcalendar";
import { Card, CodeBlock, PageTitle } from "../../components";
import { day } from "./data";

/** Sample events in FullCalendar's format: extendedProps for extra fields, all-day `end` exclusive */
const fcEvents = () => [
  { id: "1", title: "Podcast recording", start: `${day(0)}T10:00:00`, end: `${day(0)}T12:00:00`, color: "#f59e0b", extendedProps: { code: "S-104" } },
  { id: "2", title: "Offsite", start: day(1), end: day(3), allDay: true },
  { id: "3", title: "Client call", start: `${day(1)}T14:00:00`, end: `${day(1)}T14:45:00` },
  { id: "4", title: "Design review", start: `${day(2)}T09:30:00`, end: `${day(2)}T11:00:00`, color: "#6366f1" },
  { id: "5", title: "Release", start: `${day(3)}T16:00:00`, end: `${day(3)}T17:00:00`, color: "#16a34a" },
];

const CODE = `import { TuiFullCalendar } from "@tantuui/calendar/fullcalendar";

const calendar = new TuiFullCalendar(el, {
  initialView: "timeGridWeek",
  headerToolbar: { left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek" },
  editable: true,
  selectable: true,
  events: (info, success) => success(loadEvents(info.startStr, info.endStr)),  // function source
  eventContent: (arg) => ({ html: \`<b>\${arg.event.title}</b><div>\${arg.timeText}</div>\` }),
  eventClick: (info) => console.log(info.event.title),
  dateClick: (info) => console.log(info.dateStr),
  select: (info) => console.log(info.startStr, info.endStr),
  eventDrop: (info) => console.log(info.delta.days),
});
calendar.render();`;

export function CalendarFullCalendarPage() {
  const host = useRef<HTMLDivElement>(null);
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    if (!host.current) return;
    const add = (...a: unknown[]) => setLog((l) => [`${new Date().toLocaleTimeString()}  ${a.join(" ")}`, ...l].slice(0, 40));
    const calendar = new TuiFullCalendar(host.current, {
      initialView: "timeGridWeek",
      headerToolbar: { left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek" },
      editable: true,
      selectable: true,
      nowIndicator: true,
      businessHours: true,
      slotMinTime: "07:00:00",
      slotMaxTime: "20:00:00",
      height: 560,
      // Function source, like FullCalendar's: called with the visible range
      events: (info: { startStr: string; endStr: string }, success: (events: unknown[]) => void) => {
        add("fetch", info.startStr, "to", info.endStr);
        success(fcEvents());
      },
      eventContent: (arg: { event: { title: string }; timeText: string }) => {
        const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
        return { html: `<b>${esc(arg.event.title)}</b><div>${esc(arg.timeText)}</div>` };
      },
      eventClick: (info: { event: { title: string } }) => add("eventClick", info.event.title),
      dateClick: (info: { dateStr: string }) => add("dateClick", info.dateStr),
      select: (info: { startStr: string; endStr: string }) => add("select", info.startStr, "to", info.endStr),
      eventDrop: (info: { event: { title: string }; delta: { days: number } }) => add("eventDrop", info.event.title, "by", info.delta.days, "days"),
      eventResize: (info: { event: { title: string } }) => add("eventResize", info.event.title),
      datesSet: (info: { view: { type: string; title: string } }) => add("datesSet", info.view.type, info.view.title),
    });
    calendar.render();
    return () => calendar.destroy();
  }, []);

  return (
    <>
      <PageTitle title="Calendar: FullCalendar-style API" text="new TuiFullCalendar(el, options) with FullCalendar's option and callback names: views, toolbar, event sources, eventContent, eventClick, dateClick, select, eventDrop. Switch from FullCalendar with few changes." />
      <Card className="panel calendar-stage">
        <div ref={host} />
      </Card>
      <div className="cplay__bottom">
        <CodeBlock>{CODE}</CodeBlock>
        <Card as="section" className="panel cplay__log" aria-label="Callback log">
          <div className="cplay__log-head">
            <Text as="h2" size="sm" weight="semibold">
              Callbacks
            </Text>
            {log.length > 0 && (
              <Button size="xs" variant="plain" onClick={() => setLog([])}>
                Clear
              </Button>
            )}
          </div>
          <ol>
            {log.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ol>
        </Card>
      </div>
    </>
  );
}
