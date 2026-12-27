import type { CollectionEntry } from 'astro:content';
import { byDateDesc } from './collections';

type BlogEntry = CollectionEntry<'blog'>;

function relatedScore(current: BlogEntry, candidate: BlogEntry): number[] {
  const tags = new Set(current.data.tags);
  const sharedTags = candidate.data.tags.filter((tag) => tags.has(tag)).length;
  const sameCategory =
    current.data.category !== undefined &&
    current.data.category === candidate.data.category;

  return [sharedTags, sameCategory ? 1 : 0];
}

/**
 * Rank other posts by shared tags, then same category, then recency.
 * `posts` must already be filtered to visible posts.
 */
export function relatedPosts(
  current: BlogEntry,
  posts: BlogEntry[],
  limit: number,
): BlogEntry[] {
  return posts
    .filter((post) => post.id !== current.id)
    .map((post) => ({ post, score: relatedScore(current, post) }))
    .sort(
      (a, b) =>
        b.score[0] - a.score[0] ||
        b.score[1] - a.score[1] ||
        byDateDesc(a.post, b.post),
    )
    .slice(0, limit)
    .map(({ post }) => post);
}
