import type { APIRoute } from 'astro';
import { siteOrigin } from '@lib/collections';

const trainingBots = import.meta.env.PUBLIC_AI_TRAINING_BOTS as string[];
const retrievalBots = import.meta.env.PUBLIC_AI_RETRIEVAL_BOTS as string[];
const trainingPolicyToken = import.meta.env
  .PUBLIC_AI_TRAINING_POLICY_TOKEN as string;
const contentSignal = import.meta.env.PUBLIC_CONTENT_SIGNAL as string;

const userAgentLines = (bots: string[]) =>
  bots.map((bot) => `User-agent: ${bot}`).join('\n');

// This file is the only robots.txt policy for the site. Turn off any managed
// robots.txt on the host, or it adds a second `User-agent: *` group.
export const GET: APIRoute = ({ site }) => {
  const origin = siteOrigin(site);
  const robotsTxt = `# Policy: all crawlers and agents may read this site, and AI training is
# allowed.
#
# Content-Signal (https://contentsignals.org) has three keys: search,
# ai-input and ai-train. A crawler obeys only the most specific group that
# names it, so each Allow group repeats the signal.
#
# Edge cases:
# - Google-Extended and Applebot-Extended are not crawlers. Googlebot and
#   Applebot fetch the pages; these tokens only control use for AI training.
# - GoogleOther, Google-CloudVertexBot, Baiduspider and Amazonbot are not
#   training-only, so they follow the * group.
# - Agents that fetch for a person (ChatGPT-User, Claude-User,
#   Perplexity-User...) may not read robots.txt at all. They are named
#   here so the policy for them is explicit.

User-agent: *
Content-Signal: ${contentSignal}
Allow: /

# Crawlers that only collect AI training data. ${trainingPolicyToken} is not
# a crawler: it is the shared training-preference token from the IETF AI
# Preferences draft. Providers that honor it read this group as "AI training
# allowed" for the whole site. The * group does not apply to it.
User-agent: ${trainingPolicyToken}
${userAgentLines(trainingBots)}
Content-Signal: ${contentSignal}
Allow: /

# Search indexes and agents that fetch when a person asks.
${userAgentLines(retrievalBots)}
Content-Signal: ${contentSignal}
Allow: /

Sitemap: ${origin}/sitemap-index.xml
`;

  return new Response(robotsTxt, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
