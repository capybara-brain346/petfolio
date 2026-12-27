import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { profile } from '@data/data';
import { sortedByDateDesc, visibleBlogPosts } from '@lib/collections';

export async function GET(context: APIContext) {
  if (!context.site) {
    throw new Error('site is not configured in astro.config.mjs');
  }

  const posts = sortedByDateDesc(visibleBlogPosts(await getCollection('blog')));

  return rss({
    title: `${profile.name} — Blog`,
    description: `Writing by ${profile.name}. ${profile.description}`,
    site: context.site,
    trailingSlash: false,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: `/blog/${post.id}`,
      categories: post.data.tags,
      author: post.data.author,
    })),
  });
}
