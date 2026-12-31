import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    h1: z.string(),
    eyebrow: z.string().default('独立知识专题'),
    directAnswer: z.string(),
    contentLevel: z.enum(['S++', 'S+', 'S', 'A', 'B', 'C', 'T']),
    targetCjkChars: z.number().int().optional(),
    primaryKeyword: z.string(),
    updatedAt: z.string().default('2026-12-31'),
    sourceSummary: z.string().default('来源：FreeAirport 事实核验数据库与公开计算模型'),
    showAffiliateNotice: z.boolean().default(false),
    parentLabel: z.string().optional(),
    parentHref: z.string().optional(),
    canonicalSlug: z.string(),
  }),
});

export const collections = { pages };
