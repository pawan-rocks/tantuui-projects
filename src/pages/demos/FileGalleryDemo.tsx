import { Button } from "@tantuui/react";
import { TuiFileGallery } from "@tantuui/file-gallary/react";
import { useMemo, useState } from "react";
import { Card, CodeBlock, ToggleGroup } from "../../components";
import { sampleFiles } from "../file-gallery/data";

type Mode = "inline" | "grid" | "modal";

const MODES = [
  { id: "inline", label: "Inline" },
  { id: "grid", label: "Grid" },
  { id: "modal", label: "Modal" },
] as const;

export function FileGalleryDemo() {
  const files = useMemo(sampleFiles, []);
  const [mode, setMode] = useState<Mode>("inline");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  return (
    <>
      <Card className="panel demo-controls">
        <ToggleGroup label="Mode" value={mode} onChange={setMode} options={MODES.map((m) => ({ value: m.id, label: m.label }))} />
        {mode === "modal" && (
          <Button size="sm" intent="primary" onClick={() => setOpen(true)}>
            Open gallery
          </Button>
        )}
      </Card>
      <Card className="panel">
        {mode === "inline" && (
          <div style={{ height: "40rem" }}>
            <TuiFileGallery mode="inline" items={files} index={index} onIndexChange={setIndex} />
          </div>
        )}
        {mode === "grid" && <TuiFileGallery mode="grid" items={files} />}
        {mode === "modal" && <TuiFileGallery items={files} open={open} index={index} onIndexChange={setIndex} onClose={() => setOpen(false)} />}
      </Card>
      <CodeBlock>{`import { TuiFileGallery } from "@tantuui/file-gallary/react";

<div style={{ height: 480 }}>
  <TuiFileGallery mode="inline" items={files} />
</div>`}</CodeBlock>
    </>
  );
}
