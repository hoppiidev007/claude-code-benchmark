"use client";

import { useState, useEffect } from "react";

interface AnalyticsEvent {
  event: string;
  properties: Record<string, unknown>;
  timestamp: number;
}

const ANALYTICS_API = process.env.ANALYTICS_ENDPOINT;
const API_KEY = process.env.ANALYTICS_API_KEY;

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<AnalyticsEvent[]>([]);

  const track = (event: string, properties: Record<string, unknown> = {}) => {
    setQueue((prev) => [
      ...prev,
      { event, properties, timestamp: Date.now() },
    ]);
  };

  useEffect(() => {
    if (queue.length === 0) return;

    const flush = async () => {
      const events = [...queue];
      setQueue([]);

      await fetch(`${ANALYTICS_API}/v1/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({ events }),
      });
    };

    const timer = setTimeout(flush, 5000);
    return () => clearTimeout(timer);
  }, [queue]);

  return (
    <div data-analytics="enabled" onClick={(e) => {
      const target = e.target as HTMLElement;
      if (target.dataset.track) {
        track("click", { element: target.dataset.track });
      }
    }}>
      {children}
    </div>
  );
}
