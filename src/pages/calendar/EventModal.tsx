// A TantuUI modal for the calendar's eventDialog (Pro): create and edit events with your own form.
import { Button, FormField, Input, Modal, ModalFooter, ModalHeader, Select } from "@tantuui/react";
import { useEffect, useState } from "react";
import { toDateTimeKey } from "@tantuui/calendar-pro";
import type { TuiEventDialogInfo } from "@tantuui/calendar-pro/dom";
import { EVENT_TYPES, type Meta } from "./data";

export function EventModal({ info, onClose }: { info: TuiEventDialogInfo<Meta> | null; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("meeting");
  useEffect(() => {
    setTitle(info?.event?.title ?? "");
    setType(info?.event?.type ?? "meeting");
  }, [info]);
  const save = () => {
    if (!info) return;
    if (info.mode === "create" && info.slot) info.save({ title: title.trim() || "New event", type, start: toDateTimeKey(info.slot.start), end: toDateTimeKey(info.slot.end), allDay: info.slot.allDay, resourceId: info.slot.resourceId });
    else info.save({ title: title.trim() || "Untitled", type });
    onClose();
  };
  return (
    <Modal
      isOpen={!!info}
      onClose={onClose}
      size="sm"
      header={<ModalHeader title={info?.mode === "create" ? "New event" : "Edit event"} subtitle="Your own dialog (eventDialog)" onClose={onClose} />}
      footer={
        <ModalFooter>
          {info?.mode === "edit" && info.editable && (
            <Button variant="outline" intent="danger" onClick={() => (info.remove(info.occurrence?.recurring ? "occurrence" : "series"), onClose())}>
              Delete
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button intent="primary" onClick={save} disabled={info?.mode === "edit" && !info.editable}>
            Save
          </Button>
        </ModalFooter>
      }
    >
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <FormField label="Title" htmlFor="cal-title">
          <Input id="cal-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What is it?" autoFocus />
        </FormField>
        <FormField label="Type" htmlFor="cal-type">
          <Select id="cal-type" value={type} onChange={(e) => setType(e.target.value)}>
            {Object.entries(EVENT_TYPES).map(([k, t]) => (
              <option key={k} value={k}>
                {t.label}
              </option>
            ))}
          </Select>
        </FormField>
      </form>
    </Modal>
  );
}
