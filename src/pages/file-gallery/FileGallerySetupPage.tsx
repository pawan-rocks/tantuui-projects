// How to set up @tantuui/file-gallary in each framework: install, mount, options.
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

const INSTALL: Step = { title: "Install", text: "One package for every framework. Pick the import for yours.", code: "npm install @tantuui/file-gallary" };
const ITEMS = `{ src, name?, type?, mimeType?, thumbnail?, cover?, alt?, downloadable? }`;
const FILES_TS = `const files = [
  { src: "/photos/mountains.jpg", name: "Mountains" },
  { src: "/photos/logo.png", name: "Logo" },
  { src: "/video/intro.mp4", name: "Intro", cover: "/photos/intro.jpg" },
  { src: "/audio/song.mp3", name: "Song", cover: "/photos/song.jpg" },
  { src: "/docs/brochure.pdf", name: "Brochure" },
];`;
const TYPES: Step = {
  title: "File types",
  text: `Images (JPG, JPEG, PNG, WebP, GIF, SVG), video, audio, PDF, text and code are shown in the viewer; anything else gets a download card. The type comes from type, then mimeType, then the file extension. An item is ${ITEMS}.`,
  code: FILES_TS,
};
const TOKENS: Step = {
  title: "Design tokens (optional)",
  text: "The gallery looks right on its own. Install @tantuui/tokens only if you want it to follow your theme.",
  code: `npm install @tantuui/tokens

// once, at your app's root
import "@tantuui/tokens/css";`,
};

const FRAMEWORKS: Framework[] = [
  {
    id: "react",
    label: "React",
    intro: "React 17 and above, Next.js, Remix and Vite. Import the component from @tantuui/file-gallary/react. Styles are added by the component, there is no CSS file to import.",
    steps: [
      INSTALL,
      {
        title: "Modal",
        text: "Controlled: you own open and index. In Next.js App Router keep \"use client\" at the top.",
        code: `import { useState } from "react";
import { TuiFileGallery } from "@tantuui/file-gallary/react";

export function Gallery({ files }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open gallery</button>
      <TuiFileGallery items={files} open={open} index={index} onIndexChange={setIndex} onClose={() => setOpen(false)} />
    </>
  );
}`,
      },
      {
        title: "Inline or grid",
        text: "Inline fills its container, so give the container a height. Grid shows thumbnails and opens the modal on click.",
        code: `<div style={{ height: 480 }}>
  <TuiFileGallery mode="inline" items={files} />
</div>

<TuiFileGallery mode="grid" items={files} gridTileSize="lg" />`,
      },
      TYPES,
      TOKENS,
    ],
  },
  {
    id: "vue",
    label: "Vue",
    intro: "Vue 3, Nuxt and Vite, in JavaScript or TypeScript. Import the component from @tantuui/file-gallary/vue. Options are props, in kebab-case in templates.",
    steps: [
      INSTALL,
      {
        title: "Modal",
        text: "Use v-model:open and v-model:index.",
        code: `<script setup>
import { ref } from "vue";
import { TuiFileGallery } from "@tantuui/file-gallary/vue";

const files = [{ src: "/photos/mountains.jpg", name: "Mountains" }];
const open = ref(false);
const index = ref(0);
</script>

<template>
  <button @click="open = true">Open gallery</button>
  <TuiFileGallery :items="files" v-model:open="open" v-model:index="index" />
</template>`,
      },
      {
        title: "Inline or grid",
        code: `<div style="height: 480px">
  <TuiFileGallery mode="inline" :items="files" strip-position="left" />
</div>

<TuiFileGallery mode="grid" :items="files" grid-tile-size="lg" />`,
      },
      TYPES,
      TOKENS,
    ],
  },
  {
    id: "angular",
    label: "Angular",
    intro: "Angular 17 and above. The gallery is a standalone component: import TuiFileGalleryComponent from @tantuui/file-gallary/angular. Options are inputs.",
    steps: [
      INSTALL,
      {
        title: "Modal",
        text: "Use two-way binding for open and index.",
        code: `import { Component } from "@angular/core";
import { TuiFileGalleryComponent } from "@tantuui/file-gallary/angular";

@Component({
  selector: "app-gallery",
  standalone: true,
  imports: [TuiFileGalleryComponent],
  template: \`
    <button (click)="open = true">Open gallery</button>
    <tui-file-gallery [items]="files" [(open)]="open" [(index)]="i" />
  \`,
})
export class GalleryComponent {
  open = false;
  i = 0;
  files = [{ src: "/photos/mountains.jpg", name: "Mountains" }];
}`,
      },
      {
        title: "Inline or grid",
        code: `<tui-file-gallery mode="inline" style="height: 480px" [items]="files" />
<tui-file-gallery mode="grid" [items]="files" gridTileSize="lg" />`,
      },
      TYPES,
      TOKENS,
    ],
  },
  {
    id: "core",
    label: "Core (plain JS/TS)",
    intro: "No framework: Svelte, Solid, a static page, or your own binding. Import createGalleryViewer from @tantuui/file-gallary. The React, Vue and Angular bindings are thin wrappers around it.",
    steps: [
      INSTALL,
      {
        title: "Open a viewer",
        text: "Call destroy() when the viewer closes to remove it from the page.",
        code: `import { createGalleryViewer } from "@tantuui/file-gallary";

const files = [{ src: "/photos/mountains.jpg", name: "Mountains" }];

const viewer = createGalleryViewer({
  items: files,
  index: 0,
  loop: true,
  onClose: () => viewer.destroy(),
});`,
      },
      TYPES,
      {
        title: "Slideshow",
        text: "Pictures advance on a timer. Video and audio play to the end and then move on.",
        code: `const viewer = createGalleryViewer({ items: files, autoPlay: true, autoPlayInterval: 3000 });
viewer.pause();
viewer.play();`,
      },
      TOKENS,
    ],
  },
];

export function FileGallerySetupPage() {
  const [id, setId] = useState(FRAMEWORKS[0].id);
  const fw = FRAMEWORKS.find((f) => f.id === id) ?? FRAMEWORKS[0];
  return (
    <>
      <PageTitle title="File Gallery: how to set up" text="The same package, @tantuui/file-gallary, works in React, Vue, Angular and plain JavaScript. Pick one to see the setup." />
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
