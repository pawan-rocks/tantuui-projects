// How to set up @tantuui/tokens, and how to use its utility classes.
import { Chip, Text } from "@tantuui/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CodeBlock, PageTitle } from "../../components";
import { TOKEN_GROUPS, tokensOf } from "./tokenData";

const SETUPS = {
  vite: {
    label: "Vite (recommended)",
    steps: [
      { text: "Install the packages.", code: "npm install @tantuui/tokens @tantuui/react" },
      {
        text: "Add the Vite plugin. It injects the token variables, utility classes, the runtime and the component styles. No CSS imports needed.",
        code: `// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tantuui from "@tantuui/tokens/vite";

export default defineConfig({
  plugins: [react(), tantuui()],
  // Without @tantuui/react: tantuui({ includeComponentCSS: false })
});`,
      },
    ],
  },
  next: {
    label: "Next.js / webpack",
    steps: [
      { text: "Install the packages.", code: "npm install @tantuui/tokens @tantuui/react" },
      {
        text: "Import the CSS once at the root (app/layout.tsx, pages/_app.tsx or main.tsx).",
        code: `import "@tantuui/tokens/css";           // the --tui-* variables
import "@tantuui/tokens/css/utilities"; // tui-* utility classes
import "@tantuui/tokens/runtime";       // hover:, md:, arbitrary values
import "@tantuui/react/css";            // only with @tantuui/react`,
      },
      {
        text: "Optional: @apply in your CSS files with the PostCSS plugin.",
        code: `// postcss.config.js
module.exports = { plugins: [require("@tantuui/tokens/postcss")()] };`,
      },
    ],
  },
  tailwind: {
    label: "Tailwind CSS",
    steps: [
      {
        text: "Use the preset. Tailwind then generates the classes, so do not import the TantuUI utilities or runtime.",
        code: `// tailwind.config.js
const tantuPreset = require("@tantuui/tokens/tailwind-preset");
module.exports = { presets: [tantuPreset], content: ["./src/**/*.{tsx,ts,jsx,js}"] };`,
      },
      { text: "Import only the variables (and component styles).", code: `import "@tantuui/tokens/css";\nimport "@tantuui/react/css";` },
      { text: "Use Tailwind classes mapped to the tokens.", code: `<div className="bg-tui-primary-600 text-white p-4 rounded-lg hover:bg-tui-primary-700 md:flex">…</div>` },
    ],
  },
  html: {
    label: "Plain HTML",
    steps: [
      {
        text: "Link the files from a CDN. Works on any page, with any framework.",
        code: `<link rel="stylesheet" href="https://unpkg.com/@tantuui/tokens/dist/tokens.css" />
<link rel="stylesheet" href="https://unpkg.com/@tantuui/tokens/dist/utilities.css" />
<script src="https://unpkg.com/@tantuui/tokens/dist/runtime.js"></script>`,
      },
    ],
  },
} as const;
type SetupId = keyof typeof SETUPS;

