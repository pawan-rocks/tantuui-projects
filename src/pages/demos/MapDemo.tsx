import { TuiIndiaMap, TuiMapView, TuiMarker, TuiPopup, TuiTileLayer } from "@tantuui/maps/react";
import { Card, CodeBlock } from "../../components";
import { indiaSampleData } from "@tantuui/maps/india";
import { useMemo } from "react";
import { CITIES } from "../map/data";
export function MapDemo() {
  const population = useMemo(() => indiaSampleData("population").data, []);
  return (
    <>
      <Card className="panel">
        <div style={{ height: "28rem" }}>
          <TuiMapView center={[22.5, 79]} zoom={4.5}>
            <TuiTileLayer provider="osm" />
            {CITIES.map((c) => (
              <TuiMarker key={c.id} id={c.id} position={c.position}>
                <TuiPopup>{c.name}</TuiPopup>
              </TuiMarker>
            ))}
          </TuiMapView>
        </div>
      </Card>
      <CodeBlock>{`import { TuiMapView, TuiTileLayer, TuiMarker, TuiPopup } from "@tantuui/maps/react";
import "@tantuui/maps/maps.css";
<div style={{ height: 480 }}>
  <TuiMapView center={[28.6139, 77.209]} zoom={12}>
    <TuiTileLayer provider="osm" />
    <TuiMarker id="delhi" position={[28.6139, 77.209]}><TuiPopup>Delhi</TuiPopup></TuiMarker>
  </TuiMapView>
</div>`}</CodeBlock>
      <Card className="panel">
        <div style={{ height: "32rem" }}>
          <TuiIndiaMap theme="ocean" data={population} search />
        </div>
      </Card>
      <CodeBlock>{`import { TuiIndiaMap } from "@tantuui/maps/react";
import { indiaSampleData } from "@tantuui/maps/india";
const { data } = indiaSampleData("population");
<div style={{ height: 520 }}>
  <TuiIndiaMap theme="ocean" data={data} search />
</div>`}</CodeBlock>
    </>
  );
}
