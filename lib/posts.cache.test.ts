import { describe, test, expect, vi, afterEach } from "vitest";
import fs from "fs";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

// The cache lives at module level, so each test loads a fresh copy of the module.
async function loadPosts(nodeEnv: string) {
  vi.stubEnv("NODE_ENV", nodeEnv);
  vi.resetModules();
  return import("@/lib/posts");
}

describe("getAllPosts caching", () => {
  test("reads the posts directory once in production", async () => {
    const { getAllPosts } = await loadPosts("production");
    const readdir = vi.spyOn(fs, "readdirSync");
    expect(getAllPosts()).toEqual(getAllPosts());
    expect(readdir).toHaveBeenCalledTimes(1);
  });

  test("returns a new array each time, so callers cannot reorder the cache", async () => {
    const { getAllPosts } = await loadPosts("production");
    const first = getAllPosts();
    const newest = first[0].slug;
    first.reverse();
    expect(getAllPosts()[0].slug).toBe(newest);
  });

  test("re-reads outside production, so edits show up in next dev", async () => {
    const { getAllPosts } = await loadPosts("development");
    const readdir = vi.spyOn(fs, "readdirSync");
    getAllPosts();
    getAllPosts();
    expect(readdir).toHaveBeenCalledTimes(2);
  });
});
