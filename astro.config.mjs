// @ts-check
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';
import tailwindcss from '@tailwindcss/vite';
import ogImages from './scripts/og-images.mjs';

const SITE_URL = 'https://example.com';
const BLOG_DIR = new URL('./src/content/blog/', import.meta.url);

// Sitemap `lastmod` per blog URL path: the post's `updated`, else its `date`.
// Read from frontmatter here because the sitemap runs outside content collections.
function readBlogLastmods() {
  const lastmods = new Map();

  for (const file of readdirSync(BLOG_DIR)) {
    if (!/\.mdx?$/.test(file)) continue;

    const frontmatter =
      readFileSync(new URL(file, BLOG_DIR), 'utf8').match(
        /^---\r?\n([\s\S]*?)\r?\n---/,
      )?.[1] ?? '';
    const field = (name) =>
      frontmatter.match(
        new RegExp(`^${name}:\\s*['"]?([^'"\\r\\n]+)`, 'm'),
      )?.[1];
    const lastmod = new Date(field('updated') ?? field('date') ?? '');

    if (!Number.isNaN(lastmod.valueOf())) {
      lastmods.set(
        `/blog/${file.replace(/\.mdx?$/, '')}`,
        lastmod.toISOString(),
      );
    }
  }

  return lastmods;
}

