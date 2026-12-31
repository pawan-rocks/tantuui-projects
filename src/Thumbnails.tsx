// Project thumbnails, drawn as SVG with token colors so they follow the theme and stay sharp.
import type { ProjectId } from "./projects";

const c = (name: string) => `var(--tui-color-${name})`;

function ReactThumb() {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="Buttons, a switch, an input and chips">
      <rect width="320" height="180" fill={c("primary-subtle")} />
      <rect x="28" y="28" width="264" height="124" rx="12" fill={c("surface-default")} stroke={c("border-default")} />
      <rect x="48" y="48" width="84" height="28" rx="8" fill={c("primary-default")} />
      <rect x="64" y="59" width="52" height="6" rx="3" fill={c("white")} />
      <rect x="142" y="48" width="84" height="28" rx="8" fill={c("surface-default")} stroke={c("border-strong")} />
      <rect x="158" y="59" width="52" height="6" rx="3" fill={c("text-tertiary")} />
      <rect x="240" y="54" width="32" height="16" rx="8" fill={c("success-default")} />
      <circle cx="264" cy="62" r="6" fill={c("white")} />
      <rect x="48" y="90" width="224" height="26" rx="7" fill={c("bg-subtle")} stroke={c("border-default")} />
      <rect x="58" y="100" width="96" height="6" rx="3" fill={c("text-tertiary")} />
      <rect x="48" y="126" width="52" height="14" rx="7" fill={c("info-subtle")} />
      <rect x="106" y="126" width="62" height="14" rx="7" fill={c("warning-subtle")} />
      <rect x="174" y="126" width="44" height="14" rx="7" fill={c("rose-subtle")} />
    </svg>
  );
}

function TokensThumb() {
  const scale = ["primary-default", "info-default", "teal-default", "success-default", "warning-default", "orange-default", "rose-default", "indigo-default"];
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="Color swatches and a spacing scale">
      <rect width="320" height="180" fill={c("bg-subtle")} />
      {scale.map((s, i) => (
        <rect key={s} x={28 + i * 34} y="30" width="28" height="56" rx="8" fill={c(s)} />
      ))}
      {[8, 14, 22, 32, 44, 58].map((w, i) => (
        <rect key={w} x={28 + i * 46} y={110 - w / 4} width="34" height={w / 2} rx="2" fill={c("text-tertiary")} opacity={0.35 + i * 0.1} />
      ))}
      {[4, 8, 12, 999].map((r, i) => (
        <rect key={r} x={28 + i * 70} y="128" width="56" height="28" rx={Math.min(r, 14)} fill={c("surface-default")} stroke={c("border-strong")} />
      ))}
    </svg>
  );
}

function CalendarThumb() {
  const days = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="A week calendar with events and a timeline">
      <rect width="320" height="180" fill={c("indigo-subtle")} />
      <rect x="20" y="18" width="280" height="146" rx="12" fill={c("surface-default")} stroke={c("border-default")} />
      <rect x="36" y="30" width="70" height="8" rx="4" fill={c("text-primary")} opacity="0.7" />
      <rect x="236" y="28" width="50" height="14" rx="6" fill={c("primary-default")} />
      {days.map((d) => (
        <g key={d}>
          <rect x={36 + d * 36} y="50" width="28" height="6" rx="3" fill={c("text-tertiary")} opacity="0.5" />
          <line x1={34 + d * 36} y1="62" x2={34 + d * 36} y2="152" stroke={c("border-default")} />
        </g>
      ))}
      <circle cx="194" cy="53" r="7" fill={c("primary-default")} />
      <rect x="38" y="70" width="30" height="22" rx="4" fill={c("indigo-subtle")} stroke={c("indigo-default")} />
      <rect x="74" y="86" width="30" height="40" rx="4" fill={c("teal-subtle")} stroke={c("teal-default")} />
      <rect x="110" y="70" width="30" height="16" rx="4" fill={c("orange-subtle")} stroke={c("orange-default")} />
      <rect x="146" y="100" width="30" height="34" rx="4" fill={c("success-subtle")} stroke={c("success-default")} />
      <rect x="182" y="76" width="30" height="26" rx="4" fill={c("rose-subtle")} stroke={c("rose-default")} />
      <rect x="218" y="112" width="30" height="20" rx="4" fill={c("info-subtle")} stroke={c("info-default")} />
      <line x1="34" y1="96" x2="286" y2="96" stroke={c("danger-default")} strokeWidth="1.5" />
      <circle cx="34" cy="96" r="3" fill={c("danger-default")} />
    </svg>
  );
}

