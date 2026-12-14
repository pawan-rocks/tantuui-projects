// Your own event cards, three ways (the same demos as calendar-core's "Custom cards & dialogs"):
//   1. an HTML template string with {{placeholders}}
//   2. a function per view, with buttons inside the card (data-tcal-action -> onEventAction) and a menu
//   3. a React component (eventComponent) with your own dialog (eventDialog)
// The calendar only positions the cards, handles dragging and reports clicks; everything you see
// inside a card is this page's markup and CSS (.cc-* in styles.css, TantuUI tokens only).
import { Button, Chip, Modal, ModalFooter, ModalHeader, Pill, Text } from "@tantuui/react";
import { useEffect, useState, type CSSProperties } from "react";
import { toDateTimeKey, type TuiCalendarView, type TuiOccurrence } from "@tantuui/calendar";
import type { TuiEventActionInfo, TuiEventDialogInfo, TuiEventTemplateContext, TuiMountOptions } from "@tantuui/calendar/dom";
import { TuiCalendar } from "@tantuui/calendar/react";
import { CodeBlock, PageTitle } from "../../components";
import { EVENT_TYPES, proPlugin, roomEvents, ROOMS, type Ev, type Meta } from "./data";

type Tab = "html" | "function" | "react";
const fmt = (d: Date) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const initials = (name = "?") =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
const STATUS = { planned: { label: "Planned", intent: "info" }, live: { label: "Live", intent: "success" }, done: { label: "Done", intent: "default" } } as const;

/** 1 · HTML template: values are escaped by the calendar, any meta field works ({{host}}) */
const TICKET = `<div class="cc-ticket" style="--c: {{color}}">
  <span class="cc-ticket__bar"></span>
  <span class="cc-ticket__main">
    <span class="cc-ticket__time">{{start24}} – {{end24}}</span>
    <span class="cc-ticket__title">{{title}}</span>
    <span class="cc-ticket__sub">{{host}} · {{resource}}</span>
  </span>
</div>`;

/** 2 · Functions per view: a chip in month view, a pill with buttons elsewhere */
const FUNCTION_CARDS: TuiMountOptions<Meta>["eventContent"] = {
  month: ({ event, color }) => {
    const chip = document.createElement("span");
    chip.className = "cc-chip";
    chip.style.setProperty("--c", color);
    chip.textContent = event.title;
    return chip;
  },
  default: ({ event, occurrence, color }) => {
    const card = document.createElement("div");
    card.className = "cc-pill";
    card.style.setProperty("--c", color);
    card.innerHTML = `<span class="cc-pill__avatar"></span><span class="cc-pill__text"><b></b><span></span></span><button type="button" class="cc-pill__btn" data-tcal-action="delay">+30 min</button><button type="button" class="cc-pill__btn" data-tcal-action="more" aria-haspopup="menu" aria-label="More actions">⋯</button>`;
    card.querySelector(".cc-pill__avatar")!.textContent = initials(event.meta?.host);
    card.querySelector("b")!.textContent = event.title;
    card.querySelector(".cc-pill__text span")!.textContent = `${fmt(occurrence.start)} – ${fmt(occurrence.end)}`;
    return card;
  },
};

/** 3 · A React component, with TantuUI parts and a button that uses the card's actions */
function SessionCard({ event, occurrence, color, view, actions }: TuiEventTemplateContext<Meta>) {
  const status = event.meta?.status ? STATUS[event.meta.status] : null;
  // Timeline rows are "compact" (one lane) but have room for the full card: only month gets a chip
  if (view === "month") {
    return (
      <span className="cc-chip" style={{ "--c": color } as CSSProperties}>
        {event.title}
      </span>
    );
  }
  return (
    <div className="cc-card" style={{ "--c": color } as CSSProperties}>
      <div className="cc-card__row">
        <b>{event.title}</b>
        {status && <Pill size="xs" variant="subtle" intent={status.intent} label={status.label} />}
      </div>
      <div className="cc-card__sub">
        <span>
          {fmt(occurrence.start)} – {fmt(occurrence.end)} · {event.meta?.host}
        </span>
        <button type="button" className="cc-card__btn" onClick={() => actions.remove()}>
          Cancel
        </button>
      </div>
    </div>
  );
}

