export interface ImageGenerationRequest {
  prompt: string;
  targetPath: string;
}

export interface ImageProvider {
  generateImage(request: ImageGenerationRequest): Promise<{ imageUrl: string }>;
}
