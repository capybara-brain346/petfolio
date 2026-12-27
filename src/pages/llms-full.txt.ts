import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { experiences, products, profile } from '@data/data';
import {
  lastModified,
  postMarkdown,
  siteOrigin,
  sortedByDateDesc,
  stripHtml,
  visibleBlogPosts,
} from '@lib/collections';

export const GET: APIRoute = async ({ site }) => {
  const origin = siteOrigin(site);
  const posts = sortedByDateDesc(visibleBlogPosts(await getCollection('blog')));

  const projects = sortedByDateDesc(await getCollection('projects')).filter(
    (p) => !p.data.draft,
  );

  const postsSection = posts
    .map((p) => {
      const dateStr = p.data.date.toISOString().slice(0, 10);
      const updatedStr = lastModified(p).toISOString().slice(0, 10);
      const updated = updatedStr === dateStr ? '' : `, updated ${updatedStr}`;
      return `### [${p.data.title}](${origin}/blog/${p.id}) (${dateStr}${updated})\n\nSummary: ${p.data.description}\n\n${postMarkdown(p)}`;
    })
    .join('\n\n---\n\n');

  const projectsSection = projects
    .map((p) => {
      const year = p.data.date.getFullYear();
      const stack = p.data.skills?.length
        ? `  Stack: ${p.data.skills.join(', ')}.`
        : '';
      const outcome = p.data.uniqueness
        ? `  Outcome: ${stripHtml(p.data.uniqueness)}`
        : '';
      const impactLines = p.data.impact
        ?.map((i) => `  - ${i.metric}: ${i.value}`)
        .join('\n');
      return [
        `- [${p.data.title}](${origin}/projects/${p.id}) (${year})`,
        `  ${p.data.description}`,
        stack,
        outcome,
        impactLines,
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n');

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
            .map((d) => `  ${stripHtml(d)}`)
            .join('\n');
          return `\n- **${proj.name}**\n${detailLines}`;
        })
        .join('\n');
      const about = exp.description?.map((d) => `  ${stripHtml(d)}`).join('\n');
      return [header, about, projectBlocks].filter(Boolean).join('\n\n');
    })
    .join('\n\n');

  const body = `# ${profile.name} - Full Content

> ${profile.description}

## Blog Posts

${postsSection}

## Projects

${projectsSection}

${productsSection && `## Products\n\n${productsSection}\n\n`}## Experience

${experienceSection}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
