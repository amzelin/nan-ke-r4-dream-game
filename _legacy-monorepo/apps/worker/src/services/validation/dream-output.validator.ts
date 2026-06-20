import { dreamStructureSchema } from "../../../../../packages/ai-contracts/src/index";

export function validateDreamStructure(output: unknown) {
  return dreamStructureSchema.safeParse(output);
}