const blogLastmods = readBlogLastmods();

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'never',
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
  integrations: [
    icon(),
    mdx(),
    ogImages,
    // Only index HTML pages — exclude .xml/.txt/.json/.md endpoints.
    sitemap({
      filter: (page) => !/\.(xml|txt|json|md)(\/|$)/.test(page),
      // Only pages with a real content date get `lastmod`, never build time.
      serialize: (item) => {
        const lastmod = blogLastmods.get(new URL(item.url).pathname);

        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  output: 'static',
  build: {
    inlineStylesheets: 'always',
    format: 'file',
  },
  vite: {
    define: {
      'import.meta.env.PUBLIC_SITE_URL': JSON.stringify(SITE_URL),
      'import.meta.env.PUBLIC_HOME_OG_IMAGE_PATH': JSON.stringify(
        `/og/home-${createHash('sha256')
          .update(readFileSync(new URL('./public/og.png', import.meta.url)))
          .digest('hex')}.png`,
      ),
      'import.meta.env.PUBLIC_HOME_POST_LIMIT': 4,
      // Software rows on one homepage page. Phones show the full list; the
      // pager (src/components/RowPager.astro) runs from this width.
      'import.meta.env.PUBLIC_HOME_SOFTWARE_PAGE_SIZE': 3,
      'import.meta.env.PUBLIC_HOME_PAGER_MEDIA':
        JSON.stringify('(min-width: 601px)'),
      'import.meta.env.PUBLIC_RELATED_POST_COUNT': 3,
      'import.meta.env.PUBLIC_HOME_SOCIAL_ICON_SIZE': 18,
      // Token use per coding agent and per day, and how often the homepage reads
      // it again (src/components/TokenUsage.astro). Empty: no Tokens section and
      // no request. Example: 'https://whatclankers.dev/api/u/your-username'.
      'import.meta.env.PUBLIC_AGENT_USAGE_URL': JSON.stringify(''),
      'import.meta.env.PUBLIC_AGENT_USAGE_REFRESH_MS': 60_000,
      // Homepage token graph (src/components/TokenUsage.astro): a rolling window
      // of days, up to today, in rows of this many squares. Keep 30 days: the
      // numbers beside it are `last30Days` in the API.
      'import.meta.env.PUBLIC_TOKEN_GRAPH_DAYS': 30,
      'import.meta.env.PUBLIC_TOKEN_GRAPH_COLUMNS': 6,
      'import.meta.env.PUBLIC_TOKEN_AGENT_ICON_SIZE': 14,
      // Icon links on project pages and in the homepage panel.
      'import.meta.env.PUBLIC_LINK_ICON_SIZE': 18,
      // Homepage detail panel (src/components/DetailPanel.astro). From this
      // width the page moves left and the panel opens beside it, joined by
      // branches; below it the panel swaps in for the page. Keep in step with
      // the panel geometry in that file (at this width the panel is 400px) and
      // with the page navigation media query in src/styles/global.css.
      'import.meta.env.PUBLIC_DETAIL_SIDE_MEDIA': JSON.stringify(
        '(min-width: 1240px)',
      ),
      // Delay between two branches as they draw.
      'import.meta.env.PUBLIC_DETAIL_BRANCH_STAGGER_MS': 60,
      // Longest wait for the page to finish moving before branches draw.
      'import.meta.env.PUBLIC_DETAIL_SETTLE_MS': 450,
      // Space between a branch end and the text it joins.
      'import.meta.env.PUBLIC_DETAIL_BRANCH_INSET_PX': 22,
      // Wait after the load event before gtag.js loads, if the visitor has not
      // interacted yet. Keeps its long tasks out of page start-up.
      'import.meta.env.PUBLIC_GTAG_LOAD_DELAY_MS': 4000,
      // Google Analytics measurement ID ('G-XXXXXXXXXX'). Empty: no analytics
      // script and no request.
      'import.meta.env.PUBLIC_GA_MEASUREMENT_ID': JSON.stringify(''),
      'import.meta.env.PUBLIC_COPY_STATUS_RESET_MS': 1500,
      // A media query, so that it matches the CSS breakpoint of the share menu.
      'import.meta.env.PUBLIC_SHARE_DESKTOP_MEDIA':
        JSON.stringify('(min-width: 601px)'),
      'import.meta.env.PUBLIC_GO_TO_TOP_THRESHOLD_PX': 300,
      // ⌘K command palette (src/components/CommandPalette.astro).
      'import.meta.env.PUBLIC_SEARCH_RESULT_LIMIT': 8,
      // Posts listed when the query is empty.
      'import.meta.env.PUBLIC_SEARCH_RECENT_POST_COUNT': 5,
      // Score of one query token against one field value, by match kind.
      // A fuzzy match scales down by how spread out its letters are.
      'import.meta.env.PUBLIC_SEARCH_MATCH_SCORES': JSON.stringify({
        exact: 100,
        prefix: 80,
        wordPrefix: 60,
        contains: 40,
        fuzzy: 20,
      }),
      'import.meta.env.PUBLIC_SEARCH_FIELD_WEIGHTS': JSON.stringify({
        title: 3,
        tags: 2,
        type: 1.5,
        description: 1,
      }),
      // Fuzzy matching needs this many query letters, and rejects a match
      // whose letters span more than this many times the token length.
      'import.meta.env.PUBLIC_SEARCH_FUZZY_MIN_LENGTH': 2,
      'import.meta.env.PUBLIC_SEARCH_FUZZY_MAX_SPREAD': 3,
      'import.meta.env.PUBLIC_X_WIDGETS_SCRIPT_URL': JSON.stringify(
        'https://platform.twitter.com/widgets.js',
      ),
      'import.meta.env.PUBLIC_READING_WORDS_PER_MINUTE': 200,
      // Blog explainer visuals (src/components/blog-visuals/example/).
      // A visual plays while this share of it is on screen.
      'import.meta.env.PUBLIC_VIZ_VISIBLE_THRESHOLD': 0.35,
      // How long each step of the example visual, and its last step, stay on
      // screen.
      'import.meta.env.PUBLIC_EXAMPLE_VIZ_TIMINGS': JSON.stringify({
        stepMs: 2600,
        finalMs: 4200,
      }),
      'import.meta.env.PUBLIC_BLOG_IMAGE_DISPLAY_WIDTH': 640,
      'import.meta.env.PUBLIC_BLOG_IMAGE_WIDTHS': JSON.stringify([
        320, 480, 640, 1200,
      ]),
      'import.meta.env.PUBLIC_BLOG_IMAGE_SIZES': JSON.stringify(
        '(max-width: 600px) calc(100vw - 40px), 636px',
      ),
      'import.meta.env.PUBLIC_BLOG_IMAGE_QUALITY': 85,
      // Largest width of an image in the Markdown routes.
      'import.meta.env.PUBLIC_EDITORIAL_IMAGE_MAX_WIDTH': 1200,
      // Crawlers that only collect AI training data. robots.txt names them
      // with an explicit Allow. Search engines, general-purpose fetchers
      // (GoogleOther, Google-CloudVertexBot, Baiduspider, Amazonbot) and all
      // other crawlers are allowed through the `*` group.
      'import.meta.env.PUBLIC_AI_TRAINING_BOTS': JSON.stringify([
        'GPTBot',
        'ClaudeBot',
        'anthropic-ai',
        'Claude-Web',
        'CCBot',
        'Google-Extended',
        'Applebot-Extended',
        'Bytespider',
        'meta-externalagent',
        'FacebookBot',
        'cohere-ai',
        'cohere-training-data-crawler',
        'MistralAI-Training',
        'Diffbot',
        'ImagesiftBot',
        'omgili',
        'omgilibot',
        'Timpibot',
        'AI2Bot',
        'Webzio-Extended',
        'Cotoyogi',
        'ICC-Crawler',
      ]),
      // Retrieval and search agents that robots.txt names with an explicit
      // Allow, so the policy for them is stated, not inferred from `*`.
      'import.meta.env.PUBLIC_AI_RETRIEVAL_BOTS': JSON.stringify([
        'OAI-SearchBot',
        'ChatGPT-User',
        'Claude-SearchBot',
        'Claude-User',
        'PerplexityBot',
        'Perplexity-User',
        'DuckAssistBot',
        'MistralAI-User',
        'meta-externalfetcher',
        'Applebot',
      ]),
      // Shared AI-training policy token (IETF
      // draft-kelley-aipref-training-preference-signal). One group states the
      // training preference for every provider that honors it.
      'import.meta.env.PUBLIC_AI_TRAINING_POLICY_TOKEN': JSON.stringify(
        '__usage_ai-training',
      ),
      'import.meta.env.PUBLIC_CONTENT_SIGNAL': JSON.stringify(
        'search=yes, ai-input=yes, ai-train=yes',
      ),
      // A2A agent card at /.well-known/agent-card.json. Bump the card version
      // when its skills or policy change.
      'import.meta.env.PUBLIC_A2A_PROTOCOL_VERSION': JSON.stringify('0.3.0'),
      'import.meta.env.PUBLIC_AGENT_CARD_VERSION': JSON.stringify('1.1.0'),
      'import.meta.env.PUBLIC_AGENT_CARD_EXAMPLE_POST_COUNT': 3,
      // RFC 9116 security.txt. Expires is this many days after the build;
      // the RFC advises less than a year, so redeploy before it lapses.
      'import.meta.env.PUBLIC_SECURITY_TXT_TTL_DAYS': 180,
    },
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      theme: 'min-light',
      wrap: true,
    },
  },
});
