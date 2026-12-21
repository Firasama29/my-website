import { getAllPosts } from "@/lib/posts";
import type { PostMeta } from "@/lib/posts";
import { getAllTags, findTagBySlug, slugifyTag } from "@/lib/tags";

export const POSTS_PER_PAGE = 9;

export function getTotalPages(postCount: number): number {
  return Math.max(1, Math.ceil(postCount / POSTS_PER_PAGE));
}

/** Page numbers 2..totalPages — page 1 always lives at the unnumbered URL. */
export function getExtraPageNumbers(postCount: number): number[] {
  return Array.from({ length: getTotalPages(postCount) - 1 }, (_, i) => i + 2);
}

/** Parses a `[page]` route param; returns undefined unless it is an integer >= 2. */
export function parseExtraPage(param: string): number | undefined {
  if (!/^\d+$/.test(param)) return undefined;
  const page = Number(param);
  return page >= 2 ? page : undefined;
}

export interface BlogListingData {
  posts: PostMeta[];
  totalPages: number;
  tags: string[];
  tagCounts: Record<string, number>;
}

/** Returns undefined when the tag slug is unknown or the page is out of range. */
export function getBlogListing(tagSlug: string | undefined, page: number): BlogListingData | undefined {
  const allPosts = getAllPosts();
  const tag = tagSlug ? findTagBySlug(tagSlug) : undefined;
  if (tagSlug && !tag) return undefined;

  const filtered = tag ? allPosts.filter((p) => p.tags.includes(tag)) : allPosts;
  const totalPages = getTotalPages(filtered.length);
  if (page < 1 || page > totalPages) return undefined;

  const tags = getAllTags();
  const tagCounts = Object.fromEntries(
    tags.map((t) => [t, allPosts.filter((p) => p.tags.includes(t)).length])
  );
  const start = (page - 1) * POSTS_PER_PAGE;

  return { posts: filtered.slice(start, start + POSTS_PER_PAGE), totalPages, tags, tagCounts };
}

/** Static params for every filtered listing page >= 2: [{ tag, page }, ...]. */
export function getFilterPageParams(): { tag: string; page: string }[] {
  const allPosts = getAllPosts();
  return getAllTags().flatMap((tag) =>
    getExtraPageNumbers(allPosts.filter((p) => p.tags.includes(tag)).length).map((page) => ({
      tag: slugifyTag(tag),
      page: String(page),
    }))
  );
}
