import { Injectable } from "@nestjs/common";

@Injectable()
export class MediaStorageService {
  buildDreamAssetPath(dreamRecordId: string, relativePath: string): string {
    return `storage/local/dreams/${dreamRecordId}/${relativePath}`;
  }
}
