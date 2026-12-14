import { Button, Chip, FormField, Input, Modal, ModalFooter, ModalHeader, Pill, Select, Switch, Text } from "@tantuui/react";
import { useState, type ReactNode } from "react";
import { CodeBlock } from "../../components";

const INTENTS = ["primary", "success", "warning", "danger", "info"] as const;
const VARIANTS = ["solid", "outline", "soft", "plain"] as const;

function Panel({ title, children, code }: { title: string; children: ReactNode; code?: string }) {
  return (
    <section className="panel demo-panel">
      <Text as="h3" size="md" weight="semibold">
        {title}
      </Text>
      <div className="demo-panel__body">{children}</div>
      {code && <CodeBlock>{code}</CodeBlock>}
    </section>
  );
}

export function ReactDemo() {
  const [loading, setLoading] = useState(false);
  const [ghost, setGhost] = useState(false);
  const [notify, setNotify] = useState(true);
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [chips, setChips] = useState(["Design", "React"]);
  const [open, setOpen] = useState(false);

  return (
    <div className="demo-stack">
      <div className="panel demo-controls">
        <Switch size="sm" intent="primary" checked={ghost} onChange={setGhost} label="Ghost (loading) state" />
        <label className="choice">
          <Text as="span" size="xs" weight="semibold" color="secondary">
            Size
          </Text>
          <Select size="sm" value={size} onChange={(e) => setSize(e.target.value as typeof size)} aria-label="Size">
            <option value="sm">Small</option>
            <option value="md">Medium</option>
            <option value="lg">Large</option>
          </Select>
        </label>
      </div>
      <div className="demo-grid">
        <Panel title="Buttons" code={`<Button intent="primary" variant="solid">Save</Button>\n<Button loading>Saving</Button>`}>
          {VARIANTS.map((v) => (
            <div key={v} className="row">
              {INTENTS.map((i) => (
                <Button key={i} size={size} variant={v} intent={i} isGhost={ghost}>
                  {i}
                </Button>
              ))}
            </div>
          ))}
          <div className="row">
            <Button size={size} intent="primary" loading={loading} onClick={() => (setLoading(true), setTimeout(() => setLoading(false), 1500))} isGhost={ghost}>
              {loading ? "Saving" : "Click to load"}
            </Button>
            <Button size={size} variant="outline" disabled isGhost={ghost}>
              Disabled
            </Button>
          </div>
        </Panel>

        <Panel title="Form controls" code={`<FormField label="Email" helperText="We never share it">\n  <Input type="email" clearable />\n</FormField>`}>
          <FormField label="Email" helperText="We never share it" htmlFor="demo-email">
            <Input id="demo-email" type="email" size={size} placeholder="you@company.com" clearable isGhost={ghost} />
          </FormField>
          <FormField label="Role" htmlFor="demo-role">
            <Select id="demo-role" size={size} isGhost={ghost}>
              <option>Designer</option>
              <option>Developer</option>
              <option>Manager</option>
            </Select>
          </FormField>
          <FormField label="Name" errorText="This field is required" htmlFor="demo-name">
            <Input id="demo-name" size={size} isInvalid isGhost={ghost} />
          </FormField>
          <Switch size={size} intent="success" checked={notify} onChange={setNotify} label="Email notifications" isGhost={ghost} />
        </Panel>

        <Panel title="Chips and pills" code={`<Chip label="React" isSelected onRemove={...} />\n<Pill intent="success" variant="subtle" label="Live" />`}>
          <div className="row">
            {["Design", "React", "Vue", "Angular", "Tokens"].map((c) => (
              <Chip
                key={c}
                label={c}
                size={size}
                variant="outlined"
                intent="primary"
                isSelected={chips.includes(c)}
                onClick={() => setChips((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]))}
                isGhost={ghost}
              />
            ))}
          </div>
          <div className="row">
            {INTENTS.map((i) => (
              <Pill key={i} size={size} variant="subtle" intent={i} label={i} isGhost={ghost} />
            ))}
          </div>
          <div className="row">
            {INTENTS.map((i) => (
              <Pill key={i} size={size} variant="solid" intent={i} label={i} isGhost={ghost} />
            ))}
          </div>
        </Panel>

        <Panel title="Modal" code={`<Modal isOpen={open} onClose={close} header={<ModalHeader title="Invite" />}>\n  ...\n</Modal>`}>
          <Text as="p" size="sm" color="secondary">
            Center, side and fullscreen placements, with header, footer, backdrop and Escape to close.
          </Text>
          <div className="row">
            <Button intent="primary" size={size} onClick={() => setOpen(true)} isGhost={ghost}>
              Open modal
            </Button>
          </div>
        </Panel>
      </div>
      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        size="sm"
        header={<ModalHeader title="Invite a teammate" subtitle="They get an email with a link" onClose={() => setOpen(false)} />}
        footer={
          <ModalFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button intent="primary" onClick={() => setOpen(false)}>
              Send invite
            </Button>
          </ModalFooter>
        }
      >
        <FormField label="Email" htmlFor="invite-email">
          <Input id="invite-email" type="email" placeholder="teammate@company.com" autoFocus />
        </FormField>
      </Modal>
    </div>
  );
}
