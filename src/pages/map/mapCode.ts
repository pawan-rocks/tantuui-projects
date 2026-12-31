// What the Studio settings mean for the library, and the code that shows them.
// The same builders feed the live map and the code panel, so the code is what you see running.
import type { TileProviderConfig } from "@tantuui/maps";
import { DEFAULTS, DELHI, GEOFENCE, INDIA_BOX, REGION, type GroupId, type State, type Vals } from "./mapOptions";
import type { LatLngBounds } from "@tantuui/maps";
import { FLAG } from "./mapOptions";
type Obj = Record<string, unknown>;
export const GRADIENTS: Record<string, Record<number, string>> = {
  fire: { 0: "#000004", 0.4: "#b5367a", 0.7: "#fb8861", 1: "#fcfdbf" },
  ocean: { 0: "#e0f2fe", 0.5: "#38bdf8", 1: "#1e3a8a" },
  mono: { 0: "#f1f5f9", 1: "#0f172a" },
};
/** The options of one group that differ from the library's defaults */
function diff(v: Vals, g: GroupId, keys: string[], rename: Record<string, string> = {}): Obj {
  const out: Obj = {};
  for (const k of keys) if (v[k] !== DEFAULTS[g][k]) out[rename[k] ?? k] = v[k];
  return out;
}
/** The maxBounds setting as [south, west, north, east], or null for no limit */
export function maxBoundsOf(m: Vals): LatLngBounds | null {
  if (m["maxBounds"] === "delhi") return REGION;
  if (m["maxBounds"] === "india") return INDIA_BOX;
  if (m["maxBounds"] === "custom") return [Number(m["boundsSouth"]), Number(m["boundsWest"]), Number(m["boundsNorth"]), Number(m["boundsEast"])];
  return null;
}
export function tilesOf(m: Vals): string | TileProviderConfig {
  if (m["tiles"] !== "custom") return String(m["tiles"]);
  const subs = String(m["customSubdomains"]).split(",").map((x) => x.trim()).filter(Boolean);
  return { id: "custom", url: String(m["customUrl"]), attribution: String(m["customAttribution"]), maxZoom: Number(m["customMaxZoom"]), ...(subs.length ? { subdomains: subs } : {}) };
}
export function markerProps(k: Vals): Obj {
  const icon: Obj = {};
  if (k["look"] === "emoji") { icon["emoji"] = k["emoji"]; icon["size"] = k["size"]; }
  if (k["look"] === "text") { icon["text"] = k["text"]; icon["size"] = k["size"]; }
  if (k["look"] === "image") { icon["url"] = FLAG; icon["size"] = k["size"]; icon["anchor"] = [0.2, 1]; }
  if (k["color"] && k["look"] !== "image") icon["color"] = k["color"];
  const p: Obj = {};
  if (Object.keys(icon).length) p["icon"] = icon;
  if (k["label"] && k["look"] === "pin") p["label"] = k["label"];
  if (k["tooltip"]) p["tooltip"] = k["tooltip"];
  if (k["draggable"]) p["draggable"] = true;
  if (k["opacity"] !== 1) p["opacity"] = k["opacity"];
  if (k["zIndex"]) p["zIndex"] = k["zIndex"];
  if (k["animation"] !== "none") p["animation"] = k["animation"];
  if (k["className"]) p["className"] = k["className"];
  return p;
}
export function shapeProps(k: Vals): Obj {
  const style: Obj = { stroke: k["stroke"], fill: k["fill"], strokeWidth: k["strokeWidth"], strokeOpacity: k["strokeOpacity"], fillOpacity: k["fillOpacity"] };
  if (k["strokeDasharray"]) style["strokeDasharray"] = k["strokeDasharray"];
  const p: Obj = { style };
  if (k["className"]) p["className"] = k["className"];
  if (k["tooltip"]) p["tooltip"] = k["tooltip"];
  if (k["pane"] === "base") p["pane"] = "base";
  return p;
}
export const pointOptions = (p: Vals): Obj => ({ renderer: p["renderer"], cluster: p["cluster"] ? { radius: p["radius"], maxZoom: p["clusterMaxZoom"] } : false, color: p["color"], size: p["size"], ...(p["zIndex"] ? { zIndex: p["zIndex"] } : {}), clusterClick: p["clusterClick"] });
export const heatOptions = (h: Vals): Obj => ({ radius: h["radius"], blur: h["blur"], opacity: h["opacity"], minOpacity: h["minOpacity"], ...(h["maxIntensity"] ? { maxIntensity: h["maxIntensity"] } : {}), ...(h["gradient"] !== "default" ? { gradient: GRADIENTS[String(h["gradient"])] } : {}), ...(h["zIndex"] ? { zIndex: h["zIndex"] } : {}) });
export const locateOptions = (c: Vals) => diff(c, "controls", ["locatePosition", "locateWatch", "locateZoom", "locateAccuracy"], { locatePosition: "position", locateWatch: "watch", locateZoom: "zoom", locateAccuracy: "accuracy" });
export const fullscreenOptions = (c: Vals) => diff(c, "controls", ["fullscreenPosition"], { fullscreenPosition: "position" });
export const searchOptions = (c: Vals) => ({ ...diff(c, "controls", ["searchPosition", "searchPlaceholder", "searchLimit", "searchMarker", "searchZoom", "searchLanguage"], { searchPosition: "position", searchPlaceholder: "placeholder", searchLimit: "limit", searchMarker: "marker", searchZoom: "zoom", searchLanguage: "language" }), ...(c["searchSuggest"] ? { suggest: { minChars: 3, delayMs: 300 } } : {}) });
export const directionsOptions = (c: Vals): Obj => {
  const colors: Obj = {};
  if (c["directionsStart"] !== DEFAULTS.controls["directionsStart"]) colors["start"] = c["directionsStart"];
  if (c["directionsEnd"] !== DEFAULTS.controls["directionsEnd"]) colors["end"] = c["directionsEnd"];
  return { ...diff(c, "controls", ["directionsPosition", "directionsUi", "directionsMode", "directionsFit"], { directionsPosition: "position", directionsUi: "ui", directionsMode: "mode", directionsFit: "fit" }), ...(Object.keys(colors).length ? { colors } : {}) };
};
export const drawingOptions = (d: Vals): Obj => ({
  ...diff(d, "draw", ["selfIntersection", "historyLimit", "idPrefix"]),
  ...(!d["snap"] ? { snap: false } : d["snapDistance"] !== DEFAULTS.draw["snapDistance"] ? { snap: { distance: d["snapDistance"] } } : {}),
  ...(d["popups"] ? { popups: true } : {}),
});
export const toolbarOptions = (d: Vals): Obj => ({
  ...diff(d, "draw", ["toolbarPosition", "actions"], { toolbarPosition: "position" }),
  ...(d["hints"] === "always" ? { hints: "always" } : d["hints"] === "off" ? { hints: false } : {}),
});
export const serviceOptions = (t: Vals) => diff(t, "tracking", ["staleAfterMs", "historyLimit", "idleSpeed", "minMoveMeters"]);
export const trackLayerOptions = (t: Vals) => diff(t, "tracking", ["animationMs", "interpolate", "trailLength", "labels", "showGeofences"]);
export const fleetOptions = (t: Vals): Obj => ({
  center: DELHI, ...diff(t, "tracking", ["count", "spawnRadius", "roamRadius", "turn"]),
  ...(t["speedMin"] !== DEFAULTS.tracking["speedMin"] || t["speedMax"] !== DEFAULTS.tracking["speedMax"] ? { speed: [t["speedMin"], t["speedMax"]] } : {}),
  ...(t["dropouts"] ? { dropouts: true } : {}), ...(t["lateMessages"] ? { lateMessages: true } : {}),
});
export const fenceOptions = (t: Vals) => ({ ...GEOFENCE, ...diff(t, "tracking", ["hysteresis", "confirm"]) });
/** The India layer options that differ from the library's defaults, as they are passed to createIndiaLayer */
export function indiaOptions(k: Vals): Obj {
  const d = DEFAULTS.india, o: Obj = {};
  if (k["theme"] !== d["theme"]) o["theme"] = k["theme"];
  if (k["level"] !== d["level"]) o["level"] = k["level"];
  if (k["districtZoom"] !== d["districtZoom"]) o["districtZoom"] = k["districtZoom"];
  for (const key of ["labels", "panel", "legend", "search", "picker", "tooltip", "popup", "zoomOnClick", "disputed", "pincodes", "basemap", "fit", "restrict", "interactive"]) if (k[key] !== d[key]) o[key] = k[key];
  const states = String(k["states"]).split(",").map((x) => x.trim()).filter(Boolean);
  if (states.length) o["states"] = states;
  const borders: Obj = {};
  if (k["districtBorders"]) borders["districts"] = true;
  if (k["pincodeBorders"]) borders["pincodes"] = true;
  if (Object.keys(borders).length) o["borders"] = borders;
  return o;
}
// ---------------------------------------------------------------- the code panel
export type CodeTab = "vanilla" | "react" | "vue" | "angular";
export const CODE_TABS: { id: CodeTab; label: string }[] = [
  { id: "vanilla", label: "JS" },
  { id: "react", label: "React" },
  { id: "vue", label: "Vue" },
  { id: "angular", label: "Angular" },
];
/** JSON with plain keys: {"id":"a"} becomes {id: "a"} */
const lit = (v: unknown) => JSON.stringify(v).replace(/"([A-Za-z_$][\w$]*)":/g, "$1: ").replace(/,(?=\S)/g, ", ");
const indent = (text: string, by: string) => text.split("\n").map((l) => (l ? by + l : l)).join("\n");
function attrs(tab: CodeTab, props: [string, unknown][]): string[] {
  return props.map(([k, v]) => {
    if (typeof v === "string") return `${k}="${v}"`;
    if (tab === "react") return `${k}={${lit(v)}}`;
    if (tab === "vue") return `:${k}="${lit(v).replace(/"/g, "'")}"`;
    return `[${k}]="${lit(v).replace(/"/g, "'")}"`;
  });
}
function mapProps(s: State): [string, unknown][] {
  const m = s.map, d = DEFAULTS.map;
  const props: [string, unknown][] = [["center", [m["centerLat"], m["centerLng"]]], ["zoom", m["zoom"]]];
  for (const k of ["minZoom", "maxZoom", "theme", "attributionControl", "scaleControl", "gestureHandling"]) if (m[k] !== d[k]) props.push([k, m[k]]);
  const box = maxBoundsOf(m);
  if (box) props.push(["maxBounds", box]);
  return props;
}
function tag(name: string, lines: string[], close: string): string {
  return lines.length ? `<${name}\n${indent(lines.join("\n"), "  ")}\n${close}` : `<${name} ${close}`;
}
type Imports = Map<string, Set<string>>;
const addImport = (im: Imports, from: string, ...names: string[]) => { const set = im.get(from) ?? new Set<string>(); names.forEach((n) => set.add(n)); im.set(from, set); };
const renderImports = (im: Imports) => [...im].map(([from, names]) => `import { ${[...names].join(", ")} } from "${from}";`).join("\n");
const call = (fn: string, opts: Obj, first = "map") => `${fn}(${first}${Object.keys(opts).length ? `, ${lit(opts)}` : ""})`;
/** The settings as a complete example for one framework: imports, the map, the India layer, and how to get the map controller */
export function codeFor(s: State, tab: CodeTab): string {
  const m = s.map, c = s.controls, p = s.points, h = s.heat, i = s.india, d = s.draw, t = s.tracking, ov = s.overlays;
  const im: Imports = new Map();
  const body: string[] = [];
  const cleanup: string[] = [];
  const india = i["on"] ? indiaOptions(i) : null;
  const hasData = Boolean(i["on"]) && i["data"] !== "none";
  const sample = hasData ? `indiaSampleData("${i["data"]}").data` : "";
  const sampleNote = i["data"] === "population" ? " // or your own { [stateCode]: number }" : "";
  // Marker and shape are always on the studio map
  body.push(`// Marker\nmap.marker.add(${lit({ id: "m1", position: [s.marker["lat"], s.marker["lng"]], ...markerProps(s.marker) })});`);
  const shape = lit({ id: "area", geometry: "__GEOMETRY__", properties: { ...shapeProps(s.shape), ...(s.shape["geodesic"] ? { geodesic: true } : {}) }, ...(s.shape["interactive"] ? {} : { interactive: false }), ...(s.shape["visible"] ? {} : { visible: false }) }).replace('"__GEOMETRY__"', "geometry");
  body.push(`// Polygon or line (any feature): its properties set the look\nmap.features.add(${shape});`);
  if (Number(p["n"]) > 0) {
    addImport(im, "@tantuui/maps/layers", "createPointLayer");
    body.push(`// Points\nconst points = ${call("createPointLayer", pointOptions(p))};\npoints.setData(pointData); // [{ id, position: [lat, lng] }]`);
    cleanup.push("points.destroy();");
  }
  if (h["on"]) {
    addImport(im, "@tantuui/maps/layers", "createHeatmapLayer");
    body.push(`// Heatmap\nconst heat = ${call("createHeatmapLayer", heatOptions(h))};\nheat.setData(heatData); // [{ position: [lat, lng], weight }]`);
    cleanup.push("heat.destroy();");
  }
  if (ov["imageOn"]) {
    addImport(im, "@tantuui/maps/layers", "createImageOverlay");
    body.push(`// Image overlay\nconst overlay = createImageOverlay(map, ${lit({ url: "/plan.png", bounds: [28.52, 77.05, 28.68, 77.2], ...(ov["imageOpacity"] !== 1 ? { opacity: ov["imageOpacity"] } : {}), ...(ov["imageZIndex"] ? { zIndex: ov["imageZIndex"] } : {}) })});`);
    cleanup.push("overlay.destroy();");
  }
  if (ov["geojsonOn"]) {
    addImport(im, "@tantuui/maps/layers", "addGeoJson");
    body.push(`// GeoJSON\naddGeoJson(map, geojson, {\n  idPrefix: "${ov["geojsonPrefix"]}",\n  style: () => ({ style: { stroke: "${ov["geojsonStroke"]}" } }),${ov["geojsonPopup"] ? '\n  popup: (f) => f.properties?.name,' : ""}\n});`);
  }
  const ctl: string[] = [];
  if (c["fullscreenOn"]) {
    addImport(im, "@tantuui/maps/controls", "createFullscreenControl");
    const o = fullscreenOptions(c), withTarget = c["fullscreenTarget"] === "page";
    ctl.push(`createFullscreenControl(map${Object.keys(o).length || withTarget ? `, { ${[...Object.entries(o).map(([k, v]) => `${k}: ${lit(v)}`), ...(withTarget ? ["target: document.body"] : [])].join(", ")} }` : ""});`);
  }
  if (c["locateOn"]) { addImport(im, "@tantuui/maps/controls", "createLocateControl"); ctl.push(`${call("createLocateControl", locateOptions(c))};`); }
  if (c["basemapOn"]) {
    addImport(im, "@tantuui/maps/controls", "createBasemapControl");
    ctl.push(`createBasemapControl(map, ${lit({ ...(c["basemapPosition"] !== "top-right" ? { position: c["basemapPosition"] } : {}), ...(c["basemapInitial"] !== "map" ? { initial: c["basemapInitial"] } : {}), options: [{ id: "map", label: "Map", tiles: "osm" }, { id: "topo", label: "Terrain", tiles: "topo" }, { id: "sat", label: "Satellite", tiles: "satellite" }] })});`);
  }
  if (c["searchOn"]) {
    addImport(im, "@tantuui/maps/controls", "createSearchControl");
    addImport(im, "@tantuui/maps/services", "NominatimGeocoder");
    const codes = String(c["searchCountry"]).split(",").map((x) => x.trim()).filter(Boolean);
    const parts = [`geocoder: new NominatimGeocoder(${codes.length ? lit({ countryCodes: codes }) : ""})`, ...Object.entries(searchOptions(c)).map(([k, v]) => `${k}: ${lit(v)}`)];
    ctl.push(`createSearchControl(map, { ${parts.join(", ")} });`);
  }
  if (c["directionsOn"]) { addImport(im, "@tantuui/maps/controls", "createDirectionsControl"); ctl.push(`${call("createDirectionsControl", directionsOptions(c))};`); }
  if (c["menuOn"]) {
    addImport(im, "@tantuui/maps/controls", "createContextMenu", "coordinateMenuItems");
    ctl.push(`createContextMenu(map, { items: coordinateMenuItems(map)${c["menuFeatures"] ? "" : ", features: false"} });`);
  }
  if (ctl.length) body.push(`// Controls\n${ctl.join("\n")}`);
  if (d["on"]) {
    addImport(im, "@tantuui/maps/draw", "createDrawing");
    const lines = [`const drawing = ${call("createDrawing", drawingOptions(d))};`];
    cleanup.push("drawing.dispose();");
    if (d["toolbar"]) {
      addImport(im, "@tantuui/maps/draw", "createDrawToolbar");
      const to = toolbarOptions(d);
      lines.push(`const toolbar = createDrawToolbar(map, drawing${Object.keys(to).length ? `, ${lit(to)}` : ""});`);
      cleanup.push("toolbar.destroy();");
    }
    lines.push('drawing.on("geometry:create", ({ feature }) => save(feature)); // drawing.exportGeoJSON() gives every shape');
    body.push(`// Drawing\n${lines.join("\n")}`);
  }
  if (t["on"]) {
    addImport(im, "@tantuui/maps/tracking", "TrackingService", "TrackingLayer", "FleetSimulator");
    const lines = [`const service = new TrackingService(${lit(serviceOptions(t))});`.replace("({})", "()"), `const layer = new TrackingLayer(map, service${Object.keys(trackLayerOptions(t)).length ? `, ${lit(trackLayerOptions(t))}` : ""});`];
    if (t["geofence"]) lines.push(`service.addGeofence(${lit(fenceOptions(t))});`, 'service.on("geofence:enter", (e) => console.log(e.assetId, "entered", e.geofenceId));');
    lines.push(`// Your app sends real positions with service.ingest(). This simulator stands in for a feed.`, `const fleet = new FleetSimulator(${lit(fleetOptions(t))});`, "fleet.start((batch) => service.ingestMany(batch));");
    body.push(`// Tracking\n${lines.join("\n")}`);
    cleanup.push("fleet.dispose();", "layer.dispose();", "service.dispose();");
  }
  const stylesheet = 'import "@tantuui/maps/maps.css";';
  const indiaOpts = (extra: Obj = {}) => ({ ...(india ?? {}), ...extra });
  if (tab === "vanilla") {
    addImport(im, "@tantuui/maps", "createMap");
    if (i["on"]) addImport(im, "@tantuui/maps/india", "createIndiaLayer", ...(hasData ? ["indiaSampleData"] : []));
    const create = `// createMap returns the map controller\nconst map = createMap({\n  container: "#map",\n${[...mapProps(s), ["tiles", tilesOf(m)]].map(([k, v]) => `  ${k}: ${lit(v)},`).join("\n")}\n});`;
    const ind = i["on"] ? `\n// India\n${hasData ? `const values = ${sample};${sampleNote}\n` : ""}const india = createIndiaLayer(map, ${lit(indiaOpts(hasData ? { data: "__DATA__" } : {})).replace('"__DATA__"', "values")});` : "";
    return `${renderImports(im)}\n${stylesheet}\n\n${create}\n\n${body.join("\n\n")}${ind}\n\nmap.events.on("feature:click", (e) => console.log(e.id));\n// map.destroy() removes the map, its layers and every listener${cleanup.length ? `\n// Also: ${cleanup.join(" ")}` : ""}`;
  }
  const tiles = tilesOf(m);
  const tileTag = (framework: CodeTab) => (typeof tiles === "string" ? `provider="${tiles}"` : framework === "react" ? `provider={${lit(tiles)}}` : framework === "vue" ? `:provider="${lit(tiles).replace(/"/g, "'")}"` : `[provider]="${lit(tiles).replace(/"/g, "'")}"`);
  const dataDecl = hasData ? `const data = ${sample};${sampleNote}\n\n` : "";
  if (hasData) addImport(im, "@tantuui/maps/india", "indiaSampleData");
  const bodyText = body.join("\n\n");
  if (tab === "react") {
    addImport(im, "@tantuui/maps/react", "TuiMapView", "TuiTileLayer", ...(i["on"] ? ["TuiIndiaLayer"] : []), "useTuiMap");
    const imports = `import { useEffect } from "react";\n${renderImports(im)}\n${stylesheet}`;
    const indiaTag = i["on"] ? "\n" + indent(tag("TuiIndiaLayer", [...attrs(tab, Object.entries(indiaOpts())), ...(hasData ? ["data={data}"] : [])], "/>"), "    ") : "";
    const view = tag("TuiMapView", attrs(tab, mapProps(s)), ">");
    const tree = `<div style={{ height: 480 }}>\n${indent(view, "  ")}\n    <TuiTileLayer ${tileTag(tab)} />${indiaTag}\n    <Features />\n  </TuiMapView>\n</div>`;
    return `${imports}\n\n${dataDecl}// Inside <TuiMapView>, useTuiMap() gives you the map controller\nfunction Features() {\n  const map = useTuiMap();\n  useEffect(() => {\n${indent(bodyText, "    ")}\n${cleanup.length ? `    return () => {\n${indent(cleanup.join("\n"), "      ")}\n    };\n` : ""}  }, [map]);\n  return null;\n}\n\nexport function Map() {\n  return (\n${indent(tree, "    ")}\n  );\n}\n// Or take it from a prop: <TuiMapView onReady={(map) => { ... }} />`;
  }
  if (tab === "vue") {
    addImport(im, "@tantuui/maps/vue", "TuiMapView", "TuiTileLayer", ...(i["on"] ? ["TuiIndiaLayer"] : []));
    const indiaTag = i["on"] ? "\n" + indent(tag("TuiIndiaLayer", [...attrs(tab, Object.entries(indiaOpts())), ...(hasData ? [':data="data"'] : [])], "/>"), "    ") : "";
    const view = tag("TuiMapView", [...attrs(tab, mapProps(s)), '@ready="onReady"'], ">");
    const tree = `<div style="height: 480px">\n${indent(view, "  ")}\n    <TuiTileLayer ${tileTag(tab)} />${indiaTag}\n  </TuiMapView>\n</div>`;
    return `<script setup>\n${renderImports(im)}\n${stylesheet}\n\n${dataDecl}// The ready event gives you the map controller\nfunction onReady(map) {\n${indent(bodyText, "  ")}\n}\n</script>\n\n<template>\n${indent(tree, "  ")}\n</template>\n<!-- In a child component of <TuiMapView>: const map = useTuiMap(); (a ref, so use map.value) -->`;
  }
  const comps = ["TuiMapComponent", "TuiTileLayerDirective", ...(i["on"] ? ["TuiIndiaLayerComponent"] : [])];
  addImport(im, "@tantuui/maps/angular", ...comps, "type MapController");
  const indiaTag = i["on"] ? "\n" + indent(tag("tui-india-layer", [...attrs(tab, Object.entries(indiaOpts())), ...(hasData ? ['[data]="data"'] : [])], "/>"), "  ") : "";
  const view = tag("tui-map", [...attrs(tab, mapProps(s)), '(ready)="onReady($event)"'], ">");
  const tree = `${view}\n  <tui-tile-layer ${tileTag(tab)} />${indiaTag}\n</tui-map>`;
  return `import { Component } from "@angular/core";\n${renderImports(im)}\n// Add @tantuui/maps/maps.css to the styles array of angular.json\n\n@Component({\n  selector: "app-map",\n  standalone: true,\n  imports: [${comps.join(", ")}],\n  template: \`\n${indent(tree, "    ")}\n  \`,\n})\nexport class MapComponent {\n${hasData ? `  data = ${sample};${sampleNote}\n\n` : ""}  // The ready event gives you the map controller (or viewChild(TuiMapComponent).controller())\n  onReady(map: MapController) {\n${indent(bodyText, "    ")}\n  }\n}`;
}
