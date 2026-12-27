import { getCollection, type CollectionEntry } from 'astro:content';
import type { APIRoute } from 'astro';
import { postMarkdown, safeFilename, visibleBlogPosts } from '@lib/collections';
import { rewriteEditorialImageSources } from '@lib/editorial-images';

export async function getStaticPaths() {
  const posts = visibleBlogPosts(await getCollection('blog'));
  return posts.map((post) => ({
    params: { slug: post.id },
    props: { post },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: CollectionEntry<'blog'> };
  const filename = `${safeFilename(post.id)}.md`;
  const frontmatter = `---\ntitle: ${JSON.stringify(post.data.title)}\ndescription: ${JSON.stringify(post.data.description)}\ndate: ${post.data.date.toISOString()}\n---\n\n`;
  const body = await rewriteEditorialImageSources(postMarkdown(post));
  return new Response(frontmatter + body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': `inline; filename="${filename}"`,
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  });
};
