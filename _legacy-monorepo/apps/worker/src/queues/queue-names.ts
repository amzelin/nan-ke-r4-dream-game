export const QueueNames = {
  DreamText: "dream-text",
  DreamImage: "dream-image",
  DreamVideo: "dream-video",
} as const;

export type QueueName = (typeof QueueNames)[keyof typeof QueueNames];
