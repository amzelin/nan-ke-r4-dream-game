import type { DreamRendererExtension } from "./dream-renderer-extension";
import type { PixelDreamV2GameSpec } from "./pixel-dream-v2-spec";
import type { PixelDreamV3GameSpec } from "./pixel-dream-v3-runtime-types";

export interface DreamGameV2Manifest {
  id: string;
  slug: string;
  label: string;
  renderer: "v2";
  status: "accepted" | "candidate";
  spec: PixelDreamV2GameSpec;
  extension?: DreamRendererExtension;
  aliases?: string[];
}

export interface DreamGameV3Manifest {
  id: string;
  slug: string;
  label: string;
  renderer: "v3";
  status: "accepted" | "candidate";
  spec: PixelDreamV3GameSpec;
  extension?: DreamRendererExtension;
  aliases?: string[];
}

export type DreamGameManifest = DreamGameV2Manifest | DreamGameV3Manifest;

export interface DreamGameValidationReport {
  ok: boolean;
  fatal: string[];
  warnings: string[];
}

export function validateDreamGameManifest(manifest: DreamGameManifest): DreamGameValidationReport {
  const fatal: string[] = [];
  const warnings: string[] = [];
  const { spec } = manifest;

  if (manifest.id !== spec.id) {
    fatal.push("manifest.id must match spec.id");
  }

  if (!spec.levels.length) {
    fatal.push("spec must contain at least one level");
  }

  if (!spec.levels.some((level) => level.id === spec.player.startLevelId)) {
    fatal.push("player.startLevelId must point to an existing level");
  }

  if (manifest.extension && manifest.extension.gameId !== spec.id) {
    fatal.push("extension.gameId must match spec.id");
  }

  if (!manifest.extension) {
    warnings.push("manifest has no dream-specific renderer extension");
  } else {
    const spriteCount = Object.keys(manifest.extension.objectSprites ?? {}).length;
    const effectCount = Object.keys(manifest.extension.effectTypes ?? {}).length;
    if (spriteCount + effectCount === 0) {
      warnings.push("extension registers no sprite or effect renderers");
    }
  }

  const levelIds = new Set(spec.levels.map((level) => level.id));
  const triggerFlags = new Set<string>();
  let interactionCount = 0;
  let terminalExitCount = 0;

  for (const level of spec.levels) {
    if (!level.objects.length) {
      warnings.push(`${level.id}: level has no objects`);
    }

    if (!level.tileLayers.length) {
      warnings.push(`${level.id}: level has no tile layers`);
    }

    if (!level.exit.disabled && !level.exit.nextLevelId) {
      terminalExitCount += 1;
    }

    if (level.exit.nextLevelId && !levelIds.has(level.exit.nextLevelId)) {
      fatal.push(`${level.id}: exit.nextLevelId points to missing level ${level.exit.nextLevelId}`);
    }

    for (const object of level.objects) {
      if (object.interaction) {
        interactionCount += 1;
        triggerFlags.add(object.interaction.triggerFlag);
        if (object.interaction.nextLevelId && !levelIds.has(object.interaction.nextLevelId)) {
          fatal.push(`${level.id}/${object.id}: interaction.nextLevelId points to missing level ${object.interaction.nextLevelId}`);
        }
      }
    }
  }

  if (interactionCount === 0) {
    fatal.push("spec must contain at least one object interaction");
  }

  if (terminalExitCount === 0) {
    warnings.push("spec has no terminal exit; this is valid only for loop/endless/sandbox drafts");
  }

  for (const level of spec.levels) {
    for (const object of level.objects) {
      if (object.visibleWhenFlag && !triggerFlags.has(object.visibleWhenFlag)) {
        warnings.push(`${level.id}/${object.id}: visibleWhenFlag has no local trigger producer`);
      }
      if (object.hiddenWhenFlag && !triggerFlags.has(object.hiddenWhenFlag)) {
        warnings.push(`${level.id}/${object.id}: hiddenWhenFlag has no local trigger producer`);
      }
    }
    if (level.exit.requiresFlag && !triggerFlags.has(level.exit.requiresFlag)) {
      warnings.push(`${level.id}: exit.requiresFlag has no local trigger producer`);
    }
  }

  return {
    ok: fatal.length === 0,
    fatal,
    warnings,
  };
}
