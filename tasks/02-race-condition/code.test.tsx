import { render, screen, act, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { UserCard } from "./code";

describe("UserCard - race condition", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    global.fetch = fetchMock;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should display the data for the LAST userId, not a stale one", async () => {
    // First fetch: slow response for user "1"
    // Second fetch: fast response for user "2"
    let resolveFirst!: (value: Response) => void;
    const firstPromise = new Promise<Response>((resolve) => {
      resolveFirst = resolve;
    });

    const secondResponse = new Response(
      JSON.stringify({ id: "2", name: "User Two" }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

    fetchMock
      .mockReturnValueOnce(firstPromise)    // slow
      .mockReturnValueOnce(Promise.resolve(secondResponse)); // fast

    // Render with userId="1"
    const { rerender } = render(<UserCard userId="1" />);

    // Immediately switch to userId="2"
    rerender(<UserCard userId="2" />);

    // Wait for the fast response to resolve
    await waitFor(() => {
      expect(screen.getByTestId("user-name")).toHaveTextContent("User Two");
    });

    // Now resolve the slow first request (stale data)
    const firstResponse = new Response(
      JSON.stringify({ id: "1", name: "User One" }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
    resolveFirst(firstResponse);

    // Wait a tick and verify it still shows User Two (not overwritten by stale data)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(screen.getByTestId("user-name")).toHaveTextContent("User Two");
  });
});