export function TokenSetupPage() {
  const [id, setId] = useState<SetupId>("vite");
  const setup = SETUPS[id];
  return (
    <article className="doc">
      <PageTitle title="How to set up the tokens" text="Every TantuUI color, space, font size, radius and shadow is a --tui-* CSS variable. Set it up once, then use the variables in your CSS, the tui-* classes in your markup, or the JavaScript values." />
      <div className="chips" role="tablist" aria-label="Setup">
        {(Object.keys(SETUPS) as SetupId[]).map((k) => (
          <Chip key={k} label={SETUPS[k].label} size="sm" variant="outlined" intent="primary" isSelected={k === id} onClick={() => setId(k)} />
        ))}
      </div>
      <ol className="steps">
        {setup.steps.map((s, i) => (
          <li key={i} className="panel">
            <Text as="p" size="md">
              <span className="steps__n">{i + 1}</span>
              {s.text}
            </Text>
            <CodeBlock>{s.code}</CodeBlock>
          </li>
        ))}
      </ol>

      <section className="doc__section">
        <Text as="h2" size="xl" weight="semibold">
          Three ways to use a token
        </Text>
        <div className="three">
          <div className="panel">
            <Text as="h3" size="md" weight="semibold">
              1. CSS variables
            </Text>
            <Text as="p" size="sm" color="secondary">
              Works everywhere. Best for your own components.
            </Text>
            <CodeBlock>{`.card {
  padding: var(--tui-spacing-4);
  border-radius: var(--tui-radius-card);
  background: var(--tui-color-surface-default);
  box-shadow: var(--tui-shadow-sm);
}`}</CodeBlock>
          </div>
          <div className="panel">
            <Text as="h3" size="md" weight="semibold">
              2. Utility classes
            </Text>
            <Text as="p" size="sm" color="secondary">
              Quick layout and styling in markup.
            </Text>
            <CodeBlock>{`<div class="tui-p-4 tui-rounded-lg
  tui-bg-white tui-shadow-sm
  hover:tui-shadow-md md:tui-p-6">
  …
</div>`}</CodeBlock>
          </div>
          <div className="panel">
            <Text as="h3" size="md" weight="semibold">
              3. JavaScript
            </Text>
            <Text as="p" size="sm" color="secondary">
              For charts, canvas, or inline values.
            </Text>
            <CodeBlock>{`import { spacing, color } from "@tantuui/tokens";

spacing[4];                     // "1rem"
color.primitive.brandBlue600;   // "#2563eb"
color.semantic.primaryDefault;  // "var(--tui-color-brand-primary-600)"`}</CodeBlock>
          </div>
        </div>
      </section>

      <section className="doc__section">
        <Text as="h2" size="xl" weight="semibold">
          Theming: override a token
        </Text>
        <Text as="p" size="md" color="secondary">
          Tokens are plain CSS variables, so you change the look by setting them. Components, utilities and the calendar all follow, because they read the same variables.
        </Text>
        <CodeBlock>{`/* Your brand color everywhere */
:root {
  --tui-color-primary-default: #0d9488;
  --tui-color-primary-hover: #0f766e;
  --tui-color-primary-subtle: #f0fdfa;
}
/* A dark area of the page */
.dark-panel {
  --tui-color-surface-default: #0f172a;
  --tui-color-text-primary: #e2e8f0;
  --tui-color-border-default: #334155;
}`}</CodeBlock>
      </section>

      <section className="doc__section">
        <Text as="h2" size="xl" weight="semibold">
          Rules that keep a UI consistent
        </Text>
        <ul className="guidance">
          <li>Use a token for every color, space, size, radius, shadow and z-index. No raw hex values or pixels.</li>
          <li>Prefer semantic tokens (text-primary, surface-default, border-default) over scale steps (brand-black-900).</li>
          <li>Decimal spacing uses an underscore: --tui-spacing-0_5, --tui-spacing-1_5.</li>
          <li>Transparency: rgb(var(--tui-color-brand-primary-600-rgb) / 0.5).</li>
          <li>Pick one system for utilities: TantuUI classes or Tailwind, not both.</li>
          <li>Utility classes cover the color scales and each color's default (tui-bg-success-default, tui-bg-brand-black-50). Semantic roles such as surface-default or text-secondary are CSS variables only.</li>
        </ul>
      </section>

      <section className="doc__section">
        <Text as="h2" size="xl" weight="semibold">
          Token reference
        </Text>
        <div className="token-groups">
          {TOKEN_GROUPS.map((g) => (
            <Link key={g.id} to={`/projects/tokens/${g.id}`} className="panel token-groups__item">
              <strong>{g.title}</strong>
              <span>{tokensOf(g).length} tokens</span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}

/** Utility classes, with live examples (the runtime handles hover:, md: and arbitrary values) */
const UTILITY_EXAMPLES = [
  { title: "Spacing", html: `<div class="tui-p-4 tui-m-2 tui-bg-brand-primary-50">padding 4, margin 2</div>`, cls: "tui-p-4 tui-m-2 tui-bg-brand-primary-50 tui-rounded-md", label: "tui-p-4 tui-m-2" },
  { title: "Colors", html: `<div class="tui-bg-success-50 tui-text-success-700">Saved</div>`, cls: "tui-bg-success-50 tui-text-success-700 tui-p-3 tui-rounded-md", label: "Saved" },
  { title: "Radius and shadow", html: `<div class="tui-rounded-xl tui-shadow-md tui-bg-white">Card</div>`, cls: "tui-rounded-xl tui-shadow-md tui-p-4 tui-bg-white", label: "Card" },
  { title: "Typography", html: `<p class="tui-text-lg tui-font-semibold tui-leading-relaxed">Title</p>`, cls: "tui-text-lg tui-font-semibold", label: "Large semibold" },
  { title: "Flex", html: `<div class="tui-flex tui-items-center tui-justify-between tui-gap-3">…</div>`, cls: "tui-flex tui-items-center tui-justify-between tui-gap-3 tui-p-3 tui-rounded-md tui-bg-brand-black-50", label: "" },
  { title: "Hover (runtime)", html: `<button class="tui-bg-white hover:tui-bg-brand-black-100">Hover me</button>`, cls: "tui-bg-white hover:tui-bg-brand-black-100 tui-p-3 tui-rounded-md tui-border-1 tui-border-brand-black-200", label: "Hover me" },
];

export function TokenUtilitiesPage() {
  return (
    <article className="doc">
      <PageTitle title="Utility classes" text="tui-* classes for spacing, color, type, radius, shadow and layout. With the runtime (or the Vite plugin) they also support hover:, focus:, active:, disabled:, group-hover:, responsive prefixes (sm: md: lg: xl:) and arbitrary values like tui-w-[350px]." />
      <div className="utility-grid">
        {UTILITY_EXAMPLES.map((u) => (
          <section key={u.title} className="panel">
            <Text as="h3" size="md" weight="semibold">
              {u.title}
            </Text>
            <div className="utility-grid__preview">
              <div className={u.cls}>
                {u.label || (
                  <>
                    <span>Left</span>
                    <span>Right</span>
                  </>
                )}
              </div>
            </div>
            <CodeBlock>{u.html}</CodeBlock>
          </section>
        ))}
      </div>
      <section className="doc__section">
        <Text as="h2" size="xl" weight="semibold">
          Class names
        </Text>
        <div className="table-wrap">
          <table className="props">
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col">Classes</th>
                <th scope="col">Example</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Background", "tui-bg-*", "tui-bg-brand-blue-600"],
                ["Text color", "tui-text-*", "tui-text-white"],
                ["Padding", "tui-p-*, tui-px-*, tui-py-*", "tui-p-4"],
                ["Margin", "tui-m-*, tui-mx-*, tui-my-*", "tui-m-2"],
                ["Gap", "tui-gap-*", "tui-gap-3"],
                ["Radius", "tui-rounded-*", "tui-rounded-xl"],
                ["Shadow", "tui-shadow-*", "tui-shadow-sm"],
                ["Border", "tui-border-*", "tui-border-1"],
                ["Font size", "tui-text-*", "tui-text-lg"],
                ["Font weight", "tui-font-*", "tui-font-bold"],
                ["Flex", "tui-flex, tui-items-*, tui-justify-*", "tui-items-center"],
                ["Grid", "tui-grid, tui-grid-cols-*", "md:tui-grid-cols-3"],
                ["Display", "tui-block, tui-hidden, tui-inline-flex", "tui-hidden md:tui-block"],
                ["Focus ring (from @tantuui/react/css)", "tui-focus-ring, tui-ring--danger", "tui-focus-ring"],
              ].map(([a, b, c]) => (
                <tr key={a}>
                  <td>{a}</td>
                  <td>
                    <code>{b}</code>
                  </td>
                  <td>
                    <code>{c}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CodeBlock>{`/* @apply with the PostCSS plugin */
.sidebar__link {
  @apply tui-block tui-px-3 tui-py-2 tui-rounded-md tui-text-sm tui-font-medium;
}`}</CodeBlock>
      </section>
    </article>
  );
}
