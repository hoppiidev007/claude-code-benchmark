import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach } from "vitest";
import {
  ThemeProvider,
  ThemeDisplay,
  resetRenderCount,
  getRenderCount,
} from "./code";

describe("ThemeProvider - rerender explosion", () => {
  beforeEach(() => {
    resetRenderCount();
  });

  it("should not re-render ThemeDisplay when unrelated state in the provider changes", async () => {
    const user = userEvent.setup();

    function App() {
      return (
        <ThemeProvider>
          <ThemeDisplay />
        </ThemeProvider>
      );
    }

    render(<App />);

    // Initial render = 1
    const initialRenders = getRenderCount();
    expect(initialRenders).toBe(1);

    // Click the unrelated counter button 3 times
    // This causes ThemeProvider to re-render, and with inline value={{...}}
    // ThemeDisplay will also re-render unnecessarily
    const counterBtn = screen.getByTestId("counter-btn");
    await user.click(counterBtn);
    await user.click(counterBtn);
    await user.click(counterBtn);

    // ThemeDisplay should NOT have re-rendered from the counter clicks
    // (it should still be 1, since theme hasn't changed)
    const afterRenders = getRenderCount();
    expect(afterRenders).toBe(1);
  });
});
