// Themes: the 15 built-in presets, one custom theme made with registerTheme(), and text sizes.
import { Chip, Text } from "@tantuui/react";
import { useMemo, useState } from "react";
import { listThemes, registerTheme, type TuiThemeInput } from "@tantuui/calendar/dom";
import { TuiCalendar } from "@tantuui/calendar/react";
import { CodeBlock, PageTitle } from "../../components";
import { EVENT_TYPES, teamEvents } from "./data";

// A custom theme: start from a built-in one and change only what you need
registerTheme("brand", {
  label: "Brand (custom)",
  extends: "light",
  colors: { accent: "#7c3aed", todayBg: "#f5f3ff", headerBg: "#fafafa", weekendBg: "#fafaf9", nowLine: "#7c3aed" },
});

const SIZES = {
  small: { label: "Small", theme: { fontSize: "0.8125rem", eventSize: "0.6875rem", titleSize: "1rem" } },
  normal: { label: "Normal", theme: {} },
  large: { label: "Large", theme: { fontSize: "1rem", eventSize: "0.875rem", titleSize: "1.375rem" } },
} as const;

export function CalendarThemesPage() {
  const themes = useMemo(() => listThemes(), []);
  const [name, setName] = useState("light");
  const [size, setSize] = useState<keyof typeof SIZES>("normal");
  const theme: TuiThemeInput = { preset: name, ...SIZES[size].theme };

  return (
    <>
      <PageTitle title="Calendar: themes" text="15 built-in themes, plus your own with registerTheme(). Colors, borders and text sizes can also be set from code, and the theme can change at runtime." />
      <div className="panel demo-controls theme-controls">
        <div className="chips" role="group" aria-label="Theme">
          {themes.map((t) => (
            <Chip
              key={t.name}
              size="sm"
              variant="outlined"
              intent="primary"
              label={t.label}
              isSelected={t.name === name}
              onClick={() => setName(t.name)}
              leadingIcon={
                <span className="theme-swatch" aria-hidden="true">
                  {t.swatch.map((c, i) => (
                    <i key={i} style={{ background: c }} />
                  ))}
                </span>
              }
            />
          ))}
        </div>
        <div className="chips" role="group" aria-label="Text size">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            Text size
          </Text>
          {(Object.keys(SIZES) as (keyof typeof SIZES)[]).map((k) => (
            <Chip key={k} size="sm" variant="outlined" intent="primary" label={SIZES[k].label} isSelected={k === size} onClick={() => setSize(k)} />
          ))}
        </div>
      </div>
      <div className="panel calendar-stage">
        <TuiCalendar view="month" views={["week", "month", "year"]} events={teamEvents()} eventTypes={EVENT_TYPES} theme={theme} weekStartsOn={1} height="34rem" />
      </div>
      <CodeBlock>{`import { registerTheme } from "@tantuui/calendar/dom";

registerTheme("brand", { extends: "light", colors: { accent: "#7c3aed", todayBg: "#f5f3ff" } });

<TuiCalendar theme={${JSON.stringify(theme)}} />
// or at runtime: calendarRef.current.setTheme("dracula")`}</CodeBlock>
    </>
  );
}
