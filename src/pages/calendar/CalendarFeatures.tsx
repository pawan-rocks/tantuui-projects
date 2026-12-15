// "Everything a calendar needs": what is in the free package and what a license key adds.
import { Pill, Text } from "@tantuui/react";
import { Card } from "../../components";

interface Feature {
  icon: string;
  title: string;
  text: string;
}
const FREE: Feature[] = [
  { icon: "📅", title: "All the views", text: "Day, week, month, agenda, three year layouts and list views. Work week, 4-day or 2-week views, week numbers and business hours." },
  { icon: "✋", title: "Drag, resize, select", text: "Move and resize events from either edge, select across days, drag from a list or between calendars. Touch and keyboard too." },
  { icon: "🔁", title: "Recurring events", text: "Full iCalendar rules: chosen weekdays, \"2nd Tuesday\", \"last workday\", yearly, a number of times. Edit one, the following, or all." },
  { icon: "🌍", title: "Time zones and locales", text: "Any IANA time zone, 12 or 24 hours, every Intl locale and right-to-left languages." },
  { icon: "🎨", title: "15 themes, or yours", text: "Every color, border, background and text size from code or CSS variables. Background events for blocked time and holidays." },
  { icon: "🧩", title: "Your own cards", text: "Draw events with an HTML template, a function, or a React, Vue or Angular component. Tooltips and hover hooks." },
  { icon: "🌐", title: "Your data", text: "Functions, URLs, iCalendar feeds and Google Calendar, loaded for the visible range. Export to .ics." },
  { icon: "⚡", title: "Small and fast", text: "No dependencies, about 39 KB gzipped for the full calendar. Each import is tree-shakable." },
];
const PRO: Feature[] = [
  { icon: "🗓", title: "Resource timelines", text: "Rows of rooms, people or machines from a day to a year, resource columns and a resource day grid." },
  { icon: "🏢", title: "Big schedules", text: "Extra resource columns, grouped rows, thousands of resources and resources loaded from your server." },
  { icon: "↩️", title: "Planner tools", text: "Undo and redo, Alt+drag copies, selecting and moving several events, a print layout." },
  { icon: "🕘", title: "Your dialogs, 48-hour days", text: "Your own event dialog and card buttons, and one-day views that run past midnight." },
];

function Group({ label, intent, title, items }: { label: string; intent: "success" | "warning"; title: string; items: Feature[] }) {
  return (
    <div className="feat-group">
      <div className="feat-group__head">
        <Pill size="xs" variant="subtle" intent={intent} label={label} />
        <Text as="h3" size="md" weight="semibold">
          {title}
        </Text>
      </div>
      <ul className="feat-grid">
        {items.map((f) => (
          <Card as="li" key={f.title} className="feat-card">
            <span className="feat-card__icon" aria-hidden="true">
              {f.icon}
            </span>
            <Text as="h4" size="md" weight="semibold">
              {f.title}
            </Text>
            <Text as="p" size="sm" color="secondary">
              {f.text}
            </Text>
          </Card>
        ))}
      </ul>
    </div>
  );
}

export function CalendarFeatures() {
  return (
    <section className="section" aria-labelledby="feat-title">
      <header className="feat-head">
        <Text as="h2" size="2xl" weight="bold" id="feat-title">
          Everything a calendar needs
        </Text>
        <Text as="p" size="md" color="secondary">
          The free package is a complete calendar. Pro adds resource scheduling and power tools for planners.
        </Text>
      </header>
      <Group label="FREE" intent="success" title="In every install" items={FREE} />
      <Group label="PRO" intent="warning" title="With a license key" items={PRO} />
    </section>
  );
}
