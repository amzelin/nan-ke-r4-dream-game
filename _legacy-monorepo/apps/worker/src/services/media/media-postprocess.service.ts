import { Injectable } from "@nestjs/common";

@Injectable()
export class MediaPostprocessService {
  async createThumbnail(assetUrl: string): Promise<string> {
    return assetUrl;
  }
}
