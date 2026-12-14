import { Chip, Pill, Select, Switch, Text } from "@tantuui/react";
import { useState, type CSSProperties } from "react";
import type { TuiCalendarView } from "@tantuui/calendar";
import { listThemes, type TuiEventDialogInfo, type TuiEventTemplateContext } from "@tantuui/calendar/dom";
import { TuiCalendar } from "@tantuui/calendar/react";
import { CodeBlock, PageTitle } from "../../components";
import { EVENT_TYPES, proPlugin, roomEvents, ROOMS, teamEvents, type Ev, type Meta } from "./data";
import { EventModal } from "./EventModal";

/** A card drawn by a React component (eventComponent) */
function Card({ event, timeLabel, color, compact }: TuiEventTemplateContext<Meta>) {
  return (
    <div className={`ccard${compact ? " ccard--compact" : ""}`} style={{ "--c": color } as CSSProperties}>
      <span className="ccard__title">{event.title}</span>
      {!compact && <span className="ccard__time">{timeLabel}</span>}
      {!compact && event.meta?.status && <Pill size="xs" variant="subtle" intent={event.meta.status === "live" ? "success" : event.meta.status === "done" ? "default" : "info"} label={event.meta.status} />}
    </div>
  );
}

function useEvents(initial: () => Ev[]) {
  const [events, setEvents] = useState(initial);
  return {
    events,
    onEventCreate: (e: Ev) => setEvents((l) => [...l, e]),
    onEventUpdate: (e: Ev) => setEvents((l) => l.map((x) => (x.id === e.id ? e : x))),
    onEventDelete: (e: Ev) => setEvents((l) => l.filter((x) => x.id !== e.id)),
  };
}