const TABS: { id: Tab; label: string; note: string; code: string }[] = [
  {
    id: "html",
    label: "HTML template",
    note: "A string with {{placeholders}}; the calendar escapes the values and any meta field works. A card click calls onEventClick, which opens this page's TantuUI modal and returns false to skip the built-in form.",
    code: `<TuiCalendar
  eventContent={\`<div class="cc-ticket" style="--c: {{color}}">
    <span class="cc-ticket__time">{{start24}} – {{end24}}</span>
    <span class="cc-ticket__title">{{title}}</span>
    <span class="cc-ticket__sub">{{host}} · {{resource}}</span>
  </div>\`}
  onEventClick={(occ) => { openDetails(occ); return false; }}  // your modal, no built-in form
/>`,
  },
  {
    id: "function",
    label: "Function + card buttons",
    note: "A function per view: a pill with an avatar in the timeline, a chip in month view. Buttons with data-tcal-action go to onEventAction (+30 min, ⋯ opens a menu) and do not count as a card click.",
    code: `<TuiCalendar
  eventContent={{
    month: ({ event, color }) => chip(event.title, color),
    default: ({ event, occurrence, color }) => \`
      <div class="cc-pill" style="--c:\${color}">
        … <button data-tcal-action="delay">+30 min</button>
          <button data-tcal-action="more">⋯</button>
      </div>\`,
  }}
  onEventAction={({ action, event, target }) => {
    if (action === "delay") ui.updateEvent(event.id, { end: later });
    if (action === "more") openMenu(target, [...]);
  }}
/>`,
  },
  {
    id: "react",
    label: "React component + dialog",
    note: "A React component (eventComponent) with a TantuUI Pill and a Cancel button that calls actions.remove(). eventDialog replaces the built-in form, so a click opens your own dialog with your buttons.",
    code: `function SessionCard({ event, occurrence, color, actions }: TuiEventTemplateContext<Meta>) {
  return (
    <div className="cc-card" style={{ "--c": color }}>
      <b>{event.title}</b> <Pill size="xs" label={event.meta.status} />
      <button onClick={() => actions.remove()}>Cancel</button>
    </div>
  );
}

<TuiCalendar
  eventComponent={SessionCard}
  eventDialog={(info) => setDialog(info)}   // info.save(patch), info.remove()
/>`,
  },
];

interface MenuState {
  x: number;
  y: number;
  items: { label: string; run: () => void; danger?: boolean }[];
}

