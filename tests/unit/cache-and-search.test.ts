import { describe, expect, it, vi } from "vitest";
import { TtlCache } from "../../src/utils/cache.js";
import { searchPostsQuerySchema } from "../../src/modules/post/post.schema.js";

describe("TtlCache", () => {
  it("stores and retrieves values before expiration", () => {
    const cache = new TtlCache(1000);
    cache.set("posts:list:10:first", { items: [1, 2] });
    expect(cache.get("posts:list:10:first")).toEqual({ items: [1, 2] });
  });

  it("expires entries after TTL", () => {
    vi.useFakeTimers();
    const cache = new TtlCache(500);
    cache.set("posts:list:10:first", "data");
    vi.advanceTimersByTime(501);
    expect(cache.get("posts:list:10:first")).toBeUndefined();
    vi.useRealTimers();
  });

  it("invalidates entries by prefix", () => {
    const cache = new TtlCache(5000);
    cache.set("posts:list:1", "a");
    cache.set("posts:search:ts", "b");
    cache.set("tags:all", "c");

    const removed = cache.delByPrefix("posts:");
    expect(removed).toBe(2);
    expect(cache.get("posts:list:1")).toBeUndefined();
    expect(cache.get("posts:search:ts")).toBeUndefined();
    expect(cache.get("tags:all")).toBe("c");
  });
});

describe("searchPostsQuerySchema", () => {
  it("parses valid search query with defaults", () => {
    const parsed = searchPostsQuerySchema.parse({ q: "  typescript  " });
    expect(parsed).toEqual({ q: "typescript", limit: 10, offset: 0 });
  });

  it("rejects empty search query", () => {
    expect(() => searchPostsQuerySchema.parse({ q: "   " })).toThrow();
  });
});
