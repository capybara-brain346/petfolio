import type { CollectionEntry } from 'astro:content';

type BlogEntry = CollectionEntry<'blog'>;
type ProjectsEntry = CollectionEntry<'projects'>;
type DatedEntry = BlogEntry | ProjectsEntry;

/** Sort newest-first. `date` is already a `Date` via `z.coerce.date()`. */
export function byDateDesc(a: DatedEntry, b: DatedEntry): number {
  return b.data.date.valueOf() - a.data.date.valueOf();
}

/** Non-mutating date sort (Array.sort mutates in place). */
export function sortedByDateDesc<T extends DatedEntry>(entries: T[]): T[] {
  return entries.toSorted(byDateDesc);
}

/**
 * A blog post is site-visible unless `hidden` (blacklisted but kept in repo)
 * or `draft` (unfinished). Centralize so listings, feeds, search, and routes
 * can never drift apart.
 */
export function isVisibleBlogPost(post: BlogEntry): boolean {
  return !post.data.hidden && !post.data.draft;
}

/** Filter a blog collection to site-visible posts (non-mutating). */
export function visibleBlogPosts(posts: BlogEntry[]): BlogEntry[] {
  return posts.filter(isVisibleBlogPost);
}

/** "6 min read", from the post's Markdown word count. */
export function readingTime(post: BlogEntry): string {
  const words = (post.body ?? '').split(/\s+/).length;

  return `${Math.ceil(words / import.meta.env.PUBLIC_READING_WORDS_PER_MINUTE)} min read`;
}

/** Content date of a post: the last edit when set, else the publish date. */
export function lastModified(post: BlogEntry): Date {
  return post.data.updated ?? post.data.date;
}

/** Newest of the given dates, as `YYYY-MM-DD`. */
export function latestDay(dates: Date[]): string {
  const newest = Math.max(...dates.map((d) => d.valueOf()));
  return new Date(newest).toISOString().slice(0, 10);
}

/** Raw post markdown without MDX `import` lines and standalone components. */
export function postMarkdown(post: BlogEntry): string {
  return (post.body ?? '')
    .replace(/^import .+ from .+$/gm, '')
    .replace(/^<[A-Z][^>]*\/>\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Single display format used by index pages (`4 Sept 2026`). */
export function formatShortDate(d: Date): string {
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Canonical origin with `Astro.site` fallback for dev/preview. */
export function siteOrigin(site: URL | undefined): string {
  return site?.toString().replace(/\/$/, '') ?? import.meta.env.PUBLIC_SITE_URL;
}

/** Strip HTML tags for plain-text consumers (RSS, llms.txt, JSON). */
export function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Sanitize a collection id for use in `Content-Disposition` filenames. */
export function safeFilename(id: string): string {
  return id.replace(/[^a-zA-Z0-9-_]/g, '_');
}
