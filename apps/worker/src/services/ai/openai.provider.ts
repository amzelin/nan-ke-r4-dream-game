import { Injectable } from "@nestjs/common";
import type { AiProvider, TextGenerationRequest } from "./ai-provider.interface";

@Injectable()
export class OpenAiProvider implements AiProvider {
  async generateText(request: TextGenerationRequest): Promise<unknown> {
    return { prompt: request.prompt, schemaName: request.schemaName ?? null };
  }

  async transcribeAudio(_fileUrl: string): Promise<string> {
    return "";
  }
}
