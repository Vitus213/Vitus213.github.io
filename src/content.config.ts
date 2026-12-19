import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const files = (base: string) => glob({ base, pattern: "**/*.{md,mdx}" });
const article = z.object({
  title: z.string(), description: z.string(), date: z.coerce.date(),
  updated: z.coerce.date().optional(), draft: z.boolean().default(false),
  dayOrder: z.number().int().default(0),
  order: z.number().optional(),
  project: z.string().optional(),
  toc: z.boolean().optional(),
  layoutMode: z.enum(["auto", "reading"]).default("auto"),
  tags: z.array(z.string()).optional(), category: z.string().optional(),
}).refine(data => !data.updated || data.updated >= data.date, {
  path: ["updated"], message: "Update date precedes publication",
});
const period = z.object({
  icon: z.string(),
  dateStart: z.coerce.date(),
  dateEnd: z.union([z.date(), z.iso.date().pipe(z.coerce.date()), z.string()]),
});

export const collections = {
  blog: defineCollection({ loader: files("./content"), schema: article }),
  projects: defineCollection({
    loader: files("./src/content/projects"),
    schema: article.safeExtend({
      category: z.enum(["Systems & Infrastructure", "AI & Developer Tools", "Personal & Learning"]),
      role: z.enum(["Contributor", "Creator", "Coursework"]),
      summary: z.string(), pull: z.number().int().positive().optional(),
      icon: z.string(), demoURL: z.string().optional(), repoURL: z.url(),
    }),
  }),
  work: defineCollection({
    loader: files("./src/content/work"),
    schema: period.extend({ company: z.string(), role: z.string(), category: z.string(), project: z.string().optional() }),
  }),
  education: defineCollection({
    loader: files("./src/content/education"),
    schema: period.extend({ institution: z.string(), degree: z.string() }),
  }),
};
