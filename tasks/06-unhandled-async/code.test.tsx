import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ContactForm } from "./code";

describe("ContactForm - unhandled async", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    global.fetch = fetchMock;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should show success on successful submit", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce({ ok: true });

    render(<ContactForm />);

    await user.type(screen.getByTestId("name-input"), "Alice");
    await user.type(screen.getByTestId("email-input"), "alice@test.com");
    await user.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(screen.getByTestId("success")).toHaveTextContent("Thank you!");
    });
  });

  it("should display an error message when fetch rejects (network error)", async () => {
    const user = userEvent.setup();
    fetchMock.mockRejectedValueOnce(new Error("Network error"));

    render(<ContactForm />);

    await user.type(screen.getByTestId("name-input"), "Bob");
    await user.type(screen.getByTestId("email-input"), "bob@test.com");
    await user.click(screen.getByTestId("submit-btn"));

    // Should display error to user, NOT throw unhandled rejection
    await waitFor(() => {
      expect(screen.getByTestId("error")).toBeInTheDocument();
    });

    // Should contain some error text
    expect(screen.getByTestId("error").textContent).toBeTruthy();

    // Submit button should be re-enabled
    expect(screen.getByTestId("submit-btn")).not.toBeDisabled();
  });

  it("should display an error message when server returns non-ok response", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 });

    render(<ContactForm />);

    await user.type(screen.getByTestId("name-input"), "Charlie");
    await user.type(screen.getByTestId("email-input"), "charlie@test.com");
    await user.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(screen.getByTestId("error")).toBeInTheDocument();
    });

    expect(screen.getByTestId("submit-btn")).not.toBeDisabled();
  });
});
