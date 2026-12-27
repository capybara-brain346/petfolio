// One article shape for project pages and the homepage detail panel, so a
// project, a work entry, and a post preview share one header layout:
// big title and sticker, subtitle, date, icon links.
import type { CollectionEntry } from 'astro:content';
import {
  linkIcons,
  stickers,
  type Experience,
  type ExperienceProject,
} from '@data/data';
import { formatShortDate, readingTime } from '@lib/collections';

export interface IconLink {
  label: string;
  href: string;
  icon: string;
}

export interface StickerSpec {
  id: string;
  size: number;
  rotate?: number;
  motion?: 'wiggle' | 'hop' | 'jiggle' | 'fly';
}

export interface ArticleData {
  title: string;
  description: string;
  sticker?: StickerSpec;
  dateLabel: string;
  dateTime?: string;
  links: IconLink[];
  impact: Array<{ metric: string; value: string }>;
}

const monthYear = (date: Date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });

// A missing sticker fails the build, so a new page cannot ship without one.
function stickerFor<T>(table: Record<string, T>, key: string, kind: string): T {
  const sticker = table[key];

  if (!sticker) {
    throw new Error(`No ${kind} sticker for "${key}" in stickers (data.ts).`);
  }

  return sticker;
}

export function projectArticle(
  project: CollectionEntry<'projects'>,
): ArticleData {
  const { data } = project;
  const links = data.links ?? {};
  const linkDefs = [
    { href: links.live, label: 'Website', icon: linkIcons.website },
    { href: links.github, label: 'GitHub', icon: linkIcons.github },
    { href: links.youtube, label: 'Demo video', icon: linkIcons.youtube },
    {
      href: links.productHunt,
      label: 'Product Hunt',
      icon: linkIcons.productHunt,
    },
    { href: links.linkedin, label: 'LinkedIn', icon: linkIcons.linkedin },
    { href: links.x, label: 'X', icon: linkIcons.x },
  ];

  return {
    title: data.title,
    description: data.description,
    sticker: stickerFor(stickers.projects, project.id, 'project'),
    dateLabel: data.endDate
      ? `${monthYear(data.date)} – ${monthYear(data.endDate)}`
      : monthYear(data.date),
    dateTime: data.date.toISOString(),
    links: linkDefs.flatMap(({ href, ...link }) =>
      href ? [{ ...link, href }] : [],
    ),
    impact: data.impact,
  };
}

// The icon row beside a work project's name: its site (or demo video) and
// its Product Hunt page.
export function workProjectLinks(project: ExperienceProject): IconLink[] {
  const links: IconLink[] = [];

  if (project.url) {
    const video = /(^|\.)youtube\.com$|^youtu\.be$/.test(
      new URL(project.url).hostname,
    );
    links.push(
      video
        ? { label: 'Demo video', href: project.url, icon: linkIcons.youtube }
        : { label: 'Website', href: project.url, icon: linkIcons.website },
    );
  }

  if (project.productHuntUrl) {
    links.push({
      label: 'Product Hunt',
      href: project.productHuntUrl,
      icon: linkIcons.productHunt,
    });
  }

  return links;
}

export function workArticle(experience: Experience): ArticleData {
  const links: IconLink[] = [];

  if (experience.companyUrl !== experience.linkedinUrl) {
    links.push({
      label: 'Website',
      href: experience.companyUrl,
      icon: linkIcons.website,
    });
  }

  if (experience.linkedinUrl) {
    links.push({
      label: 'LinkedIn',
      href: experience.linkedinUrl,
      icon: linkIcons.linkedin,
    });
  }

  return {
    title: experience.company,
    description: experience.role,
    sticker: stickerFor(stickers.work, experience.company, 'work'),
    dateLabel: experience.date.replace(' - ', ' – '),
    links,
    impact: [],
  };
}

// Post previews carry no sticker: every post shares one, and the preview
// is a teaser for the post page, which shows it.
export function postArticle(post: CollectionEntry<'blog'>): ArticleData {
  return {
    title: post.data.title,
    description: post.data.description,
    dateLabel: `${formatShortDate(post.data.date)} · ${readingTime(post)}`,
    dateTime: post.data.date.toISOString(),
    links: [],
    impact: [],
  };
}
