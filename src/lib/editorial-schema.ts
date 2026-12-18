import { z } from "zod";
export const workflowSchema = z.enum(["draft", "review", "validated", "published"]);
export const projectStatusSchema = z.enum(["objective", "preparation", "ongoing", "achieved"]);
export function canPublish(validator: boolean, workflow: string, source: string, hasFile = true) {
  return validator && workflow === "published" && source.trim().length > 0 && hasFile;
}
export const concernSchema = z.object({
  category: z.string().trim().min(2).max(100),
  territory: z.string().trim().min(2).max(150),
  description: z.string().trim().min(10).max(5000),
  contact: z.string().trim().max(200).default(""),
});
export const contentSchema = z.object({
  id: z.string().uuid().optional(),
  section: z.enum([
    "stat",
    "priority",
    "governance",
    "partner",
    "map",
    "indicator",
    "faq",
    "contact",
    "legacy",
    "security",
    "complaint-config",
  ]),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .max(100),
  title: z.string().trim().min(3).max(200),
  body: z.string().max(20000),
  priority: z.string().max(100).default(""),
  territory: z.string().max(150).default(""),
  project_status: projectStatusSchema,
  workflow: workflowSchema,
  source: z.string().max(2000),
  target_value: z.number().nonnegative().nullable(),
  actual_value: z.number().nonnegative().nullable(),
  unit: z.string().max(50),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
  origin: z.string().max(100),
  archived: z.boolean(),
});
