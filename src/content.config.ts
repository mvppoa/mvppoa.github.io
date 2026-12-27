import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One folder per post, one file per language: src/content/blog/<slug>/{en,pt}.md
const blog = defineCollection({
  loader: glob({ pattern: '*/{en,pt}.md', base: './src/content/blog' }),
  schema: z
    .object({
      title: z.string(),
      description: z.string(),
      category: z.enum(['kitchen', 'ai', 'devops']),
      date: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      /** Only for posts that must keep an address from the old site. */
      path: z.string().startsWith('/').optional(),
    })
    .refine((post) => post.draft || post.date, {
      message: 'A post needs a date before it can stop being a draft',
      path: ['date'],
    }),
});

export const collections = { blog };
