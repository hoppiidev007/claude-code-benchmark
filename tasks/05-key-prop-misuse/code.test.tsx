import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { TodoList } from "./code";

describe("TodoList - key prop misuse", () => {
  it("should preserve editing state of correct items after removing first item", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    // Set "Banana" (id=b) to editing mode
    await user.click(screen.getByTestId("edit-b"));
    expect(screen.getByTestId("editing-b")).toHaveTextContent("yes");

    // Apple (id=a) should NOT be in editing mode
    expect(screen.getByTestId("editing-a")).toHaveTextContent("no");

    // Remove Apple (first item)
    await user.click(screen.getByTestId("remove-a"));

    // After removal, Banana should still show editing=yes
    // With index keys, React reuses the first DOM node (which had editing=false for Apple)
    // for Banana, losing the editing state
    expect(screen.getByTestId("editing-b")).toHaveTextContent("yes");

    // Cherry should still show editing=no
    expect(screen.getByTestId("editing-c")).toHaveTextContent("no");
  });

  it("should show correct items after removing middle item", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    // Set Cherry (id=c) to editing
    await user.click(screen.getByTestId("edit-c"));
    expect(screen.getByTestId("editing-c")).toHaveTextContent("yes");

    // Remove Banana (middle item)
    await user.click(screen.getByTestId("remove-b"));

    // Cherry should still be editing
    expect(screen.getByTestId("editing-c")).toHaveTextContent("yes");

    // Apple should not be editing
    expect(screen.getByTestId("editing-a")).toHaveTextContent("no");
  });
});