function GalleryThumb() {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="A gallery with a large image and a thumbnail strip">
      <rect width="320" height="180" fill={c("teal-subtle")} />
      <rect x="20" y="16" width="280" height="148" rx="12" fill={c("surface-default")} stroke={c("border-default")} />
      <rect x="36" y="30" width="248" height="82" rx="8" fill={c("indigo-subtle")} stroke={c("indigo-default")} />
      <circle cx="226" cy="54" r="10" fill={c("orange-default")} />
      <path d="M36 112 100 66l44 32 36-24 104 38v0H36z" fill={c("teal-default")} opacity="0.7" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={36 + i * 50} y="122" width="42" height="30" rx="5" fill={c("surface-default")} stroke={i === 1 ? c("primary-default") : c("border-strong")} strokeWidth={i === 1 ? 2 : 1} />
      ))}
    </svg>
  );
}
function MapThumb() {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="A map with a route and location pins">
      <rect width="320" height="180" fill={c("info-subtle")} />
      <path d="M0 120c50-30 90 10 140-20s90-30 180-10v90H0z" fill={c("success-subtle")} stroke={c("success-default")} />
      <path d="M30 150 90 96l60 24 70-52 70 30" fill="none" stroke={c("primary-default")} strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" strokeLinejoin="round" />
      {[[90, 96], [220, 68]].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x} ${y}c-14-16-14-30 0-30s14 14 0 30z`} transform={`translate(0 -2)`} fill={c("danger-default")} />
          <circle cx={x} cy={y - 18} r="4" fill={c("surface-default")} />
        </g>
      ))}
      <rect x="262" y="18" width="32" height="56" rx="8" fill={c("surface-default")} stroke={c("border-default")} />
      <path d="M278 30v10m-5-5h10M273 58h10" stroke={c("text-secondary")} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function AiThumb() {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="A design frame turning into code">
      <rect width="320" height="180" fill={c("primary-subtle")} />
      <rect x="24" y="30" width="108" height="120" rx="10" fill={c("surface-default")} stroke={c("border-default")} />
      <rect x="38" y="44" width="80" height="22" rx="6" fill={c("indigo-subtle")} stroke={c("indigo-default")} />
      <rect x="38" y="76" width="36" height="30" rx="6" fill={c("teal-subtle")} stroke={c("teal-default")} />
      <rect x="82" y="76" width="36" height="30" rx="6" fill={c("orange-subtle")} stroke={c("orange-default")} />
      <rect x="38" y="116" width="80" height="20" rx="6" fill={c("primary-default")} />
      <path d="M146 90h28m-8-8 8 8-8 8" fill="none" stroke={c("primary-default")} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="188" y="30" width="108" height="120" rx="10" fill={c("brand-tertiary-900")} />
      <rect x="202" y="46" width="40" height="6" rx="3" fill={c("primary-default")} />
      <rect x="210" y="62" width="70" height="6" rx="3" fill={c("text-tertiary")} />
      <rect x="210" y="78" width="54" height="6" rx="3" fill={c("teal-default")} />
      <rect x="210" y="94" width="66" height="6" rx="3" fill={c("text-tertiary")} />
      <rect x="202" y="110" width="30" height="6" rx="3" fill={c("primary-default")} />
    </svg>
  );
}
export function Thumbnail({ id }: { id: ProjectId | "ai" }) {
  return <div className="thumb">{id === "react" ? <ReactThumb /> : id === "tokens" ? <TokensThumb /> : id === "ai" ? <AiThumb /> : id === "file-gallery" ? <GalleryThumb /> : id === "map" ? <MapThumb /> : <CalendarThumb />}</div>;
}
