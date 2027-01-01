# Portfolio website

Personal portfolio and blog, built with Next.js 15, React 19 and Tailwind CSS v3, and deployed on Netlify.

## Development

```bash
npm ci
npm run dev     # development server
npm test        # Vitest
npm run lint
npm run build   # production build
```

Local development, CI and Netlify all use the Node version in `.nvmrc` (see `CLAUDE.md`).

Set `GITHUB_TOKEN` to show the contribution calendar. The rest of the site builds without it.

## Blog posts

Add a Markdown file with `title`, `date`, `tags` and `excerpt` frontmatter to `content/posts/`.

## Deployment

Netlify deploys every push to `main` (`netlify.toml`).
