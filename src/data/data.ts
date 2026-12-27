import antigravityIcon from '../assets/agent-antigravity.png';
import profilePic from '../assets/profile-pic.avif';

export interface SocialLink {
  type: 'linkedin' | 'github' | 'x' | 'email' | 'resume';
  label: string;
  url: string;
  icon: string;
}

export interface ExperienceProject {
  id?: string;
  name: string;
  url: string | undefined;
  productHuntUrl?: string;
  summary: string;
  details: string[];
}

export interface Experience {
  role: string;
  company: string;
  companyUrl: string;
  // Shown in the homepage panel next to the website link.
  linkedinUrl?: string;
  date: string;
  description?: string[];
  projects: ExperienceProject[];
}

export interface Product {
  name: string;
  url: string;
  summary: string;
  stats: string[];
}

export interface SkillCategory {
  label: string;
  skills: string[];
}

export const identitySocialTypes: SocialLink['type'][] = [
  'linkedin',
  'github',
  'x',
];

export const profile = {
  name: 'Your Name',
  alternateName: ['yourname'],
  personIdFragment: '#person',
  websiteIdFragment: '#website',
  location: 'City, Country',
  avatar: profilePic,
  email: 'hello@example.com',
  jobTitle: 'Software Engineer',
  company: 'Acme Inc',
  companyUrl: 'https://example.com/acme',
  // The one description of the person: meta tags, RSS, llms.txt, agent card.
  description:
    'Software Engineer at Acme Inc, building web tools. Based in City, Country. Previously at Example Labs.',
  knowsAbout: [
    'Web Development',
    'Backend Engineering',
    'API Design',
    'TypeScript',
    'Python',
  ],
  socials: [
    {
      type: 'linkedin',
      label: 'LinkedIn',
      url: 'https://linkedin.com/in/your-username',
      icon: 'ri:linkedin-box-fill',
    },
    {
      type: 'github',
      label: 'GitHub',
      url: 'https://github.com/your-username',
      icon: 'ri:github-fill',
    },
    {
      type: 'x',
      label: 'X',
      url: 'https://x.com/your-username',
      icon: 'ri:twitter-x-fill',
    },
    {
      type: 'email',
      label: 'Email',
      url: 'mailto:hello@example.com',
      icon: 'mail-soft',
    },
    // A resume link: add { type: 'resume', label: 'Resume', url: '/resume.pdf',
    // icon: 'resume-soft' }, put resume.pdf in public/, and add 'resume' to
    // home.elsewhereSocials below.
  ] satisfies SocialLink[],
};

// Text inside <mark> is shown in bold in the homepage panel.
export const experiences: Experience[] = [
  {
    role: 'Software Engineer',
    company: 'Acme Inc',
    companyUrl: 'https://example.com/acme',
    linkedinUrl: 'https://www.linkedin.com/company/your-company',
    date: 'Jan 2025 - Present',
    projects: [
      {
        id: 'experience-dashboard',
        name: 'Customer Dashboard',
        url: 'https://example.com/dashboard',
        summary: 'A web app that shows customers their usage',
        details: [
          'Built the dashboard <mark>from the first design to launch</mark>, with a TypeScript front end and a PostgreSQL database',
          'Cut page load time from <mark>4 seconds to 1 second</mark> with caching and smaller queries',
        ],
      },
      {
        // A project with no public page.
        name: 'Internal Deploy Tool',
        url: undefined,
        summary: 'One command to release the team services',
        details: [
          'Wrote a command line tool that runs checks, deploys, and rolls back, and reduced a release to <mark>one step</mark>',
        ],
      },
    ],
  },
  {
    role: 'Engineering Intern',
    company: 'Example Labs',
    companyUrl: 'https://example.com/labs',
    date: 'Jun 2024 - Dec 2024',
    projects: [
      {
        id: 'experience-search',
        name: 'Docs Search',
        url: 'https://example.com/search',
        summary: 'Search for the product documentation',
        details: [
          'Added full-text search to the documentation site, with results in <mark>under 100 ms</mark>',
        ],
      },
    ],
  },
];

// Products with no project page: the homepage row opens the url in a new tab.
// For a row that opens the side panel, add a project in src/content/projects/.
// Example: { name: 'My App', url: 'https://example.com', summary: 'What it does',
// stats: ['2026'] }
export const products: Product[] = [];

export const llmsStack: SkillCategory[] = [
  { label: 'Languages', skills: ['TypeScript', 'Python', 'SQL'] },
  { label: 'Foundations', skills: ['API Design', 'Testing', 'Accessibility'] },
  { label: 'Frameworks', skills: ['Astro', 'React', 'FastAPI'] },
  { label: 'Infra/DB', skills: ['PostgreSQL', 'Redis', 'Docker'] },
];

export const skills: SkillCategory[] = [
  { label: 'Languages', skills: ['TypeScript', 'Python'] },
  { label: 'Backend & APIs', skills: ['Node.js', 'FastAPI'] },
  { label: 'Databases', skills: ['PostgreSQL', 'SQLite'] },
  { label: 'Cloud & DevOps', skills: ['Docker', 'GitHub Actions'] },
];

