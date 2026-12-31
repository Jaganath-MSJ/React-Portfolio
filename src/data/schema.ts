import { z } from 'zod';

/**
 * The parts of data.json that TypeScript can't check by itself: optional and
 * misspelled fields, fixed values and links. Runs at build time only (see
 * vite.plugins.ts); components import just the types.
 */
const text = z.string().trim().min(1);
const link = z.url({ protocol: /^https$/ });
const asset = z.string().startsWith('/assets/', 'must start with "/assets/"');
const timelineDate = z.string().regex(/^([A-Z][a-z]{2} )?\d{4}$/, 'must look like "Sep 2023" or "2023"');

const project = z
  .strictObject({
    label: text,
    month: z
      .enum(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])
      .optional(),
    year: z.int().optional(),
    cat: z.enum(['Library', 'Mobile', 'Web App', 'Realtime']),
    desc: text,
    tags: z.array(text),
    status: text.optional(),
    img: asset.optional(),
    view: link.optional(),
    code: link.optional(),
    npm: link.optional(),
  })
  .refine((p) => !p.month || p.year, { path: ['month'], message: 'is only shown together with "year"' });

const stackGroup = z.strictObject({
  label: text,
  items: z.array(z.strictObject({ label: text, img: asset, invertOn: z.enum(['dark', 'light']).optional() })),
});

const timelineItem = z.strictObject({
  kind: z.enum(['work', 'edu']),
  role: text,
  org: text,
  from: timelineDate,
  to: timelineDate.nullable(),
  type: text,
  points: z.array(text).optional(),
  grade: text.optional(),
});

export const contentSchema = z.object({
  profile: z.object({ email: z.email(), resume: asset, img: asset, linkedInLink: link, githubLink: link }),
  about: z.object({ stats: z.array(z.strictObject({ num: text, lbl: text })) }),
  projects: z.object({ items: z.array(project) }),
  stack: z.object({ groups: z.array(stackGroup) }),
  timeline: z.object({ items: z.array(timelineItem) }),
});

export type Project = z.infer<typeof project>;
export type StackGroup = z.infer<typeof stackGroup>;
export type TimelineItem = z.infer<typeof timelineItem>;
