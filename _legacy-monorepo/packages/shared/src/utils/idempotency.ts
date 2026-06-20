export interface IdempotencyParts {
  dreamRecordId: string;
  jobType: string;
  generationVersion: number;
  target: string;
  version: number;
}

export function buildIdempotencyKey(parts: IdempotencyParts): string {
  return [
    parts.dreamRecordId,
    parts.jobType,
    `v${parts.generationVersion}`,
    parts.target,
    parts.version,
  ].join(":");
}
