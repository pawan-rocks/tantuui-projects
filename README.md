# TantuUI showcase

A React app that presents the TantuUI projects, built with `@tantuui/react` and `@tantuui/tokens`. Header plus a side navigation with expandable groups. The button at the top left (next to the logo) collapses the side nav to icons and back; on phones it opens the nav as a drawer. Content uses the full width of the screen.

Icons are Google Material Symbols (outlined), self-hosted from `@material-symbols/svg-400`: only the icons imported in `src/Icon.tsx` are bundled. The logo is `public/brand_logo.png` (the TantuUI mark from tantuui.com, resized to 128 px).

- **Dashboard** and **All projects** (cards with thumbnails, search and filters).
- **TantuUI React**
  - Overview: every component by category.
  - Components: 30 pages covering all 38 exported components (Table parts, Modal parts and RadioGroup share a page with their parent; plus ExTable and Helpers & hooks). Each page has live examples with code, a "Try every prop" playground and the full props tables.
  - Playground: all 38 components; every boolean, choice, text and number prop is a control (325 in total), with the generated JSX.
  - Props come from the library itself: `scripts/extract-props.mjs` reads `@tantuui/react`'s type definitions with the TypeScript compiler and writes `src/pages/react/props.generated.json` (658 props with types and descriptions). It runs before `dev` and `build`, so the docs follow the installed version.
- **TantuUI Tokens**
  - How to set up: Vite, Next.js/webpack, Tailwind, plain HTML; three ways to use a token; theming by overriding variables.
  - Utility classes: live examples and the class names (hover:, md:, @apply).
  - Token reference: 12 groups (semantic colors, status colors, scales, spacing, typography, radius, shadows, borders, opacity, motion, z-index, sizing). Each explains when to use which token and lists every token with a sample, its value and what it resolves to. Read from the installed package, so it is always current.
- **TantuUI Calendar**
  - Framework guide (opened from the Calendar overview, not the side nav): install and setup code for React, Vue/Nuxt, Angular, vanilla JS, the web component and the FullCalendar-style API.
  - Free demo: all free views, create/edit switches, themes, React cards.
  - Pro demo: resource timeline (day/week/month, 48-hour day), resource columns, your own TantuUI dialog.
  - Free scheduler (recurrence rules, time zones, work week, right to left, drag from a list and between calendars, .ics import and export) and Pro scheduler (timelines to a year, resource day grid, grouped rows, 2,000 rooms, undo and redo, copies, selections, print).
  - Free and Pro playgrounds: every option (views, locale, toolbar, time grid, editing, theme and accent, cards, resources, day range, clicks) with the generated code and an event log.
- **Contact us**: a validated form.

## Run

```bash
npm install
npm run dev       # http://localhost:5175
npm run build     # typecheck, then dist/
npm run preview   # serve dist/
```

The calendar comes from npm: `npm install @tantuui/calendar` (React, Vue, Angular and Pro are subpaths: `@tantuui/calendar/react`, `@tantuui/calendar/pro`).

## Settings (`.env`)

| Variable | What |
| --- | --- |
| `VITE_TCAL_LICENSE` | Calendar Pro license key for your domain. Pro pages need it (without it they show a notice). `.env.local` has one for localhost. |
| `VITE_CONTACT_ENDPOINT` | URL that receives the contact form as JSON (Formspree, Getform, your API, an AWS Lambda function URL). Without it the form opens the visitor's mail app. |
| `VITE_CONTACT_EMAIL` | Address for the mail-app fallback and the "Other ways" box |

## How it is built

```
src/
  main.tsx                 routes (browser router: the host must serve index.html for unknown paths)
  nav.ts                   the side navigation tree (groups, sections, leaves)
  Layout.tsx               header, expandable side nav, previous/next links, footer
  projects.ts, Thumbnails.tsx, components.tsx
  pages/react/             componentDocs.tsx (all component docs), ComponentPage, PlaygroundPage
  pages/tokens/            tokenData.ts (groups + parsing tokens.css), setup and utilities guides, TokenGroupPage
  pages/calendar/          data, Free and Pro demos, CalendarPlaygroundPage, EventModal
  styles.css               layout; only --tui-* tokens
```

Styling: the `@tantuui/tokens` Vite plugin adds the token variables; `@tantuui/react/css` styles the components; `@tantuui/calendar/calendar.css` reads the same tokens, so the calendar matches.

### Add a component page

Add an entry to `BASE_DOCS` in `src/pages/react/componentDocs.tsx` (more examples go in `componentExtras.tsx`). Props tables and the playground controls come from the generated file automatically; if a component needs sample data or state in the playground, add a fixture in `src/pages/react/PropsPlayground.tsx`.

### Add a project

1. Add an entry to `PROJECTS` in `src/projects.ts` (and its id to `ProjectId`).
2. Draw its thumbnail in `src/Thumbnails.tsx`.
3. Write its demo in `src/pages/demos/` and add it to `DEMOS` in `src/pages/ProjectPage.tsx`.

It then shows up on the dashboard, the Projects page and at `/projects/<id>`.

## Host on AWS (S3 + CloudFront)

`npm run build` makes a static site in `dist/` with relative paths, so it works at a domain root or in a folder. calendar-core's CloudFormation template works unchanged:

```bash
aws cloudformation deploy --stack-name tantuui-showcase --template-file ../calendar-core/infra/site.yml
STACK=tantuui-showcase SITE_DIR=dist sh ../calendar-core/scripts/deploy-site.sh
```

(For a custom domain, add `--parameter-overrides DomainName=... CertificateArn=...` as described in calendar-core/DEPLOY.md.) The template's Content-Security-Policy allows a form endpoint only on the same origin: if you set `VITE_CONTACT_ENDPOINT` to another domain, add it to `connect-src`.
