import { Button, Text } from "@tantuui/react";
import { useNavigate } from "react-router-dom";

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <section className="hero">
      <Text as="h1" size="4xl" weight="bold">
        Page not found
      </Text>
      <Text as="p" size="md" color="secondary">
        This page does not exist or has moved.
      </Text>
      <div className="hero__cta">
        <Button intent="primary" onClick={() => navigate("/")}>
          Go to the dashboard
        </Button>
      </div>
    </section>
  );
}
