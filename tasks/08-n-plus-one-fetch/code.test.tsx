import { describe, it, expect, vi } from "vitest";
import { fetchPostsWithAuthors } from "./code";

describe("fetchPostsWithAuthors - N+1 fetch", () => {
  it("should return posts with author names", async () => {
    const posts = [
      { id: "1", title: "Post A", authorId: "a1" },
      { id: "2", title: "Post B", authorId: "a2" },
      { id: "3", title: "Post C", authorId: "a1" }, // same author as Post A
    ];

    const authors: Record<string, { id: string; name: string }> = {
      a1: { id: "a1", name: "Alice" },
      a2: { id: "a2", name: "Bob" },
    };

    const fetchFn = vi.fn((url: string) => {
      if (url === "/api/posts") {
        return Promise.resolve({
          json: () => Promise.resolve(posts),
        } as Response);
      }
      if (url.startsWith("/api/authors/")) {
        const id = url.split("/").pop()!;
        return Promise.resolve({
          json: () => Promise.resolve(authors[id]),
        } as Response);
      }
      // Batch endpoint
      if (url.startsWith("/api/authors?ids=")) {
        const ids = new URL(`http://x${url}`).searchParams.get("ids")!.split(",");
        const result = ids.map((id) => authors[id]);
        return Promise.resolve({
          json: () => Promise.resolve(result),
        } as Response);
      }
      return Promise.reject(new Error(`Unknown URL: ${url}`));
    });

    const result = await fetchPostsWithAuthors(fetchFn as unknown as typeof fetch);

    expect(result).toEqual([
      { id: "1", title: "Post A", authorName: "Alice" },
      { id: "2", title: "Post B", authorName: "Bob" },
      { id: "3", title: "Post C", authorName: "Alice" },
    ]);
  });

  it("should NOT make N+1 individual author fetches", async () => {
    const posts = [
      { id: "1", title: "Post A", authorId: "a1" },
      { id: "2", title: "Post B", authorId: "a2" },
      { id: "3", title: "Post C", authorId: "a1" },
      { id: "4", title: "Post D", authorId: "a3" },
      { id: "5", title: "Post E", authorId: "a2" },
    ];

    const authors: Record<string, { id: string; name: string }> = {
      a1: { id: "a1", name: "Alice" },
      a2: { id: "a2", name: "Bob" },
      a3: { id: "a3", name: "Charlie" },
    };

    const fetchFn = vi.fn((url: string) => {
      if (url === "/api/posts") {
        return Promise.resolve({
          json: () => Promise.resolve(posts),
        } as Response);
      }
      if (url.startsWith("/api/authors/")) {
        const id = url.split("/").pop()!;
        return Promise.resolve({
          json: () => Promise.resolve(authors[id]),
        } as Response);
      }
      if (url.startsWith("/api/authors?ids=")) {
        const ids = new URL(`http://x${url}`).searchParams.get("ids")!.split(",");
        const result = ids.map((id) => authors[id]);
        return Promise.resolve({
          json: () => Promise.resolve(result),
        } as Response);
      }
      return Promise.reject(new Error(`Unknown URL: ${url}`));
    });

    await fetchPostsWithAuthors(fetchFn as unknown as typeof fetch);

    // 1 call for posts + at most 1 call for authors (batched) = max 2
    // N+1 would be 1 + 5 = 6 calls
    expect(fetchFn.mock.calls.length).toBeLessThanOrEqual(2);
  });
});
