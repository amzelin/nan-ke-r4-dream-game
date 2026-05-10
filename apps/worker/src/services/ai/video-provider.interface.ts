export interface VideoGenerationRequest {
  prompt: string;
  keyframeUrls: string[];
  targetPath: string;
}

export interface VideoProvider {
  generateVideo(request: VideoGenerationRequest): Promise<{ providerGenerationId: string }>;
  pollVideo(providerGenerationId: string): Promise<{ status: string; videoUrl?: string }>;
}
