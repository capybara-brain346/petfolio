# petfolio

A one-page portfolio and blog template with cats on it. Click a row, and its details open beside the page.

![The petfolio homepage with the detail panel open](docs/screenshot.png)

- **One calm homepage** for your work, projects, posts, and links
- **Detail panel** that opens beside the page, and slides in on phones
- **Blog** in Markdown or MDX, with a table of contents, share menu, and RSS
- **Command palette** (Command+K or Control+K) that searches posts, projects, and links
- **Social cards, sitemap, and structured data** made at build time
- **Readable by AI agents**: `llms.txt`, and a Markdown copy of each post and project
- **Static files only**: no server, no database, and no analytics unless you turn them on

Built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com).

## Quick start

You need Node.js `>=22.22.0` and [pnpm](https://pnpm.io).

1. Select **Use this template** on GitHub to make your own repo, then clone it.
2. Install and start:

   ```sh
   pnpm install
   pnpm dev
   ```

3. Open `http://localhost:4321`.

## Make it yours

Start with these:

1. **Your details:** edit `src/data/data.ts` (name, links, work, skills, stickers).
2. **Your address:** set `SITE_URL` in `astro.config.mjs`.
3. **Your projects:** replace the files in `src/content/projects/`.
4. **Your posts:** replace the files in `src/content/blog/`.
5. **Your images:** replace `src/assets/profile-pic.avif`, and `og.png` and the favicons in `public/`.

Then check the text in these pages:

| File                         | Why                                                |
| ---------------------------- | -------------------------------------------------- |
| `src/pages/blog/index.astro` | The line under the blog title                      |
| `src/pages/privacy.astro`    | It must be true for your site and your host        |
| `src/pages/ai-policy.astro`  | It allows AI training. See [AI policy](#ai-policy) |

### Add a project

Create `src/content/projects/my-project.mdx`. The file name is the URL.

```yaml
---
title: My Project
description: One line that says what it does
date: 2026-01-15
links:
  github: https://github.com/your-username/my-project
  live: https://example.com
impact:
  - metric: users
    value: 100+
---
```

Then add a sticker with the same key to `stickers.projects` in `src/data/data.ts`. Each company in `experiences` needs one in `stickers.work`. Use a different animal for each. The build stops if a sticker is missing. Choose from the [Trazo library](https://trazo.akoder.xyz/library).

If a project has no page, add it to `products` in `data.ts`. Its row opens the website in a new tab.

### Add a post

Create `src/content/blog/my-post.mdx` with a `title`, `description`, and `date`. Set `draft: true` to hide it. All fields are in `src/content.config.ts`.

The sample post `writing-with-mdx` shows images and an animated visual from `src/components/blog-visuals/example/`.

### Optional features

Both are off by default. If you turn one on, update `privacy.astro`.

| Setting in `astro.config.mjs` | What it adds                                                                                 |
| ----------------------------- | -------------------------------------------------------------------------------------------- |
| `PUBLIC_GA_MEASUREMENT_ID`    | Google Analytics                                                                             |
| `PUBLIC_AGENT_USAGE_URL`      | A graph of your coding agent tokens, from a [whatclankers](https://whatclankers.dev) API URL |

### AI policy

The template allows AI training on your content. To change this, edit all of these, because the text does not follow the setting:

- `PUBLIC_CONTENT_SIGNAL` and the bot lists in `astro.config.mjs`
- `src/pages/ai-policy.astro`
- `src/pages/robots.txt.ts`
- `src/pages/.well-known/agent-card.json.ts`

## Commands

| Command             | What it does                 |
| ------------------- | ---------------------------- |
| `pnpm dev`          | Start the development server |
| `pnpm build`        | Build the site into `dist/`  |
| `pnpm preview`      | Serve the built site         |
| `pnpm test`         | Run the tests. Build first   |
| `pnpm lint`         | Run ESLint                   |
| `pnpm format`       | Format all files             |
| `pnpm format:check` | Check formatting             |

Some tests read the sample content. Update them when you replace it.

## Structure

```text
src/
  data/data.ts   your details
  content/       posts and projects
  pages/         pages, feeds, and text endpoints
  components/    UI
  layouts/       page shells
  styles/        colors, fonts, and global CSS
public/          static files
scripts/         social card build step and tests
```

## Deploy

Run `pnpm build` and upload `dist/` to any static host. The host must:

- serve `404.html` with status 404 for unknown URLs
- serve `/blog/my-post` from `blog/my-post.html`
- set your security and cache headers

## Credits

- Stickers: [trazo-stickers](https://trazo.akoder.xyz/library) (MIT)
- Fonts: Bree Serif, Inter, IBM Plex Sans, and Momo Trust Display (OFL)
- Icons: [Remix Icon](https://remixicon.com). Product logos belong to their owners.

## License

[MIT](LICENSE)
