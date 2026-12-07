import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const news = defineCollection({
  loader: glob({ base: './src/content/news', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().min(3).max(160),
    description: z.string().min(20).max(300),
    date: z.coerce.date(),
    tag: z.enum(['ИТ', 'Маркетинг', 'Дизайн']),
    cover: z.string().optional(),
  }),
});

const cases = defineCollection({
  loader: glob({ base: './src/content/cases', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().min(3).max(160),
    description: z.string().min(20).max(300),
    /** Slug услуги из src/data/services.ts. */
    service: z.string().min(2),
    segment: z.enum(['business', 'private']),
    task: z.string().min(10),
    solution: z.string().min(10),
    results: z.array(
      z.object({
        metric: z.string().min(1),
        value: z.string().min(1),
      }),
    ).default([]),
    term: z.string().min(1),
    gallery: z.array(z.string()).default([]),
    cover: z.string().optional(),
    testimonial: z
      .object({
        quote: z.string().min(10),
        author: z.string().min(2),
        role: z.string().optional(),
      })
      .optional(),
    date: z.coerce.date().optional(),
  }),
});

export const collections = { news, cases };