export function CalendarFreePage() {
  const data = useEvents(teamEvents);
  const [creatable, setCreatable] = useState(true);
  const [editable, setEditable] = useState(true);
  const [cards, setCards] = useState(false);
  const [theme, setTheme] = useState("light");
  const themes = listThemes();

  return (
    <>
      <PageTitle title="Calendar: free demo" text="Everything in the free package: all day, week, month, agenda, year and list views, creating and editing, recurring events, themes and your own cards." />
      <div className="panel demo-controls">
        <Switch size="sm" intent="primary" checked={creatable} onChange={setCreatable} label="Create events" />
        <Switch size="sm" intent="primary" checked={editable} onChange={setEditable} label="Edit events" />
        <Switch size="sm" intent="primary" checked={cards} onChange={setCards} label="React cards" />
        <label className="choice">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            Theme
          </Text>
          <Select size="sm" value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Theme">
            {themes.map((t) => (
              <option key={t.name} value={t.name}>
                {t.label}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <div className="panel calendar-stage">
        <TuiCalendar<Meta>
          key={cards ? "cards" : "plain"}
          view="week"
          views={["day", "week", "month", "agenda", "year", "listWeek"]}
          toolbar={{ left: "today prev,next title", right: "newEvent day,week,month,agenda,year,listWeek" }}
          buttonText={{ listWeek: "List" }}
          {...data}
          eventTypes={EVENT_TYPES}
          creatable={creatable}
          editable={editable}
          theme={theme}
          eventComponent={cards ? Card : undefined}
          weekStartsOn={1}
          weekNumbers
          businessHours
          slotMinTime="07:00"
          slotMaxTime="21:00"
          height="36rem"
        />
      </div>
      <CodeBlock>{`<TuiCalendar
  view="week"
  events={events}
  creatable={${creatable}}
  editable={${editable}}
  theme="${theme}"${cards ? "\n  eventComponent={Card}" : ""}
  onEventCreate={(e) => setEvents((l) => [...l, e])}
  onEventUpdate={(e) => setEvents((l) => l.map((x) => (x.id === e.id ? e : x)))}
/>`}</CodeBlock>
    </>
  );
}

export function CalendarProPage() {
  const rooms = useEvents(roomEvents);
  const team = useEvents(teamEvents);
  const [tab, setTab] = useState<"timeline" | "columns" | "dialog">("timeline");
  const [timelineView, setTimelineView] = useState<TuiCalendarView>("timelineDay");
  const [showResources, setShowResources] = useState(true);
  const [long, setLong] = useState(true);
  const [dialog, setDialog] = useState<TuiEventDialogInfo<Meta> | null>(null);

  return (
    <>
      <PageTitle title="Calendar: Pro demo" text="Resource timelines, resource columns, 48-hour days and your own event dialog. Pro needs a license key (VITE_TCAL_LICENSE)." />
      <div className="panel demo-controls">
        <div className="chips" role="tablist" aria-label="Pro feature">
          {(
            [
              ["timeline", "Resource timeline"],
              ["columns", "Resource columns"],
              ["dialog", "Your own dialog"],
            ] as const
          ).map(([k, l]) => (
            <Chip key={k} label={l} size="sm" variant="outlined" intent="warning" isSelected={tab === k} onClick={() => setTab(k)} />
          ))}
        </div>
        {tab === "timeline" && (
          <>
            <label className="choice">
              <Text as="span" size="xs" weight="semibold" color="secondary">
                View
              </Text>
              <Select size="sm" value={timelineView} onChange={(e) => setTimelineView(e.target.value as TuiCalendarView)} aria-label="Timeline view">
                <option value="timelineDay">Day</option>
                <option value="timelineWeek">Week</option>
                <option value="timelineMonth">Month</option>
              </Select>
            </label>
            <Switch size="sm" intent="primary" checked={showResources} onChange={setShowResources} label="Resource column" />
            <Switch size="sm" intent="primary" checked={long} onChange={setLong} label="48-hour day" />
          </>
        )}
      </div>
      <div className="panel calendar-stage">
        {tab === "timeline" && (
          <TuiCalendar<Meta>
            key="timeline"
            plugins={[proPlugin]}
            view={timelineView}
            views={["timelineDay", "timelineWeek", "timelineMonth"]}
            toolbar={{ left: "today prev,next title", right: "fullscreen" }}
            resources={ROOMS}
            {...rooms}
            eventTypes={EVENT_TYPES}
            resourceAreaHeader="Rooms"
            resourceAreaVisible={showResources}
            dayRange={long ? { anchor: "day", duration: 2880, step: 1440 } : false}
            eventOverlap={false}
            businessHours
            height="30rem"
          />
        )}
        {tab === "columns" && (
          <TuiCalendar<Meta>
            key="columns"
            plugins={[proPlugin]}
            view="resourceDay"
            views={["resourceDay", "resourceWeek"]}
            toolbar={{ left: "today prev,next title", right: "resourceDay,resourceWeek" }}
            buttonText={{ resourceDay: "Day", resourceWeek: "Week" }}
            resources={ROOMS.filter((r) => r.parentId)}
            {...rooms}
            eventTypes={EVENT_TYPES}
            dayRange={false}
            slotMinTime="07:00"
            slotMaxTime="22:00"
            creatable
            height="34rem"
          />
        )}
        {tab === "dialog" && (
          <TuiCalendar<Meta>
            key="dialog"
            plugins={[proPlugin]}
            view="week"
            views={["day", "week", "month"]}
            toolbar={{ left: "today prev,next title", right: "newEvent day,week,month" }}
            {...team}
            eventTypes={EVENT_TYPES}
            creatable
            dayRange={false}
            slotMinTime="08:00"
            slotMaxTime="19:00"
            height="34rem"
            eventDialog={setDialog}
          />
        )}
      </div>
      <EventModal info={dialog} onClose={() => setDialog(null)} />
      <CodeBlock>
        {tab === "timeline"
          ? `<TuiCalendar plugins={[proPlugin]} view="${timelineView}" resources={rooms} events={sessions}
  resourceAreaVisible={${showResources}} dayRange={${long ? "{ anchor: \"day\", duration: 2880 }" : "false"}} />`
          : tab === "columns"
            ? `<TuiCalendar plugins={[proPlugin]} view="resourceDay" resources={rooms} events={sessions} creatable />`
            : `<TuiCalendar plugins={[proPlugin]} creatable eventDialog={(info) => setDialog(info)} />
<EventModal info={dialog} />   // info.save(patch), info.remove()`}
      </CodeBlock>
    </>
  );
}
