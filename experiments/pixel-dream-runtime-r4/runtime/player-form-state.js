import {
  DEFAULT_PLAYER_FORM_DEFINITION,
  loadPlayerFormDefinition,
  normalizePlayerFormId,
} from "./player-form-host.js";
import {
  DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION,
  loadPlayerMovementProfileDefinition,
  normalizePlayerMovementProfileId,
} from "./player-movement-profile-host.js";

const PLAYER_FORM_SCHEMA_VERSION = "player-form-v1";
const UNDERWATER_SCENE_PATTERN = /(^|[-_])(underwater|submerged|aquatic|swim|gill)([-_]|$)/i;
const UNDERWATER_VISUAL_PATTERN = /underwater|submerged|gill|bubble/i;

const FORM_DEFAULT_MOVEMENT_PROFILE_IDS = {
  "human-default": "platform-default",
  "cat-small": "platform-light",
  "dog-small": "platform-low",
  "fish-small": "swim-zone",
  "shadow-flat": "float-dream",
  "paper-thin": "float-dream",
};

export function initializePlayerFormState(world, options = {}) {
  world.playerBaseFormDefinition = options.playerFormDefinition || DEFAULT_PLAYER_FORM_DEFINITION;
  world.playerBaseMovementProfileDefinition =
    options.playerMovementProfileDefinition || DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION;
  world.playerBaseFormSource = options.source || "preview";
  world.playerBaseFormScope = options.scope || { type: "preview" };
  updatePlayerFormState(world);
}

export function updatePlayerFormState(world) {
  const next = resolveActivePlayerFormState(world);
  const previous = world.playerFormState;
  world.playerFormState = next;
  world.playerFormId = next.formId;
  world.playerFormDefinition = next.formDefinition;
  world.playerMovementProfileId = next.movementProfileId;
  world.playerMovementProfileDefinition = next.movementProfileDefinition;
  world.playerFormStateChanged =
    !previous ||
    previous.formId !== next.formId ||
    previous.movementProfileId !== next.movementProfileId ||
    previous.source !== next.source ||
    previous.scopeType !== next.scopeType;
  return next;
}

function resolveActivePlayerFormState(world) {
  const scoped = resolveScopedPlayerFormState(world);
  if (scoped) {
    return scoped;
  }

  const inferred = resolveInferredPlayerFormState(world);
  if (inferred) {
    return inferred;
  }

  return createPlayerFormState({
    formId: world.playerBaseFormDefinition?.id || DEFAULT_PLAYER_FORM_DEFINITION.id,
    movementProfileId:
      world.playerBaseMovementProfileDefinition?.id || DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION.id,
    source: world.playerBaseFormSource || "preview",
    declaredSource: world.playerBaseFormSource || "preview",
    scope: world.playerBaseFormScope || { type: "preview" },
    schemaVersion: world.spec?.playerForm?.schemaVersion || "",
    fallbackFormId: world.spec?.playerForm?.fallbackFormId || "",
    fallbackApplied: world.playerBaseFormSource === "fallback",
  });
}

function resolveScopedPlayerFormState(world) {
  const declarations = Array.isArray(world.spec?.playerForms) ? world.spec.playerForms : [];
  for (let index = declarations.length - 1; index >= 0; index -= 1) {
    const declaration = normalizeScopedDeclaration(declarations[index]);
    if (!declaration || !matchesScope(world, declaration.scope)) {
      continue;
    }
    return createPlayerFormState({
      ...declaration,
      source: declaration.source || "dream-forced",
      declaredSource: declaration.source || "dream-forced",
    });
  }
  return null;
}

function resolveInferredPlayerFormState(world) {
  if (hasGlobalDreamForcedForm(world.spec?.playerForm)) {
    return null;
  }
  if (!isUnderwaterScene(world.scene)) {
    return null;
  }
  return createPlayerFormState({
    formId: "fish-small",
    movementProfileId: "swim-zone",
    source: "scene-inferred",
    declaredSource: "environment",
    scope: { type: "scene", sceneId: world.scene.id },
    schemaVersion: "",
    fallbackFormId: "human-default",
    fallbackApplied: false,
  });
}

