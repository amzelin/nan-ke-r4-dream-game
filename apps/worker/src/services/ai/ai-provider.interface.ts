export interface TextGenerationRequest {
  prompt: string;
  schemaName?: string;
}

export interface AiProvider {
  generateText(request: TextGenerationRequest): Promise<unknown>;
  transcribeAudio(fileUrl: string): Promise<string>;
}
