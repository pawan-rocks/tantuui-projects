// How to set up @tantuui/maps in each framework: install, import the stylesheet, mount, add features.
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
const INSTALL: Step = { title: "Install", text: "One package for every framework. React, Vue and Angular are optional peers: install only the one you use.", code: "npm install @tantuui/maps" };
const FEATURES: Step = {
  title: "Drawing, tracking and large point layers",
  text: "Each feature is its own import, so an app only carries what it uses. They all take the map controller.",
  code: `import { createDrawing, createDrawToolbar } from "@tantuui/maps/draw";
import { createPointLayer } from "@tantuui/maps/layers";
const drawing = createDrawing(map);
createDrawToolbar(map, drawing);
drawing.on("geometry:create", ({ feature }) => save(feature));
const layer = createPointLayer(map, { renderer: "auto", cluster: { radius: 60, maxZoom: 15 } });
layer.setData(points); // [{ id, position: [lat, lng] }]`,
};
const INDIA_NOTE = "The India layer is its own import, so apps that do not use it do not carry its boundary data (about 1 MB, loaded on first use). Pincode areas load one state at a time.";
const FRAMEWORKS: Framework[] = [
  {
    id: "react",
    label: "React",
    intro: "React 18 and above, Next.js, Remix and Vite. Import from @tantuui/maps/react and the stylesheet once. In Next.js, keep \"use client\" at the top: creating a map needs the browser.",
    steps: [
      INSTALL,
      {
        title: "Show a map",
        text: "The map fills its parent, so give the parent a height.",
        code: `import { TuiMapView, TuiTileLayer, TuiMarker, TuiPopup } from "@tantuui/maps/react";
import "@tantuui/maps/maps.css";
export function Map() {
  return (
    <div style={{ height: 480 }}>
      <TuiMapView center={[28.6139, 77.209]} zoom={12}>
        <TuiTileLayer provider="osm" />
        <TuiMarker id="delhi-hub" position={[28.6139, 77.209]}>
          <TuiPopup>Delhi Hub</TuiPopup>
        </TuiMarker>
      </TuiMapView>
    </div>
  );
}`,
      },
      {
        title: "Use the controller",
        text: "Add-ons take the controller. Inside a TuiMapView, useTuiMap() returns it.",
        code: `import { useEffect } from "react";
import { useTuiMap } from "@tantuui/maps/react";
import { createDrawing, createDrawToolbar } from "@tantuui/maps/draw";
function Drawing() {
  const map = useTuiMap();
  useEffect(() => {
    const drawing = createDrawing(map);
    const toolbar = createDrawToolbar(map, drawing);
    return () => { toolbar.destroy(); drawing.dispose(); };
  }, [map]);
  return null;
}`,
      },
      {
        title: "India map",
        text: `${INDIA_NOTE} Use TuiIndiaMap for a complete India map, or TuiIndiaLayer inside your own TuiMapView.`,
        code: `import { TuiIndiaMap, TuiMapView, TuiTileLayer, TuiIndiaLayer } from "@tantuui/maps/react";
import { indiaSampleData } from "@tantuui/maps/india";
const { data } = indiaSampleData("population"); // or your own { [stateCode]: number }
<div style={{ height: 520 }}>
  <TuiIndiaMap theme="ocean" data={data} search />
</div>
// Or on a map you already have:
<TuiMapView center={[22.5, 80]} zoom={4.5}>
  <TuiTileLayer provider="osm" />
  <TuiIndiaLayer theme="ocean" data={data} pincodes />
</TuiMapView>`,
      },
      FEATURES,
    ],
  },
  {
    id: "vue",
    label: "Vue",
    intro: "Vue 3, Nuxt and Vite. Import from @tantuui/maps/vue. The controller arrives with the ready event.",
    steps: [
      INSTALL,
      {
        title: "Show a map",
        code: `<script setup>
import { TuiMapView, TuiTileLayer, TuiMarker } from "@tantuui/maps/vue";
import "@tantuui/maps/maps.css";
</script>
<template>
  <div style="height: 480px">
    <TuiMapView :center="[28.6139, 77.209]" :zoom="12">
      <TuiTileLayer provider="osm" />
      <TuiMarker id="delhi-hub" :position="[28.6139, 77.209]" />
    </TuiMapView>
  </div>
</template>`,
      },
      {
        title: "Get the map controller",
        text: "The ready event gives you the controller. In a child component of TuiMapView, useTuiMap() returns it as a ref.",
        code: `<script setup>
import { TuiMapView, TuiTileLayer } from "@tantuui/maps/vue";
import "@tantuui/maps/maps.css";
function onReady(map) {
  map.marker.add({ id: "hq", position: [28.6139, 77.209] });
  map.view.setView([19.076, 72.8777], 10, { animate: true });
}
</script>
<template>
  <div style="height: 480px">
    <TuiMapView :center="[28.6139, 77.209]" :zoom="12" @ready="onReady">
      <TuiTileLayer provider="osm" />
    </TuiMapView>
  </div>
</template>`,
      },
      {
        title: "India map",
        text: `${INDIA_NOTE} Use TuiIndiaMap for a complete India map, or TuiIndiaLayer inside your own TuiMapView.`,
        code: `<script setup>
import { TuiIndiaMap } from "@tantuui/maps/vue";
import { indiaSampleData } from "@tantuui/maps/india";
import "@tantuui/maps/maps.css";
const { data } = indiaSampleData("population"); // or your own { [stateCode]: number }
</script>
<template>
  <div style="height: 520px">
    <TuiIndiaMap theme="ocean" :data="data" :search="true" />
  </div>
</template>`,
      },
      FEATURES,
    ],
  },
  {
    id: "angular",
    label: "Angular",
    intro: "Angular 17.2 and above. The map is a standalone component, <tui-map>, from @tantuui/maps/angular. Add maps.css to the styles array of angular.json.",
    steps: [
      INSTALL,
      {
        title: "Show a map",
        code: `import { Component } from "@angular/core";
import { TuiMapComponent, TuiTileLayerDirective, TuiMarkerComponent } from "@tantuui/maps/angular";
@Component({
  selector: "app-map",
  standalone: true,
  imports: [TuiMapComponent, TuiTileLayerDirective, TuiMarkerComponent],
  template: \`
    <tui-map style="display:block;height:480px" [center]="[28.6139, 77.209]" [zoom]="12">
      <tui-tile-layer provider="osm" />
      <tui-marker id="delhi-hub" [position]="[28.6139, 77.209]" />
    </tui-map>
  \`,
})
export class MapComponent {}`,
      },
      {
        title: "Get the map controller",
        text: "The ready output gives you the controller. You can also read it later from the component: viewChild(TuiMapComponent).controller() is null until the map exists.",
        code: `import { Component, viewChild } from "@angular/core";
import { TuiMapComponent, TuiTileLayerDirective, type MapController } from "@tantuui/maps/angular";
@Component({
  selector: "app-map",
  standalone: true,
  imports: [TuiMapComponent, TuiTileLayerDirective],
  template: \`
    <tui-map style="display:block;height:480px" [center]="[28.6139, 77.209]" [zoom]="12" (ready)="onReady($event)">
      <tui-tile-layer provider="osm" />
    </tui-map>
  \`,
})
export class MapComponent {
  readonly view = viewChild(TuiMapComponent);
  onReady(map: MapController) {
    map.marker.add({ id: "hq", position: [28.6139, 77.209] });
  }
  flyToMumbai() {
    this.view()?.controller()?.view.setView([19.076, 72.8777], 10, { animate: true });
  }
}`,
      },
      {
        title: "India map",
        text: `${INDIA_NOTE} Use tui-india-map for a complete India map, or tui-india-layer inside your own tui-map.`,
        code: `import { Component } from "@angular/core";
import { TuiIndiaMapComponent } from "@tantuui/maps/angular";
import { indiaSampleData } from "@tantuui/maps/india";
@Component({
  selector: "app-india",
  standalone: true,
  imports: [TuiIndiaMapComponent],
  template: \`<tui-india-map style="display:block;height:520px" theme="ocean" [data]="data" [search]="true" />\`,
})
export class IndiaComponent {
  data = indiaSampleData("population").data; // or your own { [stateCode]: number }
}`,
      },
      FEATURES,
    ],
  },
  {
    id: "core",
    label: "Core (plain JS/TS)",
    intro: "No framework: Svelte, Solid, a static page. Call createMap with a container. The React, Vue and Angular bindings are thin wrappers around it.",
    steps: [
      INSTALL,
      {
        title: "Show a map",
        text: "Call destroy() when the page or component goes away.",
        code: `import { createMap } from "@tantuui/maps";
import "@tantuui/maps/maps.css";
// <div id="map" style="height: 480px"></div>
// createMap returns the map controller: keep it and pass it to every add-on
const map = createMap({ container: "#map", center: [28.6139, 77.209], zoom: 12, tiles: "osm" });
map.marker.add({ id: "delhi-hub", position: [28.6139, 77.209], popup: { content: "Delhi Hub" } });
map.view.setView([19.076, 72.8777], 10, { animate: true });
map.events.on("feature:click", (e) => console.log(e.id));`,
      },
      {
        title: "India map",
        text: INDIA_NOTE,
        code: `import { createIndiaLayer, createIndiaMap, indiaSampleData } from "@tantuui/maps/india";
const { data } = indiaSampleData("population"); // or your own { [stateCode]: number }
// A complete India map in a container:
createIndiaMap({ container: "#india", theme: "ocean", data, search: true });
// Or on the map you already have:
const india = createIndiaLayer(map, { theme: "ocean", data, pincodes: true });
india.setData(null); // clear the colors`,
      },
      FEATURES,
    ],
  },
];
export function MapSetupPage() {
  const [id, setId] = useState(FRAMEWORKS[0].id);
  const fw = FRAMEWORKS.find((f) => f.id === id) ?? FRAMEWORKS[0];
  return (
    <>
      <PageTitle title="Maps: how to set up" text="The same package, @tantuui/maps, works in React, Vue, Angular and plain JavaScript. Pick one to see the setup." />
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
