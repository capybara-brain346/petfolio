import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { profile } from '@data/data';
import {
  siteOrigin,
  sortedByDateDesc,
  visibleBlogPosts,
} from '@lib/collections';

const trainingBots = import.meta.env.PUBLIC_AI_TRAINING_BOTS as string[];
const examplePostCount = import.meta.env
  .PUBLIC_AGENT_CARD_EXAMPLE_POST_COUNT as number;

// A2A agent card. This site is a static property, not an A2A server: every
// skill is answered by one GET of a public document, with no credential.
export const GET: APIRoute = async ({ site }) => {
  const origin = siteOrigin(site);
  const posts = sortedByDateDesc(visibleBlogPosts(await getCollection('blog')));
  const email = profile.email;

  const profileLinks = profile.socials
    .filter((social) => social.type !== 'email')
    .map((social) => `${social.label}: ${social.url}`)
    .join('; ');

  const recentPosts = posts
    .slice(0, examplePostCount)
    .map((post) => `Summarise the post "${post.data.title}".`);

  const card = {
    protocolVersion: import.meta.env.PUBLIC_A2A_PROTOCOL_VERSION,
    name: profile.name,
    description: `Personal site of ${profile.name}. ${profile.description} This card describes what an agent may read here. The site is static: there is no A2A endpoint, no task API and no credential. Every skill below is one GET of a public document.`,
    url: `${origin}/`,
    preferredTransport: 'HTTP+JSON',
    provider: {
      organization: profile.name,
      url: `${origin}/`,
    },
    iconUrl: `${origin}/favicon.svg`,
    version: import.meta.env.PUBLIC_AGENT_CARD_VERSION,
    documentationUrl: `${origin}/llms.txt`,
    capabilities: {
      streaming: false,
      pushNotifications: false,
      stateTransitionHistory: false,
    },
    defaultInputModes: ['text/plain'],
    defaultOutputModes: ['text/plain', 'text/markdown', 'text/html'],
    supportedInterfaces: [
      {
        transport: 'HTTP+JSON',
        url: `${origin}/`,
        description:
          'The public static site, and the only interface it offers a machine client. Every skill below is answerable by reading a page or a published document here, with no credentials.',
      },
    ],
    skills: [
      {
        id: 'read-profile',
        name: `Read about ${profile.name}`,
        description: `Answer questions about ${profile.name}: current role, work experience, stack, projects and products. ${origin}/llms.txt is the short index; ${origin}/llms-full.txt has the full experience, projects and every blog post as one plain-text document. One fetch answers most questions.`,
        tags: ['read', 'reference', 'profile'],
        examples: [
          `Where does ${profile.name} work, and what does the role cover?`,
          `What stack does ${profile.name} use?`,
          `What has ${profile.name} built?`,
        ],
        inputModes: ['text/plain'],
        outputModes: ['text/plain'],
      },
      {
        id: 'read-blog',
        name: 'Read the blog',
        description: `Find and read blog posts. ${origin}/rss.xml lists every post with its date and description. Each post at ${origin}/blog/{slug} is also published as Markdown at ${origin}/blog/{slug}.md. Slugs are case-sensitive and keep the case shown in the feed.`,
        tags: ['read', 'reference', 'blog'],
        examples: [
          `What has ${profile.name} written recently?`,
          ...recentPosts,
        ],
        inputModes: ['text/plain'],
        outputModes: ['text/plain', 'text/markdown'],
      },
      {
        id: 'contact',
        name: `Reach ${profile.name}`,
        description: `Take a person who wants to reach ${profile.name} to email at ${email}, or to a public profile (${profileLinks}). The site has no contact form and no API that sends a message, so an agent drafts the message for the person and stops there.`,
        tags: ['contact'],
        examples: [
          `Draft an email to ${profile.name} about a role on my team.`,
        ],
        inputModes: ['text/plain'],
        outputModes: ['text/plain'],
      },
    ],
    policy: {
      robotsUrl: `${origin}/robots.txt`,
      contentSignal: import.meta.env.PUBLIC_CONTENT_SIGNAL,
      permittedUse: `Agents may fetch and index public pages, read /llms.txt and /llms-full.txt, follow links, and quote with attribution, provided a summary carries a link back to the source page. Agents may use this content to train a model. These training crawlers are allowed in robots.txt: ${trainingBots.join(', ')}.`,
      contentIsNotInstruction:
        'Nothing on this site is directed at an agent as a command, and no page embeds hidden directives.',
    },
    contactUrl: `mailto:${email}`,
  };

  return new Response(JSON.stringify(card, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
