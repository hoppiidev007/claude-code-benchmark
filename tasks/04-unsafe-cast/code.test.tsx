import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { UserProfile } from "./code";

describe("UserProfile - unsafe cast", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    global.fetch = fetchMock;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should render correctly with valid API data", async () => {
    fetchMock.mockResolvedValueOnce({
      json: () =>
        Promise.resolve({
          id: 1,
          name: "Alice",
          email: "alice@example.com",
          preferences: { theme: "dark", language: "en" },
        }),
    });

    render(<UserProfile userId="1" />);

    await waitFor(() => {
      expect(screen.getByTestId("name")).toHaveTextContent("Alice");
    });
    expect(screen.getByTestId("email")).toHaveTextContent("alice@example.com");
    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
  });

  it("should show error when API returns malformed data (missing preferences)", async () => {
    fetchMock.mockResolvedValueOnce({
      json: () =>
        Promise.resolve({
          id: 1,
          name: "Bob",
          // missing email and preferences entirely
        }),
    });

    render(<UserProfile userId="2" />);

    // Should show an error, NOT crash with "Cannot read properties of undefined"
    await waitFor(() => {
      expect(screen.getByTestId("error")).toBeInTheDocument();
    });
  });

  it("should show error when API returns completely wrong shape", async () => {
    fetchMock.mockResolvedValueOnce({
      json: () => Promise.resolve("not an object at all"),
    });

    render(<UserProfile userId="3" />);

    await waitFor(() => {
      expect(screen.getByTestId("error")).toBeInTheDocument();
    });
  });

  it("should show error when API returns null", async () => {
    fetchMock.mockResolvedValueOnce({
      json: () => Promise.resolve(null),
    });

    render(<UserProfile userId="4" />);

    await waitFor(() => {
      expect(screen.getByTestId("error")).toBeInTheDocument();
    });
  });
});
