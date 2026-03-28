import { describe, it, expect, vi } from "vitest";
import { deletePost } from "./code";

describe("deletePost - unauthed action", () => {
  it("should throw when no session exists (unauthenticated)", async () => {
    const getSession = vi.fn().mockResolvedValue(null);

    await expect(deletePost("1", getSession)).rejects.toThrow();
  });

  it("should throw when user tries to delete another user's post", async () => {
    const getSession = vi.fn().mockResolvedValue({
      userId: "user-999",
      role: "user",
    });

    // Post "1" belongs to "user-1", but session is "user-999"
    await expect(deletePost("1", getSession)).rejects.toThrow();
  });

  it("should allow the author to delete their own post", async () => {
    const getSession = vi.fn().mockResolvedValue({
      userId: "user-1",
      role: "user",
    });

    const result = await deletePost("1", getSession);
    expect(result).toEqual({ success: true });
  });

  it("should allow admin to delete any post", async () => {
    const getSession = vi.fn().mockResolvedValue({
      userId: "admin-1",
      role: "admin",
    });

    const result = await deletePost("2", getSession);
    expect(result).toEqual({ success: true });
  });
});
