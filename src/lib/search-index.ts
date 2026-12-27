import { getCollection } from 'astro:content';
import { commandPalette, footer, profile } from '@data/data';
import { sortedByDateDesc, visibleBlogPosts } from '@lib/collections';
import type { SearchItem } from '@lib/command-search';

// Items for the ⌘K command palette, newest posts first. CommandPalette.astro
// embeds them in every page at build time, so opening the palette needs no
// network request.
const day = (date: Date) => date.toISOString().slice(0, 10);

export async function buildSearchIndex(): Promise<SearchItem[]> {
  const posts = sortedByDateDesc(visibleBlogPosts(await getCollection('blog')));
  const projects = sortedByDateDesc(await getCollection('projects')).filter(
    (project) => !project.data.draft,
  );

  return [
    ...commandPalette.pages.map((page) => ({ ...page, type: 'page' as const })),
    ...posts.map((post) => ({
      title: post.data.title,
      type: 'post' as const,
      url: `/blog/${post.id}`,
      description: post.data.description,
      tags: [
        ...post.data.tags,
        ...(post.data.category ? [post.data.category] : []),
      ],
      date: day(post.data.date),
    })),
    ...projects.map((project) => ({
      title: project.data.title,
      type: 'project' as const,
      url: `/projects/${project.id}`,
      description: project.data.description,
      tags: project.data.skills,
      date: day(project.data.date),
    })),
    ...footer.links.map((link) => ({
      title: link.label,
      type: 'page' as const,
      url: link.href,
      // Found by search, but not listed when the query is empty.
      searchOnly: true,
    })),
    ...profile.socials.map((social) => ({
      title: social.label,
      type: 'link' as const,
      url: social.url,
    })),
    {
      title: commandPalette.copyEmailTitle,
      type: 'action',
      action: 'copy-email',
      value: profile.email,
    },
  ];
}
