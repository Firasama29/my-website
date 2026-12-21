import { describe, test, expect } from "vitest";
import {
  POSTS_PER_PAGE,
  getTotalPages,
  getExtraPageNumbers,
  parseExtraPage,
  getBlogListing,
  getFilterPageParams,
} from "@/lib/blogListing";
import { getAllPosts } from "@/lib/posts";

describe("getTotalPages / getExtraPageNumbers", () => {
  test("is 1 page for zero posts and for exactly one page of posts", () => {
    expect(getTotalPages(0)).toBe(1);
    expect(getTotalPages(POSTS_PER_PAGE)).toBe(1);
  });

  test("rounds up partial pages", () => {
    expect(getTotalPages(POSTS_PER_PAGE + 1)).toBe(2);
  });

  test("extra page numbers start at 2 and are empty for a single page", () => {
    expect(getExtraPageNumbers(POSTS_PER_PAGE)).toEqual([]);
    expect(getExtraPageNumbers(POSTS_PER_PAGE * 2 + 1)).toEqual([2, 3]);
  });
});

describe("parseExtraPage", () => {
  test("accepts integers >= 2", () => {
    expect(parseExtraPage("2")).toBe(2);
    expect(parseExtraPage("10")).toBe(10);
  });

  test("rejects 1, 0, non-numeric and decimal values", () => {
    for (const bad of ["1", "0", "abc", "2.5", "-3", ""]) {
      expect(parseExtraPage(bad)).toBeUndefined();
    }
  });
});

describe("getBlogListing", () => {
  test("returns the first page of all posts, capped at POSTS_PER_PAGE", () => {
    const listing = getBlogListing(undefined, 1)!;
    expect(listing.posts.length).toBe(Math.min(POSTS_PER_PAGE, getAllPosts().length));
    expect(listing.totalPages).toBe(getTotalPages(getAllPosts().length));
  });

  test("filters by tag slug", () => {
    const listing = getBlogListing("java", 1)!;
    expect(listing.posts.length).toBeGreaterThan(0);
    expect(listing.posts.every((p) => p.tags.includes("Java"))).toBe(true);
  });

  test("returns undefined for an unknown tag", () => {
    expect(getBlogListing("not-a-real-tag", 1)).toBeUndefined();
  });

  test("returns undefined for an out-of-range page", () => {
    expect(getBlogListing(undefined, 999)).toBeUndefined();
    expect(getBlogListing(undefined, 0)).toBeUndefined();
  });
});

describe("getFilterPageParams", () => {
  test("only emits pages >= 2 for tags with more than one page of posts", () => {
    const params = getFilterPageParams();
    expect(params.every((p) => Number(p.page) >= 2)).toBe(true);
    for (const { tag, page } of params) {
      expect(getBlogListing(tag, Number(page))).toBeDefined();
    }
  });
});
