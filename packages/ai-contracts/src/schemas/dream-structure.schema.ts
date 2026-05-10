import { z } from "zod";

export const dreamStructureSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  fullNarrative: z.string().min(1),
  analysis: z.object({
    text: z.string().min(1),
    disclaimer: z.string().min(1),
  }),
  characters: z.array(z.object({ name: z.string(), description: z.string() })).default([]),
  locations: z.array(z.object({ name: z.string(), description: z.string() })).default([]),
  objects: z.array(z.object({ name: z.string(), description: z.string() })).default([]),
  emotions: z.array(z.object({ label: z.string(), intensity: z.number().min(0).max(1) })).default([]),
  symbols: z.array(z.object({ label: z.string(), possibleMeaning: z.string() })).default([]),
  plot: z.array(z.object({ order: z.number(), event: z.string() })).min(1),
  visualStyleHints: z.array(z.string()).default([]),
  keyframeStoryboard: z
    .array(
      z.object({
        frameType: z.enum(["start", "middle", "end"]),
        caption: z.string().min(1),
        visualNotes: z.string().min(1),
        prompt: z.string().min(1),
      }),
    )
    .length(3),
  tags: z.object({
    emotion: z.array(z.string()).default([]),
    symbol: z.array(z.string()).default([]),
    scene: z.array(z.string()).default([]),
  }),
  safetyFlags: z.array(z.string()).default([]),
});

export type DreamStructureOutput = z.infer<typeof dreamStructureSchema>;