function normalizeScopedDeclaration(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  const schemaVersion = value.schemaVersion || value.playerFormSchemaVersion;
  if (schemaVersion !== PLAYER_FORM_SCHEMA_VERSION) {
    return null;
  }
  const source = typeof value.source === "string" && value.source ? value.source : "dream-forced";
  if (source === "preview") {
    return null;
  }
  const formId = normalizePlayerFormId(value.formId || value.id || value.bodyFamily);
  if (!formId) {
    return null;
  }
  const movementProfileId =
    normalizePlayerMovementProfileId(value.movementProfileId || value.movementProfile) ||
    getDefaultMovementProfileIdForForm(formId);
  return {
    schemaVersion,
    source,
    scope: normalizeScope(value.scope),
    formId,
    movementProfileId,
    fallbackFormId: normalizePlayerFormId(value.fallbackFormId || value.fallbackForm) || "human-default",
    fallbackApplied: false,
  };
}

function getDefaultMovementProfileIdForForm(formId) {
  return (
    normalizePlayerMovementProfileId(FORM_DEFAULT_MOVEMENT_PROFILE_IDS[formId]) ||
    DEFAULT_PLAYER_MOVEMENT_PROFILE_DEFINITION.id
  );
}

function normalizeScope(scope) {
  if (!scope || typeof scope !== "object" || Array.isArray(scope)) {
    return { type: "global" };
  }
  return { ...scope, type: typeof scope.type === "string" && scope.type ? scope.type : "global" };
}

function matchesScope(world, scope) {
  const type = scope?.type || "global";
  if (type === "global") {
    return true;
  }
  if (type === "scene") {
    const sceneId = scope.sceneId || scope.spaceId;
    return Boolean(sceneId && sceneId === world.scene?.id);
  }
  if (type === "flag") {
    return Boolean(scope.flag && typeof world.flags?.[scope.flag] === "number");
  }
  if (type === "beat") {
    const beatId = scope.beatId || scope.timelineId;
    return Boolean(beatId && (world.activeTimelines?.has(beatId) || world.completedTimelines?.has(beatId)));
  }
  if (type === "temporary") {
    const startedAt = scope.flag && typeof world.flags?.[scope.flag] === "number" ? world.flags[scope.flag] : null;
    if (startedAt === null) {
      return false;
    }
    const duration = Number(scope.duration || scope.durationSeconds || 0);
    return duration <= 0 || world.time - startedAt <= duration;
  }
  return false;
}

function createPlayerFormState(options) {
  const formDefinition = loadPlayerFormDefinition(options.formId);
  const movementProfileDefinition = loadPlayerMovementProfileDefinition(options.movementProfileId);
  const scope = options.scope || { type: "preview" };
  return {
    schemaVersion: options.schemaVersion || "",
    source: options.source || "preview",
    declaredSource: options.declaredSource || options.source || "preview",
    scope,
    scopeType: scope.type || "preview",
    formId: formDefinition.id,
    formDefinition,
    movementProfileId: movementProfileDefinition.id,
    movementProfileDefinition,
    fallbackFormId: options.fallbackFormId || "",
    fallbackApplied: options.fallbackApplied === true,
  };
}

function hasGlobalDreamForcedForm(declaration) {
  return declaration?.source === "dream-forced" && (declaration.scope?.type || "global") === "global";
}

function isUnderwaterScene(scene) {
  if (!scene) {
    return false;
  }
  if (UNDERWATER_SCENE_PATTERN.test(scene.id || "")) {
    return true;
  }
  return (scene.entities || []).some((entity) => UNDERWATER_VISUAL_PATTERN.test(entity.visual?.type || ""));
}
