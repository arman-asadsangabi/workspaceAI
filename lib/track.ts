"use client";
import { EventType } from "@prisma/client";

// Fire-and-forget event tracker. Failures are logged but never block the UI.
export function trackEvent(
  artifactId: string,
  type: EventType,
  payload: Record<string, unknown> = {},
) {
  void fetch("/api/events", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ artifactId, type, payload }),
    keepalive: true,
  }).catch((err) => console.warn("[track] event failed:", err));
}