/** A floating menu next to a card button; position: fixed, so the calendar cannot clip it */
function CardMenu({ menu, onClose }: { menu: MenuState | null; onClose: () => void }) {
  useEffect(() => {
    if (!menu) return;
    const close = () => onClose();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const onDown = (e: PointerEvent) => !(e.target as HTMLElement).closest(".cc-menu") && onClose();
    // The calendar adjusts its own scroll areas when it re-renders, so only the page scroll and the
    // user's own scrolling (wheel, touch) close the menu
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close);
    window.addEventListener("wheel", close, { capture: true, passive: true });
    window.addEventListener("touchmove", close, { capture: true, passive: true });
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close);
      window.removeEventListener("wheel", close, true);
      window.removeEventListener("touchmove", close, true);
      document.removeEventListener("pointerdown", onDown, true);
    };
  }, [menu, onClose]);
  if (!menu) return null;
  return (
    <div className="cc-menu" role="menu" style={{ top: menu.y, left: menu.x }}>
      {menu.items.map((it) => (
        <button
          key={it.label}
          type="button"
          role="menuitem"
          className={`cc-menu__item${it.danger ? " is-danger" : ""}`}
          onClick={() => {
            onClose();
            it.run();
          }}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

interface Details {
  occ: TuiOccurrence<Meta>;
  buttons?: { label: string; run: () => void; danger?: boolean }[];
}

export function CalendarCardsPage() {
  const [tab, setTab] = useState<Tab>("html");
  const [events, setEvents] = useState<Ev[]>(roomEvents);
  const [view, setView] = useState<TuiCalendarView>("timelineDay");
  const [details, setDetails] = useState<Details | null>(null);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const add = (...parts: string[]) => setLog((l) => [`${new Date().toLocaleTimeString()}  ${parts.join(" ")}`, ...l].slice(0, 40));
  const current = TABS.find((t) => t.id === tab)!;

  const update = (id: string, patch: Partial<Ev>) => setEvents((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id: string) => setEvents((l) => l.filter((x) => x.id !== id));

  const onAction = ({ action, event, occurrence, target }: TuiEventActionInfo<Meta>) => {
    add("onEventAction", action, event.title);
    if (action === "delay") update(event.id, { end: toDateTimeKey(new Date(occurrence.end.getTime() + 30 * 60_000)) });
    if (action === "more") {
      const r = target.getBoundingClientRect();
      setMenu({
        x: Math.max(8, Math.min(r.right - 160, window.innerWidth - 168)),
        y: r.bottom + 4,
        items: [
          { label: "Details…", run: () => setDetails({ occ: occurrence }) },
          { label: "Mark live", run: () => update(event.id, { meta: { ...event.meta, status: "live" } }) },
          { label: "Mark done", run: () => update(event.id, { meta: { ...event.meta, status: "done" } }) },
          { label: "Delete", danger: true, run: () => remove(event.id) },
        ],
      });
    }
  };
  const onDialog = (info: TuiEventDialogInfo<Meta>) => {
    add("eventDialog", info.mode, info.event?.title ?? "");
    if (info.mode === "create" && info.slot) {
      // Creating: a quick default event; editing opens the details dialog
      info.save({ title: "New session", type: "session", start: toDateTimeKey(info.slot.start), end: toDateTimeKey(info.slot.end), resourceId: info.slot.resourceId, meta: { host: "You", status: "planned" } });
      return;
    }
    if (!info.occurrence) return;
    setDetails({
      occ: info.occurrence,
      buttons: info.editable
        ? [
            { label: "Mark done", run: () => info.save({ meta: { ...info.event?.meta, status: "done" } }) },
            { label: "Delete", danger: true, run: () => info.remove() },
          ]
        : [],
    });
  };

  // Options that differ per tab; the calendar remounts when the tab changes (key)
  const perTab: Partial<TuiMountOptions<Meta>> & { eventComponent?: typeof SessionCard } =
    tab === "html"
      ? { eventContent: TICKET, onEventClick: (occ) => (add("onEventClick", occ.event.title, "→ my modal"), setDetails({ occ }), false) }
      : tab === "function"
        ? { eventContent: FUNCTION_CARDS, onEventAction: onAction, onEventClick: (occ) => (add("onEventClick", occ.event.title, "(card body)"), false) }
        : { eventComponent: SessionCard, eventDialog: onDialog };

  const d = details?.occ;
  return (
    <>
      <PageTitle title="Calendar: custom cards" text="Bring your own event card: an HTML template, a function, or a React component. Each tab handles clicks its own way: your modal, card buttons with a menu, or your own dialog." />
      <div className="panel demo-controls">
        <div className="chips" role="tablist" aria-label="Card type">
          {TABS.map((t) => (
            <Chip key={t.id} label={t.label} size="sm" variant="outlined" intent="primary" isSelected={tab === t.id} onClick={() => (setTab(t.id), setMenu(null))} />
          ))}
        </div>
        <Text as="p" size="sm" color="secondary">
          {current.note}
        </Text>
      </div>
      <div className="panel calendar-stage cc-stage">
        <TuiCalendar<Meta>
          key={tab}
          plugins={[proPlugin]}
          view={view}
          views={["timelineDay", "resourceDay", "month"]}
          toolbar={{ left: "today prev,next title", right: "timelineDay,resourceDay,month" }}
          buttonText={{ timelineDay: "Timeline", resourceDay: "Columns", month: "Month" }}
          resources={ROOMS.filter((r) => r.parentId)}
          resourceAreaHeader="Studios"
          events={events}
          eventTypes={EVENT_TYPES}
          creatable
          dayRange={false}
          slotDuration={60}
          timelineSlotWidth={110}
          eventOverlap={false}
          height="28rem"
          onViewChange={(v) => setView(v)}
          onEventCreate={(e) => (setEvents((l) => [...l, e]), add("created", e.title))}
          onEventUpdate={(e) => (setEvents((l) => l.map((x) => (x.id === e.id ? e : x))), add("updated", e.title))}
          onEventDelete={(e) => (setEvents((l) => l.filter((x) => x.id !== e.id)), add("deleted", e.title))}
          {...perTab}
        />
      </div>
      <div className="cplay__bottom">
        <CodeBlock>{current.code}</CodeBlock>
        <section className="panel cplay__log" aria-label="Event log">
          <div className="cplay__log-head">
            <Text as="h2" size="sm" weight="semibold">
              Event log
            </Text>
            {log.length > 0 && (
              <Button size="xs" variant="plain" onClick={() => setLog([])}>
                Clear
              </Button>
            )}
          </div>
          {log.length ? (
            <ol>
              {log.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ol>
          ) : (
            <Text as="p" size="sm" color="tertiary">
              Click a card, its buttons, or empty time.
            </Text>
          )}
        </section>
      </div>
      <CardMenu menu={menu} onClose={() => setMenu(null)} />
      <Modal
        isOpen={!!details}
        onClose={() => setDetails(null)}
        size="sm"
        header={<ModalHeader title={d?.event.title} subtitle={d ? EVENT_TYPES[d.event.type ?? ""]?.label : undefined} onClose={() => setDetails(null)} />}
        footer={
          <ModalFooter>
            {details?.buttons?.map((b) => (
              <Button key={b.label} variant="outline" intent={b.danger ? "danger" : "default"} onClick={() => (b.run(), setDetails(null))}>
                {b.label}
              </Button>
            ))}
            <Button intent="primary" onClick={() => setDetails(null)}>
              Close
            </Button>
          </ModalFooter>
        }
      >
        {d && (
          <dl className="details">
            <dt>When</dt>
            <dd>
              {fmt(d.start)} – {fmt(d.end)}
            </dd>
            <dt>Studio</dt>
            <dd>{ROOMS.find((r) => r.id === d.event.resourceId)?.title ?? "–"}</dd>
            <dt>Host</dt>
            <dd>{d.event.meta?.host ?? "–"}</dd>
            <dt>Status</dt>
            <dd>{d.event.meta?.status ? STATUS[d.event.meta.status].label : "–"}</dd>
          </dl>
        )}
      </Modal>
    </>
  );
}
