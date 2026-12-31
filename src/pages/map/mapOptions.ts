// The Maps option schema for Map Studio: one control per option, with a plain-language help line for each.
// Groups follow the library: Map, Marker, Shape, Points, Heat, Overlays, Controls, Drawing, Tracking, India.
// Defaults are the library's own, so the code panel can show only what you changed.
import type { LatLng, LatLngBounds } from "@tantuui/maps";
export const DELHI: LatLng = [28.6139, 77.209];
/** "Delhi region only" limit for maxBounds: [south, west, north, east] */
export const REGION: LatLngBounds = [27.9, 76.6, 29.3, 78.0];
/** The box around India, for maxBounds */
export const INDIA_BOX: LatLngBounds = [6, 68, 37.5, 98];
export const FLAG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><path d="M10 4v40" stroke="#334155" stroke-width="4" stroke-linecap="round"/><path d="M12 6h26l-6 9 6 9H12z" fill="#f97316"/></svg>')}`;
export const OVERLAY_BOUNDS: LatLngBounds = [28.52, 77.05, 28.68, 77.2];
export const OVERLAY_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f97316"/><stop offset="1" stop-color="#6366f1"/></linearGradient></defs><rect width="300" height="300" fill="url(#g)"/><text x="150" y="160" font-size="28" text-anchor="middle" fill="#fff" font-family="sans-serif">Image overlay</text></svg>')}`;
export const GEOJSON = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", properties: { name: "Park" }, geometry: { type: "Polygon", coordinates: [[[77.3, 28.55], [77.36, 28.55], [77.36, 28.6], [77.3, 28.6], [77.3, 28.55]]] } },
    { type: "Feature", properties: { name: "Ring road" }, geometry: { type: "LineString", coordinates: [[77.28, 28.7], [77.33, 28.68], [77.38, 28.7]] } },
    { type: "Feature", properties: { name: "Stop A" }, geometry: { type: "Point", coordinates: [77.32, 28.64] } },
  ],
};
export const POLYGON: number[][][] = [[[77.18, 28.6], [77.24, 28.6], [77.25, 28.64], [77.2, 28.66], [77.17, 28.63], [77.18, 28.6]]];
export const LINE: number[][] = [[77.09, 28.7], [77.35, 28.55], [77.6, 28.7]];
export const GEOFENCE = { id: "depot", shape: { type: "circle" as const, center: DELHI, radius: 2500 } };
export type GroupId = "map" | "marker" | "shape" | "points" | "heat" | "overlays" | "controls" | "draw" | "tracking" | "india";
export type Value = string | number | boolean;
export type Vals = Record<string, Value>;
export type State = Record<GroupId, Vals>;
export interface Field {
  key: string;
  label: string;
  kind: "bool" | "num" | "range" | "text" | "color" | "select";
  section: string;
  /** One plain sentence: what the option does and its default */
  help: string;
  options?: [string, string][];
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  /** Show the control only when this is true (for example the emoji box only for an emoji marker) */
  when?: (v: Vals) => boolean;
  /** A switch that turns the whole feature on: shown first in its section and styled as the main toggle */
  main?: boolean;
}
export const DEFAULTS: State = {
  map: { centerLat: 28.6139, centerLng: 77.209, zoom: 12, minZoom: 0, maxZoom: 19, theme: "light", attributionControl: true, scaleControl: true, gestureHandling: "greedy", maxBounds: "none", boundsSouth: 27.9, boundsWest: 76.6, boundsNorth: 29.3, boundsEast: 78, tiles: "osm", customUrl: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", customAttribution: "&copy; OpenStreetMap contributors", customSubdomains: "", customMaxZoom: 19 },
  marker: { lat: 28.6139, lng: 77.209, look: "pin", emoji: "\u{1F3E0}", text: "HQ", color: "#4f46e5", size: 36, label: "", tooltip: "Hover text", draggable: true, opacity: 1, zIndex: 0, animation: "none", className: "", popup: "A popup, opened by a click" },
  shape: { stroke: "#4f46e5", fill: "#4f46e5", strokeWidth: 3, strokeOpacity: 0.9, fillOpacity: 0.25, strokeDasharray: "", className: "", tooltip: "A polygon", popup: "Popups open at the click point", geodesic: false, interactive: true, visible: true, pane: "default" },
  points: { n: "0", renderer: "auto", cluster: true, radius: 60, clusterMaxZoom: 15, color: "#2563eb", size: 6, zIndex: 0, clusterClick: "zoom" },
  heat: { on: false, radius: 25, blur: 15, maxIntensity: 0, gradient: "default", opacity: 0.85, minOpacity: 0.05, zIndex: 0 },
  overlays: { imageOn: false, imageOpacity: 1, imageZIndex: 0, geojsonOn: false, geojsonPrefix: "geojson-", geojsonStroke: "#059669", geojsonPopup: true },
  controls: {
    fullscreenOn: false, fullscreenPosition: "top-right", fullscreenTarget: "map",
    locateOn: false, locatePosition: "top-right", locateWatch: true, locateZoom: 16, locateAccuracy: true,
    basemapOn: false, basemapPosition: "top-right", basemapInitial: "map",
    searchOn: false, searchPosition: "top-left", searchPlaceholder: "Search a place", searchLimit: 5, searchMarker: true, searchZoom: 16, searchSuggest: false, searchLanguage: "", searchCountry: "",
    directionsOn: false, directionsPosition: "top-left", directionsUi: true, directionsMode: "driving", directionsFit: true, directionsStart: "#16a34a", directionsEnd: "#dc2626",
    menuOn: false, menuFeatures: true,
  },
  draw: { on: false, snap: true, snapDistance: 12, selfIntersection: "allow", historyLimit: 200, idPrefix: "draw-", popups: false, toolbar: true, toolbarPosition: "top-center", hints: "hover", actions: true },
  tracking: {
    on: false, staleAfterMs: 30000, historyLimit: 500, idleSpeed: 0.5, minMoveMeters: 0,
    animationMs: 1500, interpolate: true, trailLength: 40, labels: true, showGeofences: true,
    count: 8, spawnRadius: 6000, roamRadius: 8000, speedMin: 6, speedMax: 16, turn: 24, dropouts: false, lateMessages: false,
    geofence: true, hysteresis: 10, confirm: 2,
  },
  india: { on: false, data: "none", theme: "auto", level: "auto", districtZoom: 6, labels: true, panel: true, legend: true, search: false, picker: false, tooltip: true, popup: false, zoomOnClick: true, disputed: true, pincodes: false, districtBorders: false, pincodeBorders: false, states: "", basemap: true, fit: true, restrict: false, interactive: true },
};
const o = (...v: string[]): [string, string][] => v.map((x) => [x, x]);
const CORNER = o("top-left", "top-right", "bottom-left", "bottom-right");
export const FIELDS: Record<GroupId, Field[]> = {
  map: [
    { section: "View and limits", key: "centerLat", label: "center (latitude)", kind: "range", min: -85, max: 85, step: 0.01, help: "Where the map is, as [latitude, longitude]. Changing it moves the map." },
    { section: "View and limits", key: "centerLng", label: "center (longitude)", kind: "range", min: -180, max: 180, step: 0.01, help: "Degrees east. Delhi is 77.2, Mumbai is 72.9." },
    { section: "View and limits", key: "zoom", label: "zoom", kind: "range", min: 0, max: 19, step: 0.1, help: "How close the map is. Fractional values such as 12.5 work. It stays between minZoom and maxZoom." },
    { section: "View and limits", key: "minZoom", label: "minZoom", kind: "range", min: 0, max: 18, step: 0.1, help: "The lowest zoom the user can reach (default 0)." },
    { section: "View and limits", key: "maxZoom", label: "maxZoom", kind: "range", min: 1, max: 19, step: 0.1, help: "The highest zoom the user can reach (default: the highest zoom of the tiles)." },
    { section: "View and limits", key: "maxBounds", label: "maxBounds", kind: "select", options: [["none", "none"], ["delhi", "Delhi region"], ["india", "India"], ["custom", "custom box"]], help: "Keeps the view inside [south, west, north, east]. Panning and zooming out stop at the edge." },
    { section: "View and limits", key: "boundsSouth", label: "maxBounds south", kind: "range", min: -85, max: 85, step: 0.1, when: (v) => v["maxBounds"] === "custom", help: "The southern edge, in degrees of latitude." },
    { section: "View and limits", key: "boundsWest", label: "maxBounds west", kind: "range", min: -180, max: 180, step: 0.1, when: (v) => v["maxBounds"] === "custom", help: "The western edge, in degrees of longitude." },
    { section: "View and limits", key: "boundsNorth", label: "maxBounds north", kind: "range", min: -85, max: 85, step: 0.1, when: (v) => v["maxBounds"] === "custom", help: "The northern edge, in degrees of latitude." },
    { section: "View and limits", key: "boundsEast", label: "maxBounds east", kind: "range", min: -180, max: 180, step: 0.1, when: (v) => v["maxBounds"] === "custom", help: "The eastern edge, in degrees of longitude." },
    { section: "Tiles (the map picture)", key: "tiles", label: "tiles", kind: "select", options: o("osm", "topo", "satellite", "custom"), help: "A preset name, or \"custom\" for your own tile server (MapTiler, Stadia, self-hosted)." },
    { section: "Tiles (the map picture)", key: "customUrl", label: "url", kind: "text", when: (v) => v["tiles"] === "custom", help: "URL template with {z}, {x} and {y}. Also {-y}, {quadkey}, {s} and {r}." },
    { section: "Tiles (the map picture)", key: "customAttribution", label: "attribution", kind: "text", when: (v) => v["tiles"] === "custom", help: "Credit text shown on the map. Only http(s) links are kept. Check your provider's terms." },
    { section: "Tiles (the map picture)", key: "customSubdomains", label: "subdomains", kind: "text", hint: "a,b,c", when: (v) => v["tiles"] === "custom", help: "Values that replace {s} in the URL, separated by commas." },
    { section: "Tiles (the map picture)", key: "customMaxZoom", label: "maxZoom of the tiles", kind: "range", min: 1, max: 22, when: (v) => v["tiles"] === "custom", help: "The highest zoom your server has tiles for." },
    { section: "Look and behavior", key: "theme", label: "theme", kind: "select", options: o("light", "dark", "custom"), help: "\"dark\" re-colors the tiles for night use. \"custom\" leaves every color to your CSS." },
    { section: "Look and behavior", key: "attributionControl", label: "attributionControl", kind: "bool", help: "The tile credit line. Keep it on with OpenStreetMap tiles: their license requires it." },
    { section: "Look and behavior", key: "scaleControl", label: "scaleControl", kind: "bool", help: "A metric scale bar at the bottom of the map." },
    { section: "Look and behavior", key: "gestureHandling", label: "gestureHandling", kind: "select", options: o("greedy", "cooperative"), help: "\"cooperative\" is for maps inside a scrolling page: the wheel zooms only with Ctrl or Cmd, and one finger scrolls the page." },
  ],
  marker: [
    { section: "Position", key: "lat", label: "position (latitude)", kind: "range", min: -85, max: 85, step: 0.01, help: "Where the marker is, as [latitude, longitude]. Changing it moves the marker." },
    { section: "Position", key: "lng", label: "position (longitude)", kind: "range", min: -180, max: 180, step: 0.01, help: "Degrees east." },
    { section: "Look", key: "look", label: "icon", kind: "select", options: [["pin", "default pin"], ["emoji", "emoji badge"], ["text", "text badge"], ["image", "your own image"]], help: "The marker's shape: the standard pin, a badge with an emoji or short text, or an image." },
    { section: "Look", key: "emoji", label: "icon.emoji", kind: "text", when: (v) => v["look"] === "emoji", help: "The emoji shown in the badge." },
    { section: "Look", key: "text", label: "icon.text", kind: "text", when: (v) => v["look"] === "text", help: "Short text shown in the badge." },
    { section: "Look", key: "color", label: "icon.color", kind: "color", when: (v) => v["look"] !== "image", help: "Recolors the pin or the badge." },
    { section: "Look", key: "size", label: "icon.size", kind: "range", min: 20, max: 72, when: (v) => v["look"] !== "pin", help: "Badge or image size in pixels." },
    { section: "Look", key: "label", label: "label", kind: "text", when: (v) => v["look"] === "pin", help: "Up to 3 characters drawn inside the default pin, like Google Maps marker labels." },
    { section: "Look", key: "opacity", label: "opacity", kind: "range", min: 0, max: 1, step: 0.05, help: "0 is invisible, 1 is solid (default)." },
    { section: "Look", key: "zIndex", label: "zIndex", kind: "range", min: 0, max: 20, help: "Stacking order among markers. Higher is on top." },
    { section: "Look", key: "animation", label: "animation", kind: "select", options: o("none", "drop", "bounce"), help: "\"drop\" plays a drop-in. \"bounce\" bounces until removed." },
    { section: "Look", key: "className", label: "className", kind: "text", hint: "my-marker", help: "Extra CSS classes for the marker element." },
    { section: "Behavior", key: "draggable", label: "draggable", kind: "bool", help: "The user can drag the marker. On drop the position updates and feature:dragend fires." },
    { section: "Behavior", key: "tooltip", label: "tooltip", kind: "text", help: "Text shown when the pointer rests on the marker. Never parsed as HTML." },
    { section: "Behavior", key: "popup", label: "popup", kind: "text", help: "Content that opens when the marker is clicked." },
  ],
  shape: [
    { section: "style", key: "stroke", label: "stroke", kind: "color", help: "Line color." },
    { section: "style", key: "fill", label: "fill", kind: "color", help: "Fill color (areas only)." },
    { section: "style", key: "strokeWidth", label: "strokeWidth", kind: "range", min: 0, max: 12, help: "Line width in pixels." },
    { section: "style", key: "strokeOpacity", label: "strokeOpacity", kind: "range", min: 0, max: 1, step: 0.05, help: "0 to 1." },
    { section: "style", key: "fillOpacity", label: "fillOpacity", kind: "range", min: 0, max: 1, step: 0.05, help: "0 to 1." },
    { section: "style", key: "strokeDasharray", label: "strokeDasharray", kind: "text", hint: "8 6", help: "Dashes: the length of a dash, then the gap, in pixels." },
    { section: "Feature properties", key: "className", label: "className", kind: "text", hint: "my-zone", help: "Extra CSS classes, so you can style the shape from your stylesheet." },
    { section: "Feature properties", key: "tooltip", label: "tooltip", kind: "text", help: "Hover text." },
    { section: "Feature properties", key: "popup", label: "popup", kind: "text", help: "Opens at the click point." },
    { section: "Feature properties", key: "geodesic", label: "geodesic", kind: "bool", help: "The line bends like a great circle, the shortest path on the globe." },
    { section: "Feature properties", key: "interactive", label: "interactive", kind: "bool", help: "Off: the shape ignores the pointer (no hover, click or popup)." },
    { section: "Feature properties", key: "visible", label: "visible", kind: "bool", help: "Off hides the shape without removing it." },
    { section: "Feature properties", key: "pane", label: "pane", kind: "select", options: o("default", "base"), help: "\"base\" draws the shape in the bottom layer, under India names and every other shape." },
  ],
  points: [
    { section: "createPointLayer", key: "n", label: "points", kind: "select", options: [["0", "none"], ["1000", "1,000"], ["5000", "5,000"], ["50000", "50,000"], ["200000", "200,000"]], main: true, help: "How many sample points to draw around Delhi. Pick \"none\" to turn the layer off." },
    { section: "createPointLayer", key: "renderer", label: "renderer", kind: "select", options: o("auto", "canvas", "webgl"), help: "\"auto\" uses WebGL from 25,000 points when the browser supports it, otherwise Canvas." },
    { section: "createPointLayer", key: "color", label: "color", kind: "color", help: "Default point color." },
    { section: "createPointLayer", key: "size", label: "size", kind: "range", min: 2, max: 20, help: "Default point size in pixels." },
    { section: "createPointLayer", key: "zIndex", label: "zIndex", kind: "range", min: 0, max: 20, help: "Stacking order among layers." },
    { section: "Clustering", key: "cluster", label: "cluster", kind: "bool", help: "Groups nearby points into numbered circles that split as you zoom in." },
    { section: "Clustering", key: "radius", label: "cluster.radius", kind: "range", min: 20, max: 160, when: (v) => Boolean(v["cluster"]), help: "Cluster radius in screen pixels (default 60)." },
    { section: "Clustering", key: "clusterMaxZoom", label: "cluster.maxZoom", kind: "range", min: 8, max: 19, when: (v) => Boolean(v["cluster"]), help: "The highest zoom that still clusters. Above it every point is shown." },
    { section: "Clustering", key: "clusterClick", label: "clusterClick", kind: "select", options: o("zoom", "none"), when: (v) => Boolean(v["cluster"]), help: "What a click on a cluster does: zoom into it, or nothing." },
  ],
  heat: [
    { section: "createHeatmapLayer", key: "on", label: "show the heatmap", kind: "bool", main: true, help: "Draws 4,000 sample points around Delhi as a heat glow." },
    { section: "createHeatmapLayer", key: "radius", label: "radius", kind: "range", min: 5, max: 80, help: "Radius of each point's glow in pixels (default 25)." },
    { section: "createHeatmapLayer", key: "blur", label: "blur", kind: "range", min: 1, max: 60, help: "Softness of the glow's edge in pixels (default 15)." },
    { section: "createHeatmapLayer", key: "maxIntensity", label: "maxIntensity", kind: "range", min: 0, max: 5, step: 0.1, help: "The weight that counts as full heat. 0 means the largest weight in the data." },
    { section: "createHeatmapLayer", key: "gradient", label: "gradient", kind: "select", options: o("default", "fire", "ocean", "mono"), help: "Color stops from cold (0) to hot (1). Default: blue, cyan, lime, yellow, red." },
    { section: "createHeatmapLayer", key: "opacity", label: "opacity", kind: "range", min: 0, max: 1, step: 0.05, help: "Whole-layer opacity (default 0.85)." },
    { section: "createHeatmapLayer", key: "minOpacity", label: "minOpacity", kind: "range", min: 0, max: 1, step: 0.05, help: "The faintest visible heat (default 0.05)." },
    { section: "createHeatmapLayer", key: "zIndex", label: "zIndex", kind: "range", min: 0, max: 20, help: "Stacking order among layers." },
  ],
  overlays: [
    { section: "createImageOverlay", key: "imageOn", label: "show an image overlay", kind: "bool", main: true, help: "Pins a picture between two corners, like a floor plan or a scanned map." },
    { section: "createImageOverlay", key: "imageOpacity", label: "opacity", kind: "range", min: 0, max: 1, step: 0.05, help: "0 to 1 (default 1)." },
    { section: "createImageOverlay", key: "imageZIndex", label: "zIndex", kind: "range", min: 0, max: 20, help: "Stacking order among layers." },
    { section: "addGeoJson", key: "geojsonOn", label: "add GeoJSON", kind: "bool", main: true, help: "Turns GeoJSON (a park, a road and a stop) into map features." },
    { section: "addGeoJson", key: "geojsonPrefix", label: "idPrefix", kind: "text", help: "Prefix for the feature ids that are created (default \"geojson-\")." },
    { section: "addGeoJson", key: "geojsonStroke", label: "style (per feature)", kind: "color", help: "A function you give returns the style for each feature. Here it sets the line color." },
    { section: "addGeoJson", key: "geojsonPopup", label: "popup (per feature)", kind: "bool", help: "A function that returns the popup text for each feature. Here it shows the name." },
  ],
  controls: [
    { section: "Fullscreen", key: "fullscreenOn", label: "createFullscreenControl", kind: "bool", main: true, help: "A button that puts the map in fullscreen." },
    { section: "Fullscreen", key: "fullscreenPosition", label: "position", kind: "select", options: CORNER, help: "Corner of the map (default top-right)." },
    { section: "Fullscreen", key: "fullscreenTarget", label: "target", kind: "select", options: [["map", "the map"], ["page", "the whole page"]], help: "What goes fullscreen. Use a parent to keep your own panels visible." },
    { section: "Locate", key: "locateOn", label: "createLocateControl", kind: "bool", main: true, help: "A button that finds the user and shows a blue dot. The browser asks for permission." },
    { section: "Locate", key: "locatePosition", label: "position", kind: "select", options: CORNER, help: "Corner of the map (default top-right)." },
    { section: "Locate", key: "locateWatch", label: "watch", kind: "bool", help: "Keep the dot and accuracy circle updating (default on)." },
    { section: "Locate", key: "locateZoom", label: "zoom", kind: "range", min: 1, max: 19, help: "Zoom to at least this level when first found (default 16)." },
    { section: "Locate", key: "locateAccuracy", label: "accuracy", kind: "bool", help: "Draw the accuracy circle (default on)." },
    { section: "Base map switcher", key: "basemapOn", label: "createBasemapControl", kind: "bool", main: true, help: "A menu to switch between Map, Terrain and Satellite." },
    { section: "Base map switcher", key: "basemapPosition", label: "position", kind: "select", options: CORNER, help: "Corner of the map (default top-right)." },
    { section: "Base map switcher", key: "basemapInitial", label: "initial", kind: "select", options: [["map", "Map"], ["topo", "Terrain"], ["sat", "Satellite"]], help: "Which base map shows first (default: the first)." },
    { section: "Search box", key: "searchOn", label: "createSearchControl", kind: "bool", main: true, help: "A search box that finds places with the public OpenStreetMap geocoder (about one request a second)." },
    { section: "Search box", key: "searchPosition", label: "position", kind: "select", options: CORNER, help: "Corner of the map (default top-left)." },
    { section: "Search box", key: "searchPlaceholder", label: "placeholder", kind: "text", help: "Text shown in the empty box." },
    { section: "Search box", key: "searchLimit", label: "limit", kind: "range", min: 1, max: 10, help: "Most results listed (default 5)." },
    { section: "Search box", key: "searchMarker", label: "marker", kind: "bool", help: "Drop a pin with a popup on the chosen place (default on)." },
    { section: "Search box", key: "searchZoom", label: "zoom", kind: "range", min: 1, max: 19, help: "Zoom used for a place without a bounding box (default 16)." },
    { section: "Search box", key: "searchSuggest", label: "suggest", kind: "bool", help: "Search while typing. Off by default: the public OpenStreetMap geocoder forbids type-ahead." },
    { section: "Search box", key: "searchLanguage", label: "language", kind: "text", hint: "en", help: "Preferred language of the results, as a language code." },
    { section: "Search box", key: "searchCountry", label: "NominatimGeocoder countryCodes", kind: "text", hint: "in", help: "Only return places in these countries (ISO codes, comma separated)." },
    { section: "Directions", key: "directionsOn", label: "createDirectionsControl", kind: "bool", main: true, help: "Pins A and B, a route and turn-by-turn steps. Uses OSRM's public server: for real traffic use your own." },
    { section: "Directions", key: "directionsPosition", label: "position", kind: "select", options: CORNER, help: "Corner of the map (default top-left)." },
    { section: "Directions", key: "directionsUi", label: "ui", kind: "bool", help: "The little panel with buttons, summary and steps. Off: control it from code only." },
    { section: "Directions", key: "directionsMode", label: "mode", kind: "select", options: o("driving", "walking", "cycling"), help: "Starting travel mode (default driving)." },
    { section: "Directions", key: "directionsFit", label: "fit", kind: "bool", help: "Zoom to the route when it is found (default on)." },
    { section: "Directions", key: "directionsStart", label: "colors.start", kind: "color", help: "Color of the A pin (default green)." },
    { section: "Directions", key: "directionsEnd", label: "colors.end", kind: "color", help: "Color of the B pin (default red)." },
    { section: "Context menu", key: "menuOn", label: "createContextMenu", kind: "bool", main: true, help: "A right-click menu with the clicked coordinates and a copy action." },
    { section: "Context menu", key: "menuFeatures", label: "features", kind: "bool", help: "Also open on right click of markers and shapes (default on)." },
  ],
  draw: [
    { section: "createDrawing", key: "on", label: "turn drawing on", kind: "bool", main: true, help: "Point, line, polygon, rectangle and circle, with editing, undo and redo." },
    { section: "createDrawing", key: "snap", label: "snap", kind: "bool", help: "Snap to nearby vertices of drawn shapes (default on). Hold Alt to bypass." },
    { section: "createDrawing", key: "snapDistance", label: "snap.distance", kind: "range", min: 4, max: 40, when: (v) => Boolean(v["snap"]), help: "Snap distance in pixels (default 12)." },
    { section: "createDrawing", key: "selfIntersection", label: "selfIntersection", kind: "select", options: o("allow", "reject"), help: "A polygon whose edges cross itself: \"allow\" keeps it and warns, \"reject\" refuses it." },
    { section: "createDrawing", key: "historyLimit", label: "historyLimit", kind: "range", min: 10, max: 500, step: 10, help: "Undo steps kept (default 200)." },
    { section: "createDrawing", key: "idPrefix", label: "idPrefix", kind: "text", help: "Prefix of the ids of drawn shapes (default \"draw-\")." },
    { section: "createDrawing", key: "popups", label: "popups", kind: "bool", help: "A popup on every shape with its name and size, such as \"Polygon 1: 2.4 km²\"." },
    { section: "createDrawToolbar", key: "toolbar", label: "show the toolbar", kind: "bool", help: "The floating bar with the tools, undo, redo and delete." },
    { section: "createDrawToolbar", key: "toolbarPosition", label: "position", kind: "select", options: o("top-center", "top-left", "top-right", "bottom-center", "bottom-left", "bottom-right", "left", "right"), when: (v) => Boolean(v["toolbar"]), help: "Where the bar sits (default top-center). \"left\" and \"right\" stand the bar up on that edge." },
    { section: "createDrawToolbar", key: "hints", label: "hints", kind: "select", options: [["hover", "on hover (default)"], ["always", "always visible"], ["off", "never"]], when: (v) => Boolean(v["toolbar"]), help: "The one-line instruction for the current tool. \"hover\" shows it only while the pointer or focus is on the bar." },
    { section: "createDrawToolbar", key: "actions", label: "actions", kind: "bool", when: (v) => Boolean(v["toolbar"]), help: "The second row with hole, part, merge and fix actions (default on)." },
  ],
  tracking: [
    { section: "Live tracking", key: "on", label: "start a simulated fleet", kind: "bool", main: true, help: "A FleetSimulator sends positions to a TrackingService, and a TrackingLayer draws the vehicles." },
    { section: "new TrackingService", key: "staleAfterMs", label: "staleAfterMs", kind: "range", min: 0, max: 60000, step: 1000, help: "Mark an asset offline when nothing arrives for this long. 0 turns it off (default 30000)." },
    { section: "new TrackingService", key: "historyLimit", label: "historyLimit", kind: "range", min: 0, max: 1000, step: 50, help: "Most positions kept per asset (default 500). 0 keeps no history." },
    { section: "new TrackingService", key: "idleSpeed", label: "idleSpeed", kind: "range", min: 0, max: 5, step: 0.1, help: "Below this speed (m/s) an asset without a status counts as idle (default 0.5)." },
    { section: "new TrackingService", key: "minMoveMeters", label: "minMoveMeters", kind: "range", min: 0, max: 50, help: "Ignore fixes that moved less than this (GPS jitter, default 0)." },
    { section: "new TrackingLayer", key: "animationMs", label: "animationMs", kind: "range", min: 0, max: 3000, step: 100, help: "The longest glide between two fixes in ms (default 1500)." },
    { section: "new TrackingLayer", key: "interpolate", label: "interpolate", kind: "bool", help: "Glide markers between fixes (default on; off when the user prefers reduced motion)." },
    { section: "new TrackingLayer", key: "trailLength", label: "trailLength", kind: "range", min: 0, max: 100, help: "Points kept in each trail (default 40). 0 hides trails." },
    { section: "new TrackingLayer", key: "labels", label: "labels", kind: "bool", help: "Show the vehicle id next to each marker (default on)." },
    { section: "new TrackingLayer", key: "showGeofences", label: "showGeofences", kind: "bool", help: "Draw the geofences of the service (default on)." },
    { section: "new FleetSimulator", key: "count", label: "count", kind: "range", min: 1, max: 40, help: "Number of vehicles (default 12)." },
    { section: "new FleetSimulator", key: "spawnRadius", label: "spawnRadius", kind: "range", min: 500, max: 20000, step: 500, help: "Vehicles start within this many meters of the center (default 6000)." },
    { section: "new FleetSimulator", key: "roamRadius", label: "roamRadius", kind: "range", min: 1000, max: 30000, step: 500, help: "Vehicles beyond this distance turn back to the center (default 8000)." },
    { section: "new FleetSimulator", key: "speedMin", label: "speed (slowest, m/s)", kind: "range", min: 1, max: 30, help: "The slowest speed. Default [6, 16] meters per second." },
    { section: "new FleetSimulator", key: "speedMax", label: "speed (fastest, m/s)", kind: "range", min: 1, max: 40, help: "The fastest speed." },
    { section: "new FleetSimulator", key: "turn", label: "turn", kind: "range", min: 1, max: 90, help: "The most a vehicle turns in one second, in degrees (default 24)." },
    { section: "new FleetSimulator", key: "dropouts", label: "dropouts", kind: "bool", help: "Now and then one vehicle goes silent, so you can see \"offline\"." },
    { section: "new FleetSimulator", key: "lateMessages", label: "lateMessages", kind: "bool", help: "Now and then an old message is sent again. A feed must reject it." },
    { section: "Geofence", key: "geofence", label: "addGeofence (2.5 km circle)", kind: "bool", help: "Reports when a vehicle enters or leaves the circle around Delhi." },
    { section: "Geofence", key: "hysteresis", label: "hysteresis", kind: "range", min: 0, max: 100, when: (v) => Boolean(v["geofence"]), help: "Meters a vehicle must move past the edge before it counts as having left (default 10)." },
    { section: "Geofence", key: "confirm", label: "confirm", kind: "range", min: 1, max: 6, when: (v) => Boolean(v["geofence"]), help: "Consecutive fixes that must agree before enter or exit fires (default 2)." },
  ],
  india: [
    { section: "createIndiaLayer", key: "on", label: "show the India layer", kind: "bool", main: true, help: "State, district and pincode boundaries that you can color by data." },
    { section: "Data and look", key: "data", label: "data", kind: "select", options: [["none", "none"], ["population", "population 2011"], ["random-states", "random, by state"], ["random-districts", "random, by district"]], help: "Colors the regions by a number each (a choropleth chart). Your own data is { [stateCode]: number }." },
    { section: "Data and look", key: "theme", label: "theme", kind: "select", options: o("auto", "light", "dark", "ocean", "forest", "sunset", "mono", "blueprint", "paper"), help: "\"auto\" follows the map's light or dark mode and your CSS." },
    { section: "Data and look", key: "labels", label: "labels", kind: "bool", help: "Names of the regions on the map (default on)." },
    { section: "Data and look", key: "legend", label: "legend", kind: "bool", help: "The color bar of the chart (default on when there is data)." },
    { section: "Data and look", key: "panel", label: "panel", kind: "bool", help: "The card with the breadcrumb, totals and legend (default on)." },
    { section: "Levels", key: "level", label: "level", kind: "select", options: o("auto", "states", "districts", "pincodes"), help: "\"auto\" goes states, then districts, then pincodes as you zoom. Or fix one." },
    { section: "Levels", key: "districtZoom", label: "districtZoom", kind: "range", min: 3, max: 12, help: "The zoom at which districts take over from states in auto mode (default 6)." },
    { section: "Levels", key: "pincodes", label: "pincodes", kind: "bool", help: "Adds the pincode level and pincode search (19,312 areas, loaded one state at a time)." },
    { section: "Levels", key: "states", label: "states", kind: "text", hint: "Kerala, Goa", help: "Show only these states (names or codes, comma separated)." },
    { section: "Levels", key: "districtBorders", label: "borders.districts", kind: "bool", help: "Outline districts on the state map." },
    { section: "Levels", key: "pincodeBorders", label: "borders.pincodes", kind: "bool", help: "Outline pincode areas from zoom 7. This loads pincode data." },
    { section: "Behavior", key: "search", label: "search", kind: "bool", help: "A search box for states, districts and pincodes." },
    { section: "Behavior", key: "picker", label: "picker", kind: "bool", help: "Two drop-downs (state, then district) that select and zoom." },
    { section: "Behavior", key: "tooltip", label: "tooltip", kind: "bool", help: "Hover text for each region (default on)." },
    { section: "Behavior", key: "popup", label: "popup", kind: "bool", help: "A card that opens where a region is clicked (default off)." },
    { section: "Behavior", key: "zoomOnClick", label: "zoomOnClick", kind: "bool", help: "Zoom to a region when it is clicked (default on). A click always selects it." },
    { section: "Behavior", key: "interactive", label: "interactive", kind: "bool", help: "Off: regions ignore the pointer." },
    { section: "Behavior", key: "disputed", label: "disputed", kind: "bool", help: "Draw the strips that two states both claim (default on)." },
    { section: "View", key: "basemap", label: "basemap", kind: "bool", help: "Keep the street tiles under the regions. Off gives a plain chart." },
    { section: "View", key: "fit", label: "fit", kind: "bool", help: "Zoom the map to India when the layer is created (default on)." },
    { section: "View", key: "restrict", label: "restrict", kind: "bool", help: "Keep the view inside India (default off)." },
  ],
};
export const GROUPS: { id: GroupId; label: string; text: string }[] = [
  { id: "india", label: "India", text: "States, districts and pincodes" },
  { id: "map", label: "Map", text: "The map itself: view, tiles, theme, gestures" },
  { id: "marker", label: "Marker", text: "A pin, badge or image at one place" },
  { id: "shape", label: "Shape", text: "Polygons and lines with a style" },
  { id: "points", label: "Points", text: "Up to 200,000 points, clustered" },
  { id: "heat", label: "Heat", text: "A heat glow from weighted points" },
  { id: "overlays", label: "Overlays", text: "An image over the map, and GeoJSON" },
  { id: "controls", label: "Controls", text: "Fullscreen, locate, search, directions" },
  { id: "draw", label: "Drawing", text: "Draw and edit shapes, export GeoJSON" },
  { id: "tracking", label: "Tracking", text: "Live vehicles, trails and geofences" },
];
/** Notes shown under a group */
export const NOTES: Partial<Record<GroupId, string>> = {
  map: "Most Map options are read when the map is created, so changing one rebuilds the map at the same view.",
  shape: "A polygon and a line share these properties. Colors in `style` win over the CSS variables (--tui-shape-stroke and the others). Leave `style` out to style from CSS.",
  controls: "Each control is its own import from @tantuui/maps/controls. Turn on only what your app needs.",
  tracking: "The simulator stands in for your real feed. In your app, send positions with service.ingest() or a WebSocketTransport.",
  india: "The India layer loads its boundary data on first use, as its own chunk (about 1 MB). Pincode areas load one state at a time.",
};
/** Recipes: a starting point that sets several options at once */
export interface Recipe {
  id: string;
  label: string;
  text: string;
  group: GroupId;
  set: Partial<State>;
}
export const RECIPES: Recipe[] = [
  { id: "night", label: "Night map", text: "Dark theme with a scale bar", group: "map", set: { map: { theme: "dark" } } },
  { id: "embed", label: "Scroll-friendly embed", text: "Cooperative gestures and fullscreen", group: "map", set: { map: { gestureHandling: "cooperative" }, controls: { fullscreenOn: true } } },
  { id: "store", label: "Store locator", text: "Emoji pin, search and locate", group: "marker", set: { marker: { look: "emoji", emoji: "\u{1F6D2}", animation: "drop" }, controls: { searchOn: true, locateOn: true } } },
  { id: "fleet", label: "Fleet tracking", text: "Moving vehicles, trails and a geofence", group: "tracking", set: { tracking: { on: true } } },
  { id: "big", label: "50,000 points", text: "Clustered, drawn with WebGL when available", group: "points", set: { points: { n: 50000 } } },
  { id: "heat", label: "Heat map", text: "Fire colors", group: "heat", set: { heat: { on: true, gradient: "fire" } } },
  { id: "draw", label: "Drawing tools", text: "Draw, edit, undo, export", group: "draw", set: { draw: { on: true, popups: true } } },
  { id: "india", label: "India population", text: "A colored chart by state", group: "india", set: { map: { centerLat: 22.5, centerLng: 80, zoom: 4.5, minZoom: 4.5 }, india: { on: true, data: "population", theme: "ocean", basemap: false, search: true, fit: false } } },
];
/** The defaults with a recipe's settings on top */
export function applyRecipe(r: Recipe): State {
  const next = JSON.parse(JSON.stringify(DEFAULTS)) as State;
  for (const [g, v] of Object.entries(r.set) as [GroupId, Vals][]) Object.assign(next[g], v);
  return next;
}
/** What the studio shows when it opens: the India map colored by population, min zoom 4.5 (change it with the minZoom control), and the drawing toolbar at the bottom right */
export const START: State = (() => {
  const s = applyRecipe(RECIPES.find((r) => r.id === "india")!);
  // The drawing toolbar is on from the start, in the bottom-right corner (change it in the Drawing group)
  Object.assign(s.draw, { on: true, toolbarPosition: "bottom-right" });
  return s;
})();
export const isChanged = (s: State, g: GroupId, key: string) => JSON.stringify(s[g][key]) !== JSON.stringify(DEFAULTS[g][key]);
export const changedKeys = (s: State, g: GroupId) => FIELDS[g].filter((f) => isChanged(s, g, f.key)).map((f) => f.key);
