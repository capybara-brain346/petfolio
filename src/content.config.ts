import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { profile } from './data/data';

const blog = defineCollection({
  loader: glob({
    base: './src/content/blog',
    pattern: '**/*.{md,mdx}',
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, ''),
  }),
  schema: z.object({
    title: z.string().min(1).max(120),
    description: z.string().min(10).max(300),
    date: z.coerce
      .date()
      .refine((d) => !Number.isNaN(d.valueOf()), { message: 'Invalid date' }),
    updated: z.coerce
      .date()
      .refine((d) => !Number.isNaN(d.valueOf()), { message: 'Invalid date' })
      .optional(),
    draft: z.boolean().default(false),
    hidden: z.boolean().default(false),
    category: z.string().optional(),
    tags: z.array(z.string()).default([]),
    author: z.string().default(profile.name),
    image: z.string().startsWith('/').optional(),
    sources: z
      .array(
        z.object({
          title: z.string(),
          url: z.string().url(),
          description: z.string().optional(),
          type: z.string().optional(),
        }),
      )
      .optional(),
  }),
});

const projects = defineCollection({
  loader: glob({
    base: './src/content/projects',
    pattern: '**/*.{md,mdx}',
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, ''),
  }),
  schema: z.object({
    title: z.string().min(1).max(120),
    description: z.string().min(10).max(300),
    date: z.coerce
      .date()
      .refine((d) => !Number.isNaN(d.valueOf()), { message: 'Invalid date' }),
    endDate: z.coerce
      .date()
      .refine((d) => !Number.isNaN(d.valueOf()), { message: 'Invalid date' })
      .optional(),
    draft: z.boolean().default(false),
    skills: z.array(z.string()).default([]),
    links: z
      .object({
        github: z.string().url().optional(),
        linkedin: z.string().url().optional(),
        x: z.string().url().optional(),
        youtube: z.string().url().optional(),
        live: z.string().url().optional(),
        productHunt: z.string().url().optional(),
      })
      .optional(),
    problems: z.array(z.string()).default([]),
    uniqueness: z.string().optional(),
    impact: z
      .array(
        z.object({
          metric: z.string(),
          value: z.coerce.string(),
        }),
      )
      .default([]),
  }),
});

export const collections = { blog, projects };
