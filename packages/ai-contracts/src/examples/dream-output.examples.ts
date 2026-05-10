import type { DreamStructureOutput } from "../schemas/dream-structure.schema.js";

export const sampleDreamStructure: DreamStructureOutput = {
  title: "The Red Door Hallway",
  summary: "A dream about walking through a long hallway toward a mysterious red door.",
  fullNarrative: "The dream begins in a dim hallway that seems to stretch farther with every step.",
  analysis: {
    text: "This dream may be useful as a gentle reflection on uncertainty and curiosity.",
    disclaimer: "This interpretation is for self-reflection only and is not medical advice.",
  },
  characters: [],
  locations: [{ name: "hallway", description: "A long, dim hallway at night." }],
  objects: [{ name: "red door", description: "A vivid red door at the end of the hallway." }],
  emotions: [{ label: "uncertainty", intensity: 0.7 }],
  symbols: [{ label: "door", possibleMeaning: "A possible threshold or decision point." }],
  plot: [{ order: 1, event: "The dreamer walks toward a red door." }],
  visualStyleHints: ["cinematic", "surreal", "low light"],
  keyframeStoryboard: [
    {
      frameType: "start",
      caption: "The dreamer enters a dim endless hallway.",
      visualNotes: "Wide shot, low light, hallway depth cues",
      prompt: "Start frame of a dream hallway sequence, wide establishing shot, dim cinematic lighting, no text",
    },
    {
      frameType: "middle",
      caption: "The red door appears as tension builds.",
      visualNotes: "Medium shot, stronger contrast, movement toward the red door",
      prompt: "Middle frame of the same hallway dream, clearer red door, rising tension, cinematic, no text",
    },
    {
      frameType: "end",
      caption: "The dream freezes before the red door.",
      visualNotes: "Final close composition, emotional pause, strong red focal point",
      prompt: "End frame of the same dream sequence, memorable final composition before the red door, cinematic, no text",
    },
  ],
  tags: {
    emotion: ["uncertainty"],
    symbol: ["door"],
    scene: ["hallway"],
  },
  safetyFlags: [],
};
