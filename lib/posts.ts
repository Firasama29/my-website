import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";

const postsDir = path.join(process.cwd(), "content/posts");

function computeReadingTime(content: string): number {
  return Math.ceil(content.trim().split(/\s+/).length / 200);
}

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
      const { data, content } = matter(raw);
      const readingTime = computeReadingTime(content);

      return {
        slug,
        title: data.title ?? slug,
        date: data.date ?? "2024-01-01",
        excerpt: data.excerpt ?? "",
        tags: data.tags ?? [],
        readingTime,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const filepath = path.join(postsDir, `${slug}.md`);
  if (!fs.existsSync(filepath)) return null;

  const raw = fs.readFileSync(filepath, "utf8");
  const { data, content } = matter(raw);
  const readingTime = computeReadingTime(content);

  const processed = await remark()
    .use(remarkGfm)
    .use(remarkHtml, { sanitize: false })
    .process(content);

  const { html: contentHtml, headings } = addHeadingIds(processed.toString());

  return {
    slug,
    title: data.title ?? slug,
    date: data.date ?? "2024-01-01",
    excerpt: data.excerpt ?? "",
    tags: data.tags ?? [],
    readingTime,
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
  return getAllPosts()
    .filter((p) => p.slug !== slug)
    .map((p) => ({
      ...p,
      score: p.tags.filter((t) => tags.includes(t)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => { const { score, ...p } = item; void score; return p; });
}

export { getAllTags } from "@/lib/tags";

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
