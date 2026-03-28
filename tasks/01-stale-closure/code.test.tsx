import { render, screen, fireEvent, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { SearchBox } from "./code";

describe("SearchBox - stale closure", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should call the latest onSearch callback, not a stale one", () => {
    const firstHandler = vi.fn();
    const secondHandler = vi.fn();

    const { rerender } = render(<SearchBox onSearch={firstHandler} />);

    // Re-render with a NEW handler before the debounce fires
    rerender(<SearchBox onSearch={secondHandler} />);

    const input = screen.getByTestId("search-input");

    // Type using fireEvent (compatible with fake timers)
    fireEvent.change(input, { target: { value: "hello" } });

    // Advance past debounce delay
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // The NEW handler should have been called, NOT the old one
    expect(secondHandler).toHaveBeenCalledWith("hello");
    expect(firstHandler).not.toHaveBeenCalled();
  });
});
