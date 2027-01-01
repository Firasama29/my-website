@AGENTS.md

# Portfolio Website — Claude Instructions

## Running the project

Node.js is not on the default PATH. Always prepend this before any `npm` or `node` command:

```bash
export PATH="/home/firas/node_modules/node/bin:$PATH"
```

Then:
```bash
npm run dev     # starts dev server on :3001 (port 3000 is taken by another app)
npm run build   # production build — run this to verify before committing
```

---

## Git & branching

- **Branch naming**: `feature/<short-description>` (e.g. `feature/related-posts`)
- **One feature per branch** — keep changes focused and reviewable
- **Always run `npm run build` before committing** — catches type errors that tests won't
- **PRs target `main`** by default unless intentionally stacking on another feature branch
- **Netlify auto-deploys on every push to `main`** — no manual deploy steps needed after the initial site setup
- **Conventional Commits** — prefix every commit message: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `test:`. Subject line under 72 chars, imperative mood (e.g. `feat: add GitHub activity section`)
- **Semantic versioning** — tag significant milestones as releases: `git tag v1.0.0`. Bump MINOR for new sections, PATCH for fixes, MAJOR for full redesigns
- **Sync main before committing — always** — before making any commits on a feature branch, switch to `main`, run `git pull`, then switch back. Do this BEFORE committing, not after. Committing first then syncing risks landing commits on a stale diverged branch, requiring a force push to fix.
- **Always push via a feature branch and PR** — when asked to push with no active feature branch or open PR, create a new branch first, then commit, push, and open a PR. Never push directly to main.
- **Checkout main after PR — NO EXCEPTIONS** — once a PR is created, ALWAYS switch back to `main` immediately. Never skip this. Do not claim the task is done until `git checkout main` has been confirmed.

---

## Stack — critical version constraints

| Package | Version | Why it matters |
|---|---|---|
| Next.js | 15.x | NOT 16 — a major upgrade that needs its own migration |
| Tailwind CSS | **v3** | NOT v4 — different config and syntax, needs its own migration |
| React | 19.x | |
| Node.js | 24.x, at least 24.15 (at `/home/firas/node_modules/node/bin/node`) | Set in `.nvmrc`, which CI and Netlify also read. jsdom needs 24.15+ |

**Never upgrade Tailwind to v4 or Next.js to 16** as part of other work. Node no longer blocks either, but each is a separate migration.

The `overrides` in `package.json` replace vulnerable `postcss` and `postcss-selector-parser` versions that Next.js 15 and `@tailwindcss/typography` pin. Remove each one once its parent ships a patched version.

If adding new npm packages, use `--legacy-peer-deps` only if needed. Do NOT install `@netlify/plugin-nextjs` locally — it conflicts with `/home/firas/node_modules`; it only runs during Netlify's cloud build.

---

## Next.js 15 conventions (read AGENTS.md first)

Always check the [Next.js 15 docs](https://github.com/vercel/next.js/tree/v15.5.4/docs) before implementing Next.js features — the API may differ from training data.

Key differences in Next.js 15:

- **`params` is a Promise** — always `await` it:
  ```ts
  // CORRECT
  const { slug } = await props.params;

  // WRONG — will break
  const { slug } = props.params;
  ```

- **Route props use global helpers** — no imports needed:
  ```ts
  export default async function Page(props: PageProps<'/blog/[slug]'>) { ... }
  export default function Layout(props: LayoutProps<'/dashboard'>) { ... }
  ```

- **All components are Server Components by default** — they run at build time, have filesystem access, no client JS shipped. Only add `"use client"` at the top of a file if you genuinely need browser APIs, event handlers, or React state (`useState`, `useEffect`). Avoid it unless necessary.

- **New pages need `generateStaticParams`** if they use dynamic route segments, otherwise they won't be pre-rendered:
  ```ts
  export async function generateStaticParams() {
    return getAllSlugs().map((slug) => ({ slug }));
  }
  ```

- **SEO metadata**: export a `generateMetadata` function (async, receives same props as the page) or a static `metadata` object. Always set title + description.

---

## Project structure conventions

```
app/          ← pages only (one page.tsx per route)
components/   ← reusable UI pieces, named in PascalCase
lib/          ← data-fetching and pure utility functions (no JSX)
content/posts/← markdown blog articles with frontmatter
public/       ← static assets (images, icons)
```

- **Components**: one component per file, filename = component name (e.g. `BlogCard.tsx` exports `BlogCard`).
- **Pages**: keep page files thin — delegate rendering to components, data fetching to `lib/`.
- **New data types**: define interfaces in `lib/posts.ts` (or a new `lib/*.ts` file) and export them. Import into pages/components.
- **`@/` alias** = project root. Use it for all internal imports: `@/components/Foo`, `@/lib/posts`.

---

## Tailwind CSS conventions (v3)

The design palette — stay consistent:

Dark mode is class-based (`darkMode: 'class'`), so every light colour needs its `dark:` counterpart:

| Role | Classes |
|---|---|
| Page background | `bg-white dark:bg-slate-900` |
| Headings / primary text | `text-slate-800 dark:text-slate-100` |
| Secondary/muted text | `text-slate-500 dark:text-slate-400` |
| Accent / links | `text-blue-600`, `bg-blue-600` |
| Tag chips | `bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400` |
| Card backgrounds | `bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl shadow-sm` |
| Hover interaction | `hover:shadow-md hover:border-blue-100 transition-all` |
| Section backgrounds | alternate `bg-white dark:bg-slate-900` and `bg-slate-50 dark:bg-slate-800` |
| Max content width | `max-w-5xl mx-auto px-6` (pages), `max-w-3xl` (blog post column) |

- **Do NOT use** `@import "tailwindcss"` or `@plugin` (that's Tailwind v4 syntax). Use `@tailwind base/components/utilities` in `globals.css`.
- **Do NOT add** a `tailwind.config.js` — the config is `tailwind.config.ts`.
- The `prose` class (from `@tailwindcss/typography`) is used on blog post article bodies. Apply it as: `prose prose-slate prose-lg max-w-none`.

---

## Blog system conventions

**Frontmatter schema** — every file in `content/posts/` must have:
```yaml
---
title: "Article Title Here"
date: "YYYY-MM-DD"
tags: ["Tag1", "Tag2"]
excerpt: "One or two sentence summary under ~160 chars."
---
```

**Slug** = the filename without `.md` (e.g. `guide-to-npe.md` → `/blog/guide-to-npe`).

**Adding a new article**: drop a `.md` file into `content/posts/` with the frontmatter above. No other changes needed — `getAllPosts()` and `generateStaticParams()` pick it up automatically.

**`lib/posts.ts` functions**:
- `getAllPosts()` — returns all posts sorted newest first (for the listing page)
- `getPostBySlug(slug)` — returns one post with rendered HTML (for the post page)
- `getAllSlugs()` — returns slug list for `generateStaticParams`
- `getRelatedPosts(slug, tags)` — returns top 3 posts by tag overlap, excludes current post (for the related posts section)

Do not add database or network calls here — this is a static site; all data comes from the filesystem at build time.

---

## Quality Checklists

- `docs/security-checklist.md` — check before adding dependencies, external
  links, or any server-side feature (API routes, forms)
- `docs/accessibility-checklist.md` — check before shipping nav, dark mode,
  or blog rendering changes

---

## What does NOT exist yet (planned future work)

- LinkedIn link in Contact section
- **Dedicated About section** — fuller bio beyond the hero tagline; include photo, background story, what drives you (2-3 paragraphs)
- **Resume / CV download** — a downloadable PDF linked from the hero or nav
