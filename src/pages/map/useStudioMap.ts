// Puts the Studio settings on a live map. The map is rebuilt when an option that is read at creation changes;
// each add-on (marker, shape, points, controls, drawing, tracking, India) is created and removed on its own.
import { createMap, type LatLng, type TantuMap } from "@tantuui/maps";
import { createBasemapControl, createContextMenu, createDirectionsControl, createFullscreenControl, createLocateControl, createSearchControl, coordinateMenuItems } from "@tantuui/maps/controls";
import { createDrawing, createDrawToolbar } from "@tantuui/maps/draw";
import { gaussianPoints } from "@tantuui/maps/geo";
import { addGeoJson, createHeatmapLayer, createImageOverlay, createPointLayer } from "@tantuui/maps/layers";
import { createIndiaLayer, indiaSampleData, type IndiaSampleKind } from "@tantuui/maps/india";
import { NominatimGeocoder } from "@tantuui/maps/services";
import { FleetSimulator, TrackingLayer, TrackingService } from "@tantuui/maps/tracking";
import { useEffect, useRef, useState } from "react";
import { directionsOptions, maxBoundsOf, drawingOptions, fenceOptions, fleetOptions, fullscreenOptions, heatOptions, indiaOptions, locateOptions, markerProps, pointOptions, searchOptions, serviceOptions, shapeProps, tilesOf, toolbarOptions, trackLayerOptions } from "./mapCode";
import { DELHI, GEOJSON, LINE, OVERLAY_BOUNDS, OVERLAY_URL, POLYGON, type State } from "./mapOptions";
type Stop = { destroy?: () => void; dispose?: () => void } | void;
/** Create an add-on when `on` is true and remove it when anything in `key` changes. A failure is reported, not thrown. */
function useAddon(map: TantuMap | null, on: boolean, key: unknown, make: (map: TantuMap) => Stop | (() => void), report: (m: string) => void) {
  const latest = useRef(make);
  latest.current = make;
  const k = JSON.stringify(key);
  useEffect(() => {
    if (!map || map.destroyed || !on) return;
    let made: Stop | (() => void);
    try { made = latest.current(map); } catch (e) { report(e instanceof Error ? e.message : String(e)); return; }
    return () => {
      try {
        if (typeof made === "function") made();
        else { made?.destroy?.(); made?.dispose?.(); }
      } catch { /* the map was rebuilt first */ }
    };
  }, [map, on, k]); // eslint-disable-line react-hooks/exhaustive-deps -- `make` is read through a ref, so only the settings rebuild the add-on
}
export function useStudioMap(box: HTMLDivElement | null, s: State) {
  const [map, setMap] = useState<TantuMap | null>(null);
  const [readout, setReadout] = useState("");
  const [error, setError] = useState("");
  // Where the map is, kept so a rebuild comes back to the same view
  const view = useRef<{ center: LatLng; zoom: number }>({ center: [Number(s.map["centerLat"]), Number(s.map["centerLng"])], zoom: Number(s.map["zoom"]) });
  const m = s.map;
  const tilesKey = JSON.stringify(tilesOf(m));
  useEffect(() => {
    if (!box) return;
    setError("");
    const next = createMap({
      container: box, center: view.current.center, zoom: view.current.zoom, minZoom: Number(m["minZoom"]), maxZoom: Number(m["maxZoom"]), theme: m["theme"] as "light",
      attributionControl: Boolean(m["attributionControl"]), scaleControl: Boolean(m["scaleControl"]), gestureHandling: m["gestureHandling"] as "greedy", tiles: tilesOf(m),
    });
    next.events.on("map:viewchange", ({ center, zoom }) => { view.current = { center, zoom }; setReadout(`${center[0].toFixed(4)}, ${center[1].toFixed(4)}  ·  zoom ${zoom.toFixed(1)}`); });
    setMap(next);
    return () => { setMap(null); if (!next.destroyed) next.destroy(); };
  }, [box, m["minZoom"], m["maxZoom"], m["theme"], m["attributionControl"], m["scaleControl"], m["gestureHandling"], tilesKey]); // eslint-disable-line react-hooks/exhaustive-deps -- `m` is read once per rebuild
  useEffect(() => { if (map && !map.destroyed) map.view.setZoom(Number(m["zoom"]), { animate: true }); }, [m["zoom"]]); // eslint-disable-line react-hooks/exhaustive-deps -- only the slider moves the zoom; a rebuilt map keeps its own view
  useEffect(() => { if (map && !map.destroyed) map.view.setCenter([Number(m["centerLat"]), Number(m["centerLng"])], { animate: true }); }, [m["centerLat"], m["centerLng"]]); // eslint-disable-line react-hooks/exhaustive-deps -- only the sliders move the center
  const boundsKey = JSON.stringify(maxBoundsOf(m));
  useEffect(() => { if (map && !map.destroyed) map.view.setMaxBounds(maxBoundsOf(m)); }, [map, boundsKey]); // eslint-disable-line react-hooks/exhaustive-deps -- `m` is read through boundsKey
  const rep = setError;
  // Marker and shape
  useAddon(map, true, s.marker, (mp) => {
    mp.features.add({ id: "sample-marker", geometry: { type: "Point", coordinates: [Number(s.marker["lng"]), Number(s.marker["lat"])] }, properties: markerProps(s.marker) });
    mp.features.setPopup("sample-marker", String(s.marker["popup"]) || null);
    return () => { if (mp.features.get("sample-marker")) mp.features.remove("sample-marker"); };
  }, rep);
  useAddon(map, true, s.shape, (mp) => {
    const k = s.shape, props = shapeProps(k);
    mp.features.add({ id: "sample-polygon", interactive: Boolean(k["interactive"]), visible: Boolean(k["visible"]), properties: { ...props, kind: "polygon" }, geometry: { type: "Polygon", coordinates: POLYGON } });
    // A line has no inside: leave the fill out of its style
    const { fill: _f, fillOpacity: _o, ...lineStyle } = props["style"] as Record<string, unknown>;
    void _f; void _o;
    mp.features.add({ id: "sample-line", interactive: Boolean(k["interactive"]), visible: Boolean(k["visible"]), properties: { ...props, style: lineStyle, kind: "line", geodesic: Boolean(k["geodesic"]) }, geometry: { type: "LineString", coordinates: LINE } });
    if (k["popup"]) { mp.features.setPopup("sample-polygon", String(k["popup"])); mp.features.setPopup("sample-line", String(k["popup"])); }
    return () => { for (const id of ["sample-polygon", "sample-line"]) if (mp.features.get(id)) mp.features.remove(id); };
  }, rep);
  // Layers
  useAddon(map, Number(s.points["n"]) > 0, s.points, (mp) => {
    const layer = createPointLayer(mp, pointOptions(s.points) as never);
    layer.setData(gaussianPoints(DELHI, Number(s.points["n"]), 0.08).map((position, i) => ({ id: `p${i}`, position, properties: { name: `Point ${i}` } })));
    return layer;
  }, rep);
  useAddon(map, Boolean(s.heat["on"]), s.heat, (mp) => {
    const layer = createHeatmapLayer(mp, heatOptions(s.heat) as never);
    layer.setData(gaussianPoints(DELHI, 4000, 0.05).map((position) => ({ position, weight: 0.3 + Math.random() })));
    return layer;
  }, rep);
  const ov = s.overlays;
  useAddon(map, Boolean(ov["imageOn"]), [ov["imageOpacity"], ov["imageZIndex"]], (mp) => createImageOverlay(mp, { url: OVERLAY_URL, bounds: OVERLAY_BOUNDS, opacity: Number(ov["imageOpacity"]), zIndex: Number(ov["imageZIndex"]) }), rep);
  useAddon(map, Boolean(ov["geojsonOn"]), [ov["geojsonPrefix"], ov["geojsonStroke"], ov["geojsonPopup"]], (mp) => {
    const layer = addGeoJson(mp, GEOJSON, {
      idPrefix: String(ov["geojsonPrefix"]),
      style: () => ({ style: { stroke: String(ov["geojsonStroke"]), fill: String(ov["geojsonStroke"]), fillOpacity: 0.2, strokeWidth: 3 } }),
      ...(ov["geojsonPopup"] ? { popup: (f: { properties?: { name?: string } | null }) => f.properties?.name } : {}),
    } as never);
    return () => { for (const id of layer.ids) if (mp.features.get(id)) mp.features.remove(id); };
  }, rep);
  // Controls
  const c = s.controls;
  useAddon(map, Boolean(c["fullscreenOn"]), [fullscreenOptions(c), c["fullscreenTarget"]], (mp) => createFullscreenControl(mp, { ...fullscreenOptions(c), ...(c["fullscreenTarget"] === "page" ? { target: document.body } : {}) } as never), rep);
  useAddon(map, Boolean(c["locateOn"]), locateOptions(c), (mp) => createLocateControl(mp, locateOptions(c) as never), rep);
  useAddon(map, Boolean(c["basemapOn"]), [c["basemapPosition"], c["basemapInitial"]], (mp) => createBasemapControl(mp, { position: c["basemapPosition"] as "top-right", initial: String(c["basemapInitial"]), options: [{ id: "map", label: "Map", tiles: "osm" }, { id: "topo", label: "Terrain", tiles: "topo" }, { id: "sat", label: "Satellite", tiles: "satellite" }] }), rep);
  useAddon(map, Boolean(c["searchOn"]), [searchOptions(c), c["searchCountry"]], (mp) => {
    const codes = String(c["searchCountry"]).split(",").map((x) => x.trim()).filter(Boolean);
    return createSearchControl(mp, { geocoder: new NominatimGeocoder(codes.length ? { countryCodes: codes } : {}), ...searchOptions(c) } as never);
  }, rep);
  useAddon(map, Boolean(c["directionsOn"]), directionsOptions(c), (mp) => createDirectionsControl(mp, directionsOptions(c) as never), rep);
  useAddon(map, Boolean(c["menuOn"]), c["menuFeatures"], (mp) => createContextMenu(mp, { items: coordinateMenuItems(mp), features: Boolean(c["menuFeatures"]) }), rep);
  // Drawing
  const d = s.draw;
  useAddon(map, Boolean(d["on"]), [drawingOptions(d), d["toolbar"], toolbarOptions(d)], (mp) => {
    const drawing = createDrawing(mp, drawingOptions(d) as never);
    const toolbar = d["toolbar"] ? createDrawToolbar(mp, drawing, toolbarOptions(d) as never) : null;
    return () => { toolbar?.destroy(); drawing.dispose(); };
  }, rep);
  // Tracking
  const t = s.tracking;
  useAddon(map, Boolean(t["on"]), t, (mp) => {
    const service = new TrackingService(serviceOptions(t));
    const layer = new TrackingLayer(mp, service, trackLayerOptions(t));
    if (t["geofence"]) service.addGeofence(fenceOptions(t));
    const fleet = new FleetSimulator(fleetOptions(t) as never);
    service.ingestMany(fleet.history(60));
    fleet.start((batch) => service.ingestMany(batch));
    return () => { fleet.dispose(); layer.dispose(); service.dispose(); };
  }, rep);
  // India
  const i = s.india;
  useAddon(map, Boolean(i["on"]), i, (mp) => createIndiaLayer(mp, { ...indiaOptions(i), ...(i["data"] !== "none" ? { data: indiaSampleData(i["data"] as IndiaSampleKind).data } : {}) } as never), rep);
  return { map, readout, error, clearError: () => setError("") };
}