// Hand-drawn stickers from trazo-stickers (MIT). id is a sticker id from
// https://trazo.akoder.xyz/library; size is in px; rotate is in degrees;
// motion is the hover animation in src/components/Sticker.astro.
// The homepage cats first, then one sticker after each page title. Every
// page title has its own animal (scripts/stickers.test.mjs checks the built
// pages); all blog posts share blogPost, as there are not enough animals.
export const stickers = {
  // Cats sitting on the homepage header rule. right is the distance from the
  // right edge (the location sits there); increase it if your location is long; phone: false hides a cat on phones.
  heroCats: [
    {
      id: 'flower-cat',
      size: 36,
      rotate: -6,
      motion: 'wiggle',
      right: '6.5rem',
    },
    { id: 'hugging-cats', size: 40, rotate: 0, motion: 'hop', right: '10rem' },
    {
      id: 'bowtie-cat',
      size: 34,
      rotate: 6,
      motion: 'jiggle',
      right: '15rem',
      phone: false,
    },
    {
      id: 'daisy-cat',
      size: 34,
      rotate: -4,
      motion: 'wiggle',
      right: '20rem',
      phone: false,
    },
  ],
  blogIndex: { id: 'stacked-cats', size: 44, rotate: 0, motion: 'hop' },
  blogPost: { id: 'heart-cat', size: 36, rotate: -6, motion: 'wiggle' },
  // Project pages and their homepage panels, by project id.
  projects: {
    'sample-project': {
      id: 'red-crab',
      size: 40,
      rotate: -4,
      motion: 'jiggle',
    },
    'paw-notes': { id: 'pink-dino', size: 40, rotate: 4, motion: 'hop' },
    yarn: { id: 'red-octopus', size: 40, rotate: -4, motion: 'jiggle' },
    'nap-timer': { id: 'sleepy-fox', size: 40, rotate: -2, motion: 'wiggle' },
  },
  // Work panels on the homepage, by company.
  work: {
    'Acme Inc': { id: 'dolphin', size: 40, rotate: -6, motion: 'hop' },
    'Example Labs': {
      id: 'pink-jellyfish',
      size: 40,
      rotate: 4,
      motion: 'wiggle',
    },
  },
  privacy: { id: 'sea-turtle', size: 40, rotate: -4, motion: 'jiggle' },
  aiPolicy: { id: 'little-green-alien', size: 40, rotate: 6, motion: 'wiggle' },
  notFound: { id: 'seahorse', size: 44, rotate: 0, motion: 'jiggle' },
} as const;

// Icons for outbound links on project pages and in the homepage panel
// (src/components/IconLinks.astro).
export const linkIcons = {
  website: 'ri:global-line',
  linkedin: 'ri:linkedin-box-fill',
  github: 'ri:github-fill',
  youtube: 'ri:youtube-fill',
  x: 'ri:twitter-x-fill',
  // Full-colour logo: src/icons/product-hunt.svg.
  productHunt: 'product-hunt',
};

// Brand colour of each link icon, by icon name: IconLinks and the homepage
// Elsewhere row. An icon not listed here stays muted grey.
export const iconColors: Record<string, string> = {
  'ri:global-line': '#2563eb',
  'ri:linkedin-box-fill': '#0a66c2',
  'ri:github-fill': '#181717',
  'ri:youtube-fill': '#ff0000',
  'ri:twitter-x-fill': '#000000',
  'mail-soft': '#ea4335',
};

// Homepage settings (src/pages/index.astro).
export const home = {
  // Social icons under Elsewhere, in profile.socials order.
  elsewhereSocials: [
    'linkedin',
    'github',
    'x',
    'email',
  ] satisfies SocialLink['type'][],
  // "Nov 2026" for post dates; en-GB would print "Sept".
  postDateLocale: 'en-US',
};

// The token graph in the homepage Tokens section
// (src/components/TokenUsage.astro).
export const tokenUsage = {
  linkLabel: 'whatclankers',
  url: 'https://whatclankers.dev',
  // Locale of the numbers, dates and relative time.
  locale: 'en-US',
  // The total above it is `last30Days` in the usage API.
  totalLabel: 'tokens burnt in the past month',
  emptyText: 'No usage yet',
  // How many of the largest agents the section shows.
  topAgents: 2,
  // `key` is the agent name in the usage API; an agent not listed has no logo.
  // `icon` is a file in src/icons/, or an image for a mark that is not a vector.
  agents: [
    { key: 'claude-code', name: 'Claude Code', icon: 'agent-claude' },
    { key: 'codex', name: 'Codex', icon: 'agent-codex' },
    { key: 'opencode', name: 'OpenCode', icon: 'agent-opencode' },
    { key: 'pi', name: 'Pi', icon: 'agent-pi' },
    { key: 'antigravity-cli', name: 'Antigravity', icon: antigravityIcon },
  ],
};

export const footer = {
  links: [
    { label: 'llms.txt', href: '/llms.txt' },
    { label: 'privacy', href: '/privacy' },
    { label: 'ai policy', href: '/ai-policy' },
  ],
};

// ⌘K command palette. The search index (src/lib/search-index.ts)
// adds posts, projects, footer.links, and profile.socials to these pages.
export const commandPalette = {
  pages: [
    { title: 'Home', url: '/' },
    { title: 'Blog', url: '/blog' },
    { title: 'Projects', url: '/#projects' },
  ],
  copyEmailTitle: 'Copy email address',
};
