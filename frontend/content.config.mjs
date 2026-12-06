import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const httpsUrl = z.url({ protocol: /^https$/ });

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './frontend/content/projects' }),
  schema: z.object({
    title: z.string(),
    shortTitle: z.string(),
    summary: z.string(),
    category: z.enum(['software', 'scp', 'minecraft', 'infrastructure']),
    categoryLabel: z.string(),
    status: z.enum(['Active', 'Maintained', 'Production']),
    year: z.string(),
    stack: z.array(z.string()),
    featured: z.boolean().default(false),
    order: z.number().default(10),
    ditherMode: z.enum(['glow', 'lines', 'rain']).default('glow'),
    ditherAngle: z.number().default(0.6),
    repoUrl: httpsUrl.optional(),
    liveUrl: httpsUrl.optional(),
    wikiUrl: httpsUrl.optional(),
    serverAddress: z.string().optional(),
    highlights: z.array(z.object({
      name: z.string(),
      lang: z.string(),
      description: z.string(),
      url: httpsUrl
    })).default([])
  })
});
export const collections = { projects };