import { z } from "zod";

export const keyframePromptSchema = z.object({
  keyframes: z.array(
    z.object({
      frameType: z.enum(["start", "middle", "end"]),
      prompt: z.string().min(1),
      caption: z.string().min(1),
      visualNotes: z.string().optional(),
    }),
  ).length(3),
});

export type KeyframePromptOutput = z.infer<typeof keyframePromptSchema>;
