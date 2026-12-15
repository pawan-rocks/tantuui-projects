// How to use @tantuui/calendar in each framework: install, mount, events, Pro.
import { Button, Text } from "@tantuui/react";
import { useState } from "react";
import { Card, CodeBlock, PageTitle } from "../../components";

interface Step {
  title: string;
  text?: string;
  code: string;
}
interface Framework {
  id: string;
  label: string;
  intro: string;
  steps: Step[];
}

const INSTALL: Step = { title: "Install", text: "One package for every framework. Free and Pro come together.", code: "npm install @tantuui/calendar" };

const PRO = (where: string, code: string): Step => ({
  title: "Pro",
  text: `${where} Pro views need a license key. Without one they show a notice. Keys work on localhost for development.`,
  code,
});

const FRAMEWORKS: Framework[] = [
  {
    id: "react",
    label: "React",
    intro: "React 18 and 19, Next.js, Remix and Vite. The component is part of the package: import it from @tantuui/calendar/react.",
    steps: [
      INSTALL,
      {
        title: "Use the component",
        text: "Every option is a prop. In Next.js App Router keep \"use client\" at the top.",
        code: `import { useState } from "react";
import { TuiCalendar, type TuiCalendarEvent } from "@tantuui/calendar/react";
import "@tantuui/calendar/calendar.css";

export function Schedule() {
  const [events, setEvents] = useState<TuiCalendarEvent[]>([
    { id: "1", title: "Standup", start: "2026-12-14T09:00", end: "2026-12-14T09:30" },
  ]);
  return (
    <TuiCalendar
      view="week"
      views={["day", "week", "month", "agenda"]}
      events={events}
      creatable
      onEventCreate={(e) => setEvents((l) => [...l, e])}
      onEventUpdate={(e) => setEvents((l) => l.map((x) => (x.id === e.id ? e : x)))}
      onEventDelete={(e) => setEvents((l) => l.filter((x) => x.id !== e.id))}
    />
  );
}`,
      },
      {
        title: "Your own card",
        code: `<TuiCalendar eventComponent={({ event, timeLabel }) => <b>{event.title} {timeLabel}</b>} />`,
      },
      PRO("Call enablePro() once, before the first calendar mounts.", `import { enablePro } from "@tantuui/calendar/pro";
enablePro({ licenseKey: import.meta.env.VITE_TCAL_LICENSE });

<TuiCalendar view="timelineDay" resources={rooms} events={events} />`),
    ],
  },
  {
    id: "vue",
    label: "Vue / Nuxt",
    intro: "Vue 3 and Nuxt 3. The component is in @tantuui/calendar/vue. Vue is an optional peer dependency.",
    steps: [
      INSTALL,
      {
        title: "Use the component",
        code: `<script setup lang="ts">
import { ref } from "vue";
import "@tantuui/calendar/calendar.css";
import { TuiCalendar, type TuiCalendarEvent } from "@tantuui/calendar/vue";

const events = ref<TuiCalendarEvent[]>([
  { id: "1", title: "Standup", start: "2026-12-14T09:00", end: "2026-12-14T09:30" },
]);
</script>

<template>
  <TuiCalendar v-model:events="events" view="week" creatable :options="{ weekStartsOn: 1 }">
    <!-- optional: your own card -->
    <template #event="{ event, timeLabel }">
      <b>{{ event.title }}</b> <small>{{ timeLabel }}</small>
    </template>
  </TuiCalendar>
</template>`,
      },
      { title: "Nuxt", text: "The calendar needs the DOM. Render it on the client only.", code: `<ClientOnly><TuiCalendar v-model:events="events" view="week" /></ClientOnly>` },
      PRO("Call enablePro() once in main.ts, or in plugins/calendar.client.ts for Nuxt.", `import { enablePro } from "@tantuui/calendar/pro";
enablePro({ licenseKey: import.meta.env.VITE_TCAL_LICENSE });`),
    ],
  },
  {
    id: "angular",
    label: "Angular",
    intro: "Angular 17.2 and later, standalone components, signals and SSR. The component is in @tantuui/calendar/angular.",
    steps: [
      INSTALL,
      {
        title: "Add the CSS",
        text: "In src/styles.css:",
        code: `@import "@tantuui/calendar/calendar.css";`,
      },
      {
        title: "Use the component",
        code: `import { Component, signal } from "@angular/core";
import type { TuiCalendarEvent } from "@tantuui/calendar";
import { TuiCalendarComponent } from "@tantuui/calendar/angular";

@Component({
  selector: "app-schedule",
  standalone: true,
  imports: [TuiCalendarComponent],
  template: \`
    <tantu-calendar-ng view="week" [events]="events()" [creatable]="true" (eventsChange)="events.set($event)">
      <ng-template #event let-event="event"><b>{{ event.title }}</b></ng-template>
    </tantu-calendar-ng>\`,
})
export class SchedulePage {
  events = signal<TuiCalendarEvent[]>([
    { id: "1", title: "Standup", start: "2026-12-14T09:00", end: "2026-12-14T09:30" },
  ]);
}`,
      },
      PRO("Call enablePro() in main.ts before bootstrapApplication.", `import { enablePro } from "@tantuui/calendar/pro";
enablePro({ licenseKey: environment.tcalLicense });`),
    ],
  },
  {
    id: "vanilla",
    label: "Vanilla JS",
    intro: "No framework. mountCalendar(element, options) returns an object to control the calendar. Call destroy() when the element goes away.",
    steps: [
      INSTALL,
      {
        title: "Mount it",
        text: "With a bundler (Vite, webpack, esbuild):",
        code: `import "@tantuui/calendar/calendar.css";
import { mountCalendar } from "@tantuui/calendar/dom";

const ui = mountCalendar(document.getElementById("calendar")!, {
  view: "week",
  views: ["day", "week", "month", "agenda"],
  creatable: true,
  events: [
    { id: "1", title: "Standup", start: "2026-12-14T09:00", end: "2026-12-14T09:30", recurrence: { frequency: "daily" } },
  ],
  onEventUpdate: (event) => saveToServer(event),
});

ui.setView("month");
ui.addEvent({ id: "2", title: "Offsite", start: "2026-12-16", end: "2026-12-17", allDay: true });
// ui.destroy() when you remove the element`,
      },
      { title: "Events from a server", code: `mountCalendar(el, {
  events: async ({ start, end }) =>
    (await fetch(\`/api/events?from=\${start.toISOString()}&to=\${end.toISOString()}\`)).json(),
});` },
      PRO("Load Pro once, then use Pro views.", `import { enablePro } from "@tantuui/calendar/pro";
enablePro({ licenseKey: "TANTUUI-PRO1...." });
mountCalendar(el, { view: "timelineDay", resources: rooms, events });`),
    ],
  },
  {
    id: "element",
    label: "Web component",
    intro: "A <tantu-calendar> custom element. Works in Svelte, Solid, Astro, Laravel Blade or any HTML page.",
    steps: [
      INSTALL,
      {
        title: "Register and use",
        code: `import "@tantuui/calendar/calendar.css";
import { defineCalendarElement } from "@tantuui/calendar/element";
defineCalendarElement();

<tantu-calendar view="week" creatable></tantu-calendar>

const el = document.querySelector("tantu-calendar");
el.events = [{ id: "1", title: "Standup", start: "2026-12-14T09:00", end: "2026-12-14T09:30" }];
el.addEventListener("eventcreate", (e) => save(e.detail));`,
      },
      PRO("Add the license key as an attribute after calling enablePro().", `import { enablePro } from "@tantuui/calendar/pro";
enablePro();

<tantu-calendar view="timelineDay" license-key="TANTUUI-PRO1...."></tantu-calendar>`),
    ],
  },
  {
    id: "fullcalendar",
    label: "FullCalendar API",
    intro: "Already use FullCalendar? TuiFullCalendar takes the same option and callback names, in any framework.",
    steps: [
      INSTALL,
      {
        title: "Switch the import",
        code: `import { TuiFullCalendar } from "@tantuui/calendar/fullcalendar";
import "@tantuui/calendar/calendar.css";

const calendar = new TuiFullCalendar(el, {
  initialView: "timeGridWeek",
  headerToolbar: { left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek" },
  editable: true,
  events: [{ id: "1", title: "Standup", start: "2026-12-14T09:00:00" }],
  eventClick: (info) => console.log(info.event.title),
});
calendar.render();`,
      },
    ],
  },
];

