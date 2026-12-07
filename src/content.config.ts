import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { seriesIds } from './site';

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    type: z.enum(['post', 'tutorial', 'devlog']),
    // A key of `series` in src/site.ts.
    series: z.enum(seriesIds).optional(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

// Scripts I keep reaching for. Each page has a short write-up and the source.
const scripts = defineCollection({
  loader: glob({ base: './src/content/scripts', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    // The file name, shown as the title: sync-workspace.sh
    name: z.string(),
    summary: z.string(),
    // When the script last changed.
    date: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts, scripts };
