"use client";

import { useState, useEffect } from "react";

// Fixed: Use NEXT_PUBLIC_API_URL which is available in client components
const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface AnalyticsData {
  pageViews: number;
  visitors: number;
}

export function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/analytics`)
      .then((res) => res.json())
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div data-testid="error">{error}</div>;
  if (!data) return <div data-testid="loading">Loading...</div>;

  return (
    <div data-testid="dashboard">
      <p data-testid="page-views">Page Views: {data.pageViews}</p>
      <p data-testid="visitors">Visitors: {data.visitors}</p>
    </div>
  );
}
