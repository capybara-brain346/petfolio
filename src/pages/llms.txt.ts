import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { experiences, llmsStack, products, profile } from '@data/data';
import {
  lastModified,
  latestDay,
  siteOrigin,
  sortedByDateDesc,
  stripHtml,
  visibleBlogPosts,
} from '@lib/collections';

export const GET: APIRoute = async ({ site }) => {
  const origin = siteOrigin(site);
  const posts = sortedByDateDesc(visibleBlogPosts(await getCollection('blog')));

  const productsSection = products
    .map(
      (product) =>
        `- [${product.name}](${product.url}): ${product.summary}. ${product.stats.join(', ')}.`,
    )
    .join('\n');

  const experienceSection = experiences
    .map((exp) => {
      const header = `### ${exp.role} @ ${exp.company} (${exp.date})`;
      const projectBlocks = exp.projects
        .map((proj) => {
          const detailLines = proj.details
            .map((d) => `  - ${stripHtml(d)}`)
            .join('\n');
          return `- **${proj.name}**\n${detailLines}`;
        })
        .join('\n\n');
      const about = exp.description?.map((d) => `- ${stripHtml(d)}`).join('\n');
      return [header, about, projectBlocks].filter(Boolean).join('\n\n');
    })
    .join('\n\n');

  const projects = sortedByDateDesc(await getCollection('projects')).filter(
    (p) => !p.data.draft,
  );

  const blogUpdated = latestDay(posts.map(lastModified));
  const projectsUpdated = latestDay(projects.map((p) => p.data.date));

  const stackSection = llmsStack
    .map((group) => `- **${group.label}:** ${group.skills.join(', ')}`)
    .join('\n');

  const postsSection = posts
    .map(
      (p) =>
        `- [${p.data.title}](${origin}/blog/${p.id}) (${p.data.date.getFullYear()})`,
    )
    .join('\n');

  const projectsSection = projects
    .map((p) => {
      const impacts = p.data.impact
        ?.slice(0, 2)
        .map((i) => `${i.metric}: ${i.value}`)
        .join(', ');
      const suffix = impacts ? ` ${impacts}.` : '';
      const url = `${origin}/projects/${p.id}`;
      return `- [${p.data.title}](${url}) (${p.data.date.getFullYear()}): ${p.data.description}.${suffix}`;
    })
    .join('\n');

  const body = `# ${profile.name}

> ${profile.description}

## Stack
${stackSection}

## Blog (last updated ${blogUpdated})

${postsSection}

## Projects (last updated ${projectsUpdated})
${projectsSection}

${productsSection && `## Products\n${productsSection}\n\n`}## Experience
${experienceSection}

## Required for more information
- [RSS Feed](${origin}/rss.xml)
- [Full Content](${origin}/llms-full.txt)
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
