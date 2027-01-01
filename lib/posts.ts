import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";

const postsDir = path.join(process.cwd(), "content/posts");

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  readingTime: number;
}

export interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface Post extends PostMeta {
  contentHtml: string;
  headings: Heading[];
}

// Posts cannot change during a production build, so parse them once. Not cached
// elsewhere, so that edits keep showing up in `next dev`.
let cachedPosts: PostMeta[] | null = null;

/** Parses one post, throwing an error that names the file if its frontmatter is invalid. */
export function parsePost(slug: string, raw: string): { meta: PostMeta; content: string } {
  const fail = (problem: string): never => {
    throw new Error(`Invalid frontmatter in content/posts/${slug}.md: ${problem}`);
  };

  const parseFrontmatter = () => {
    try {
      return matter(raw);
    } catch (error) {
      return fail(error instanceof Error ? error.message : String(error));
    }
  };
  const { data, content } = parseFrontmatter();

  const requireText = (field: "title" | "excerpt"): string => {
    const value: unknown = data[field];
    return typeof value === "string" && value.trim() ? value : fail(`"${field}" must be non-empty text`);
  };

  // YAML turns an unquoted date into a Date object.
  const date: unknown = isValidDate(data.date) ? data.date.toISOString().slice(0, 10) : data.date;
  if (typeof date !== "string" || !isCalendarDate(date)) {
    return fail('"date" must be a real date written as "YYYY-MM-DD"');
  }

  const tags: unknown = data.tags ?? [];
  if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === "string")) {
    return fail('"tags" must be a list of text values, e.g. ["Java", "OOP"]');
  }

  return {
    meta: {
      slug,
      title: requireText("title"),
      date,
      excerpt: requireText("excerpt"),
      tags,
      readingTime: Math.ceil(content.trim().split(/\s+/).length / 200),
    },
    content,
  };
}

function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

/** True only for YYYY-MM-DD strings naming a day that exists (so not 2026-02-30). */
function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return isValidDate(parsed) && parsed.toISOString().startsWith(value);
}

export function getAllPosts(): PostMeta[] {
  if (process.env.NODE_ENV !== "production") return readAllPosts();
  cachedPosts ??= readAllPosts();
  return [...cachedPosts];
}

function readAllPosts(): PostMeta[] {
  const files = fs.readdirSync(postsDir).filter((f) => f.endsWith(".md"));

  return files
    .map((filename) => {
      const slug = filename.replace(/\.md$/, "");
      const raw = fs.readFileSync(path.join(postsDir, filename), "utf8");
      return parsePost(slug, raw).meta;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const filepath = path.join(postsDir, `${slug}.md`);
  if (!fs.existsSync(filepath)) return null;

  const raw = fs.readFileSync(filepath, "utf8");
  const { meta, content } = parsePost(slug, raw);

  const processed = await remark()
    .use(remarkGfm)
    .use(remarkHtml, { sanitize: false })
    .process(content);

  const { html: contentHtml, headings } = addHeadingIds(processed.toString());

  return {
    ...meta,
    contentHtml,
    headings,
  };
}

function addHeadingIds(html: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const slugCounts = new Map<string, number>();

  const html2 = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_match, level, inner) => {
    const text = decodeHtmlEntities(inner.replace(/<[^>]+>/g, "").trim());
    const baseSlug = slugifyHeading(text);

    const count = slugCounts.get(baseSlug) ?? 0;
    slugCounts.set(baseSlug, count + 1);
    const id = count === 0 ? baseSlug : `${baseSlug}-${count}`;

    headings.push({ id, text, level: Number(level) as 2 | 3 });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });

  return { html: html2, headings };
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

function decodeHtmlEntities(text: string): string {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"' };
  return text.replace(
    /&(?:#x([0-9a-f]+)|#(\d+)|(amp|lt|gt|quot));/gi,
    (_match, hex, decimal, name) =>
      name
        ? named[name.toLowerCase()]
        : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(decimal))
  );
}

export function getAllSlugs(): string[] {
  return fs
    .readdirSync(postsDir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
}

export function getRelatedPosts(slug: string, tags: string[]): PostMeta[] {
  const sharedTags = (post: PostMeta) => post.tags.filter((t) => tags.includes(t)).length;

  return getAllPosts()
    .filter((p) => p.slug !== slug && sharedTags(p) > 0)
    .sort((a, b) => sharedTags(b) - sharedTags(a))
    .slice(0, 3);
}

interface AdjacentPosts {
  previous: PostMeta | null;
  next: PostMeta | null;
}

export function getAdjacentPosts(slug: string): AdjacentPosts {
  const posts = getAllPosts();
  const index = posts.findIndex((p) => p.slug === slug);

  if (index === -1) {
    return { previous: null, next: null };
  }

  return {
    previous: index < posts.length - 1 ? posts[index + 1] : null,
    next: index > 0 ? posts[index - 1] : null,
  };
}
