import { getCollection, type CollectionEntry } from 'astro:content';
import type { APIRoute } from 'astro';
import { safeFilename } from '@lib/collections';
import { rewriteEditorialImageSources } from '@lib/editorial-images';

export async function getStaticPaths() {
  const projects = (await getCollection('projects')).filter(
    (project) => !project.data.draft,
  );
  return projects.map((project) => ({
    params: { slug: project.id },
    props: { project },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { project } = props as { project: CollectionEntry<'projects'> };
  const filename = `${safeFilename(project.id)}.md`;
  const frontmatter = `---\ntitle: ${JSON.stringify(project.data.title)}\ndescription: ${JSON.stringify(project.data.description)}\ndate: ${project.data.date.toISOString()}\n---\n\n`;
  const body = await rewriteEditorialImageSources(project.body ?? '');
  return new Response(frontmatter + body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': `inline; filename="${filename}"`,
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  });
};
