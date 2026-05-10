import { Controller, Get, Headers, NotFoundException, Param, Res, StreamableFile } from "@nestjs/common";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, sep } from "node:path";

interface HeaderResponse {
  status(code: number): HeaderResponse;
  setHeader(name: string, value: string): void;
}

@Controller("assets")
export class AssetsController {
  private readonly root = resolve(this.workspaceRoot(), "storage/local/dreams");

  @Get("dreams/:dreamId/videos/:fileName")
  async getDreamVideo(
    @Param("dreamId") dreamId: string,
    @Param("fileName") fileName: string,
    @Headers("range") rangeHeader: string | undefined,
    @Res({ passthrough: true }) response: HeaderResponse,
  ) {
    if (!this.isSafeId(dreamId) || !this.isSafeVideoFileName(fileName)) {
      throw new NotFoundException("Video asset was not found.");
    }

    const filePath = resolve(this.root, dreamId, "videos", fileName);
    if (!this.isInsideRoot(filePath)) {
      throw new NotFoundException("Video asset was not found.");
    }

    try {
      const fileStat = await stat(filePath);
      const range = parseRangeHeader(rangeHeader, fileStat.size);
      response.setHeader("Accept-Ranges", "bytes");
      response.setHeader("Content-Type", "video/mp4");
      response.setHeader("Cache-Control", "private, max-age=3600");

      if (range) {
        response.status(206);
        response.setHeader("Content-Range", `bytes ${range.start}-${range.end}/${fileStat.size}`);
        response.setHeader("Content-Length", String(range.end - range.start + 1));
        return new StreamableFile(createReadStream(filePath, { start: range.start, end: range.end }));
      }

      response.setHeader("Content-Length", String(fileStat.size));
      return new StreamableFile(createReadStream(filePath));
    } catch {
      throw new NotFoundException("Video asset was not found.");
    }
  }

  private isSafeId(value: string): boolean {
    return /^[0-9a-f-]{12,64}$/iu.test(value);
  }

  private isSafeVideoFileName(value: string): boolean {
    return /^[0-9a-f-]{12,64}\.mp4$/iu.test(value);
  }

  private isInsideRoot(filePath: string): boolean {
    const normalizedRoot = this.root.endsWith(sep) ? this.root : `${this.root}${sep}`;
    return filePath.startsWith(normalizedRoot);
  }

  private workspaceRoot(): string {
    const cwd = process.cwd();
    return cwd.replaceAll("\\", "/").endsWith("/apps/api") ? resolve(cwd, "../..") : cwd;
  }
}

function parseRangeHeader(rangeHeader: string | undefined, fileSize: number): { start: number; end: number } | null {
  if (!rangeHeader) {
    return null;
  }

  const match = rangeHeader.match(/^bytes=(\d*)-(\d*)$/u);
  if (!match) {
    return null;
  }

  const requestedStart = match[1] ? Number(match[1]) : 0;
  const requestedEnd = match[2] ? Number(match[2]) : fileSize - 1;
  const start = Math.min(Math.max(requestedStart, 0), fileSize - 1);
  const end = Math.min(Math.max(requestedEnd, start), fileSize - 1);
  return { start, end };
}
