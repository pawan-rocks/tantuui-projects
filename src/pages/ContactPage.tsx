import { Button, FormField, Input, Select, Text, Textarea } from "@tantuui/react";
import { useState, type FormEvent } from "react";
import { Card, PageTitle } from "../components";

/**
 * Where messages go. This static app has no server: set VITE_CONTACT_ENDPOINT to a form
 * service (Formspree, Getform, your API, an AWS Lambda URL) to receive them. Without it, the
 * form opens the visitor's mail app (VITE_CONTACT_EMAIL).
 */
const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined;
const EMAIL = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) ?? "pawanjee.srkg@gmail.com";

interface Values {
  name: string;
  email: string;
  topic: string;
  message: string;
}
const EMPTY: Values = { name: "", email: "", topic: "calendar-pro", message: "" };
const TOPICS = [
  ["calendar-pro", "Calendar Pro license"],
  ["react", "TantuUI React"],
  ["tokens", "TantuUI Tokens"],
  ["support", "Support"],
  ["other", "Something else"],
] as const;

function validate(v: Values) {
  const errors: Partial<Record<keyof Values, string>> = {};
  if (!v.name.trim()) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = "Please enter a valid email address.";
  if (v.message.trim().length < 10) errors.message = "Please write at least 10 characters.";
  return errors;
}

export function ContactPage() {
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const errors = validate(values);
  const show = (k: keyof Values) => (touched ? errors[k] : undefined);
  const set = (k: keyof Values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(errors).length) return;
    const topic = TOPICS.find(([k]) => k === values.topic)?.[1] ?? values.topic;
    if (!ENDPOINT) {
      const body = `${values.message}\n\n${values.name} <${values.email}>`;
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`[TantuUI] ${topic}`)}&body=${encodeURIComponent(body)}`;
      setState("sent");
      return;
    }
    setState("sending");
    try {
      const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...values, topic }) });
      setState(res.ok ? "sent" : "error");
      if (res.ok) {
        setValues(EMPTY);
        setTouched(false);
      }
    } catch {
      setState("error");
    }
  }

  return (
    <div className="contact">
      <PageTitle title="Contact us" text="Questions, Pro licenses for the calendar, support or feedback. We usually answer within two working days." />
      <div className="contact__grid">
        <Card as="form" className="panel form" onSubmit={submit} noValidate>
          <div className="form__row">
            <FormField label="Name" required htmlFor="c-name" errorText={show("name")}>
              <Input id="c-name" value={values.name} onChange={set("name")} isInvalid={!!show("name")} autoComplete="name" />
            </FormField>
            <FormField label="Email" required htmlFor="c-email" errorText={show("email")}>
              <Input id="c-email" type="email" value={values.email} onChange={set("email")} isInvalid={!!show("email")} autoComplete="email" />
            </FormField>
          </div>
          <FormField label="Topic" htmlFor="c-topic">
            <Select id="c-topic" value={values.topic} onChange={set("topic")}>
              {TOPICS.map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Message" required htmlFor="c-message" errorText={show("message")} helperText={show("message") ? undefined : "For a Pro license, tell us your domains and the number of developers."}>
            <Textarea id="c-message" rows={6} value={values.message} onChange={set("message")} isInvalid={!!show("message")} maxLength={2000} characterCount />
          </FormField>
          <div className="form__actions">
            {state === "sent" && (
              <Text as="p" size="sm" color="success" role="status">
                {ENDPOINT ? "Thanks, your message was sent." : "Your mail app should open with the message. Send it from there."}
              </Text>
            )}
            {state === "error" && (
              <Text as="p" size="sm" color="danger" role="alert">
                Sending failed. Please try again or email {EMAIL}.
              </Text>
            )}
            <Button type="submit" intent="primary" loading={state === "sending"}>
              Send message
            </Button>
          </div>
        </Card>
        <Card as="aside" className="panel contact__side" aria-label="Other ways to reach us">
          <Text as="h2" size="lg" weight="semibold">
            Other ways
          </Text>
          <dl>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </dd>
            <dt>Source</dt>
            <dd>
              <a href="https://github.com/pawan-rocks/tantuUI" target="_blank" rel="noreferrer">
                github.com/pawan-rocks/tantuUI
              </a>
            </dd>
            <dt>Components</dt>
            <dd>
              <a href="https://tantuui.com/storybook/" target="_blank" rel="noreferrer">
                Storybook
              </a>
            </dd>
          </dl>
        </Card>
      </div>
    </div>
  );
}
