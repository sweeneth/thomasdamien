import { z } from "zod";

const id = z.string().min(1);
const text = z.string();
const ids = z.array(id);

export const overviewSchema = z.object({
  kicker: text,
  title: text,
  motto: text,
  year: z.number().int(),
  quarterId: id,
  thisWeek: text,
});

export const charterSchema = z.object({
  version: text,
  northStarYear: text,
  motto: text,
  principles: z.array(text),
  nonPriorities: z.array(text),
  operatingRhythm: text,
});

export const northStarSchema = z.object({
  year: text,
  sections: z.array(
    z.object({
      id,
      title: text,
      body: text,
    }),
  ),
});

export const pillarSchema = z.object({
  id,
  title: text,
  vision: text,
  standard: text,
  outcomeIds: ids,
  resourceIds: ids,
  workspaceLinks: z.array(
    z.object({
      label: text,
      href: text,
    }),
  ),
});

export const outcomeSchema = z.object({
  id,
  year: z.number().int(),
  title: text,
  description: text,
  successLooksLike: text,
  status: text,
  milestoneIds: ids,
  projectIds: ids,
});

export const quarterSchema = z.object({
  id,
  year: z.number().int(),
  theme: text,
  focus: text,
  milestoneIds: ids,
  projectIds: ids,
});

export const milestoneSchema = z.object({
  id,
  title: text,
  quarterId: id,
  outcomeIds: ids,
  status: z.enum(["planned", "in_progress", "completed"]),
  due: text.optional(),
});

export const initiativeSchema = z.object({
  id,
  kind: z.enum(["project", "practice", "exploration"]),
  title: text,
  status: z.enum([
    "idea",
    "exploring",
    "active",
    "paused",
    "completed",
    "archived",
  ]),
  pillarIds: ids,
  outcomeIds: ids,
  notes: text,
});

export const bookSchema = z.object({
  id,
  title: text,
  author: text,
  shelf: z.enum(["syllabus", "reading", "queue", "completed", "reference"]),
  quarterId: id.optional(),
  notes: text,
});

export const programSchema = z.object({
  id,
  quarterId: id,
  title: text,
  weeks: z.number().int(),
  notes: text,
});

export const opportunitySchema = z.object({
  id,
  title: text,
  kind: z.enum([
    "club",
    "fellowship",
    "travel",
    "course",
    "exercise",
    "tool",
    "link",
  ]),
  sourceUrl: text,
  pillarIds: ids,
  classification: z
    .enum(["pursue", "explore", "someday", "reference", "pass"])
    .nullable(),
  notes: text,
});

export const reviewTemplateSchema = z.object({
  id,
  kind: z.enum(["weekly", "monthly", "quarterly"]),
  prompts: z.array(text),
});

export const archiveItemSchema = z.object({
  id,
  title: text,
  kind: text,
  notes: text,
});

export const lifeContentSchema = z.object({
  overview: overviewSchema,
  charter: charterSchema,
  northStar: northStarSchema,
  pillars: z.array(pillarSchema),
  outcomes: z.array(outcomeSchema),
  quarters: z.array(quarterSchema),
  milestones: z.array(milestoneSchema),
  initiatives: z.array(initiativeSchema),
  books: z.array(bookSchema),
  programs: z.array(programSchema),
  opportunities: z.array(opportunitySchema),
  reviews: z.array(reviewTemplateSchema),
  archive: z.array(archiveItemSchema),
});

export type LifeContent = z.infer<typeof lifeContentSchema>;
export type Opportunity = z.infer<typeof opportunitySchema>;
export type ReviewTemplate = z.infer<typeof reviewTemplateSchema>;

export const opportunityOverlaySchema = z.object({
  classification: z
    .enum(["pursue", "explore", "someday", "reference", "pass"])
    .nullable()
    .optional(),
  notes: text.optional(),
  pillarIds: ids.optional(),
});

export const reviewOverlaySchema = z.object({
  answers: z.record(z.string(), z.string()),
  updatedAt: text,
});

export const overlaySchema = z.object({
  opportunities: z.record(z.string(), opportunityOverlaySchema),
  reviews: z.record(z.string(), reviewOverlaySchema),
});

export type LifeOverlay = z.infer<typeof overlaySchema>;

export const emptyOverlay = (): LifeOverlay => ({
  opportunities: {},
  reviews: {},
});

export function parseLifeContent(raw: unknown): LifeContent {
  return lifeContentSchema.parse(raw);
}

export function parseOverlay(raw: unknown): LifeOverlay {
  return overlaySchema.parse(raw);
}