export function CalendarFrameworksPage() {
  const [id, setId] = useState(FRAMEWORKS[0].id);
  const fw = FRAMEWORKS.find((f) => f.id === id) ?? FRAMEWORKS[0];
  return (
    <>
      <PageTitle title="Calendar: framework guide" text="The same package, @tantuui/calendar, works in React, Vue, Angular, plain JavaScript and as a web component. Pick one to see the setup." />
      <Card className="panel demo-controls" role="tablist" aria-label="Framework">
        {FRAMEWORKS.map((f) => (
          <Button key={f.id} size="sm" role="tab" aria-selected={f.id === id} intent={f.id === id ? "primary" : "default"} variant={f.id === id ? "solid" : "outline"} onClick={() => setId(f.id)}>
            {f.label}
          </Button>
        ))}
      </Card>
      <Card className="panel" style={{ display: "grid", gap: "var(--tui-spacing-4)" }}>
        <Text as="p" size="md" color="secondary">
          {fw.intro}
        </Text>
        {fw.steps.map((s, i) => (
          <section key={s.title} style={{ display: "grid", gap: "var(--tui-spacing-2)" }}>
            <Text as="h3" size="lg" weight="semibold">
              {i + 1}. {s.title}
            </Text>
            {s.text && (
              <Text as="p" size="sm" color="secondary">
                {s.text}
              </Text>
            )}
            <CodeBlock>{s.code}</CodeBlock>
          </section>
        ))}
      </Card>
    </>
  );
}
