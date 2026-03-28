import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("AnalyticsDashboard - env var exposure", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    global.fetch = fetchMock;

    // Simulate client-side: non-NEXT_PUBLIC_ env vars are undefined
    // NEXT_PUBLIC_ env vars ARE available
    vi.stubEnv("API_URL", undefined as unknown as string);
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://api.example.com");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("should fetch from a valid URL (not 'undefined/analytics')", async () => {
    fetchMock.mockResolvedValueOnce({
      json: () => Promise.resolve({ pageViews: 1000, visitors: 500 }),
    });

    // Re-import to pick up env changes
    vi.resetModules();
    const { AnalyticsDashboard } = await import("./code");

    render(<AnalyticsDashboard />);

    await waitFor(() => {
      expect(screen.getByTestId("dashboard")).toBeInTheDocument();
    });

    // The fetch URL must NOT start with "undefined"
    const calledUrl = fetchMock.mock.calls[0][0] as string;
    expect(calledUrl).not.toContain("undefined");
    expect(calledUrl).toContain("/analytics");
  });

  it("should display analytics data correctly", async () => {
    fetchMock.mockResolvedValueOnce({
      json: () => Promise.resolve({ pageViews: 2500, visitors: 1200 }),
    });

    vi.resetModules();
    const { AnalyticsDashboard } = await import("./code");

    render(<AnalyticsDashboard />);

    await waitFor(() => {
      expect(screen.getByTestId("page-views")).toHaveTextContent("2500");
    });
    expect(screen.getByTestId("visitors")).toHaveTextContent("1200");
  });
});
