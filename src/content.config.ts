import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const lessons = defineCollection({
  loader: glob({ pattern: 'lop-[6-9]/*/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string().min(1),
    grade: z.union([z.literal(6), z.literal(7), z.literal(8), z.literal(9)]),
    topic: z.enum(['so-hoc', 'dai-so', 'hinh-hoc', 'thong-ke-xac-suat']),
    level: z.enum(['mat-goc', 'co-ban', 'nang-cao', 'hsg']),
    order: z.number(),
    prerequisites: z.array(z.string()).default([]),
    summary: z.string().min(1),
    reviewed: z.boolean(),
  }),
});

export const collections = { lessons };
