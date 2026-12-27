# Repository Guide

A static Astro 7 portfolio template.

## Map

- `src/pages/`: pages and generated endpoints (feeds, LLM text, Markdown copies).
- `src/components/`, `src/layouts/`, `src/lib/`, `src/styles/`: UI, page shells, helpers, global CSS. `BaseLayout.astro` owns the document shell.
- `src/content/`: posts and projects. Schemas are in `src/content.config.ts`. The file name is the URL.
- `src/data/data.ts`: profile, experience, products, skills, stickers.
- `astro.config.mjs`: site URL and settings (`PUBLIC_*` values).
- `scripts/`: the social card build step and tests.
- `public/`: static files.

## Commands

- `pnpm install --frozen-lockfile`
- `pnpm dev`
- `pnpm build`, then `pnpm test` (some tests read `dist/`)
- `pnpm lint`, `pnpm format:check`, `pnpm format`

## Conventions

- Put configurable values in `astro.config.mjs` or `src/data/data.ts`, not in components.
- Keep files focused. Put blank lines between functions and between groups of statements.
- Do not edit generated files.
- Add only the tests that catch a real failure.
- Update `README.md` when behavior or setup changes.
- Use Conventional Commit messages.
