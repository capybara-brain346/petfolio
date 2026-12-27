import type { APIRoute } from 'astro';
import { GET as llmsTxt } from './llms.txt';

// Markdown twin of the homepage. /llms.txt already is that Markdown summary,
// so this route serves the same body as text/markdown.
export const GET: APIRoute = async (context) => {
  const response = await llmsTxt(context);

  return new Response(await response.text(), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
