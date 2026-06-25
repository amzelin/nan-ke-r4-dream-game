export const PLAYER_FORM_SCHEMA_VERSION = "player-form-v1";
export const DEFAULT_PLAYER_FORM_ID = "human-default";
export const DEFAULT_PLAYER_MOVEMENT_PROFILE_ID = "platform-default";

const PLAYER_FORM_ID_PATTERN = /^[a-z0-9][a-z0-9-_]*$/u;
const PLAYER_FORM_SOURCE_VALUES = new Set(["dream-forced", "preview", "fallback"]);
const PLAYER_FORM_SCOPE_TYPES = new Set(["global", "scene", "flag", "beat", "temporary", "partial"]);

const PLAYER_FORM_DEFINITIONS = {
  "human-default": {
    formId: "human-default",
    bodyFamily: "biped-standard",
    visualProfile: "human",
    defaultMovementProfileId: "platform-default",
  },
  "cat-small": {
    formId: "cat-small",
    bodyFamily: "quadruped-small",
    visualProfile: "cat",
    defaultMovementProfileId: "platform-light",
  },
  "dog-small": {
    formId: "dog-small",
    bodyFamily: "quadruped-small",
    visualProfile: "dog",
    defaultMovementProfileId: "platform-low",
  },
  "fish-small": {
    formId: "fish-small",
    bodyFamily: "fish-small",
    visualProfile: "fish",
    defaultMovementProfileId: "swim-zone",
  },
  "shadow-flat": {
    formId: "shadow-flat",
    bodyFamily: "shadow-flat",
    visualProfile: "shadow",
    defaultMovementProfileId: "float-dream",
  },
  "paper-thin": {
    formId: "paper-thin",
    bodyFamily: "paper-thin",
    visualProfile: "paper",
    defaultMovementProfileId: "float-dream",
  },
};

const PLAYER_MOVEMENT_PROFILE_DEFINITIONS = {
  "platform-default": {
    movementProfileId: "platform-default",
    capabilityEnvelope: {
      platforming: "default",
      jumpReach: "baseline",
      horizontalGap: "baseline",
      swim: false,
      float: false,
    },
  },
  "platform-light": {
    movementProfileId: "platform-light",
    capabilityEnvelope: {
      platforming: "light",
      jumpReach: "slightly-higher",
      horizontalGap: "slightly-wider",
      swim: false,
      float: false,
    },
  },
  "platform-low": {
    movementProfileId: "platform-low",
    capabilityEnvelope: {
      platforming: "low",
      jumpReach: "slightly-lower",
      horizontalGap: "slightly-shorter",
      swim: false,
      float: false,
    },
  },
  "float-dream": {
    movementProfileId: "float-dream",
    capabilityEnvelope: {
      platforming: "float",
      jumpReach: "soft-lower",
      horizontalGap: "float-assisted",
      swim: false,
      float: true,
    },
  },
  "swim-zone": {
    movementProfileId: "swim-zone",
    capabilityEnvelope: {
      platforming: "swim",
      jumpReach: "soft-lower",
      horizontalGap: "water-assisted",
      swim: true,
      float: true,
    },
  },
};

export const PLAYER_FORM_CONTRACT_FORM_IDS = Object.freeze(Object.keys(PLAYER_FORM_DEFINITIONS));
export const PLAYER_FORM_CONTRACT_MOVEMENT_PROFILE_IDS = Object.freeze(
  Object.keys(PLAYER_MOVEMENT_PROFILE_DEFINITIONS),
);

export function buildPlayerFormPromptBlock() {
  return [
    "Optional player form contract:",
    "- If the whole dream is lived in one explicit non-human body, place one declaration at dreamScript.playerForm.",
    "- If the body changes only inside a space, after a flag, during a beat, or briefly, place declarations at dreamScript.playerForms[].",
    "- Only include playerForm/playerForms when the dream text makes the self/body form change explicit, or when entering a space clearly changes the protagonist's body.",
    "- Do not output a fish form just because water exists; the protagonist must enter water, become fish-like, or have water movement as part of the dream.",
    "- Do not use this for pets, NPCs, clothing, skins, or visual mood. It is the protagonist's body and movement state.",
    "- Choose only formId, movementProfileId, and scope from this contract. Do not invent player controller JS.",
    "- Prefer the natural movement pairing unless the dream clearly says otherwise: cat-small -> platform-light, dog-small -> platform-low, fish-small -> swim-zone, shadow-flat/paper-thin -> float-dream.",
    "- Use temporary duration only when the dream body change is truly time-limited. If the protagonist returns to human because of a later object/action/flag, keep the changed form scoped to the start flag and add a later human-default declaration scoped to the restore flag so the narrative event, not a timer, restores the body.",
    `- schemaVersion must be ${PLAYER_FORM_SCHEMA_VERSION}.`,
    `- allowed formId: ${PLAYER_FORM_CONTRACT_FORM_IDS.join(", ")}.`,
    `- allowed movementProfileId: ${PLAYER_FORM_CONTRACT_MOVEMENT_PROFILE_IDS.join(", ")}.`,
    "- Supported playerForms[] scopes: global; scene with sceneId/spaceId; flag with flag; beat with beatId/timelineId; temporary with flag and optional duration/durationSeconds.",
    "- Prefer scene scope when the changed body persists throughout a space; prefer flag/beat/temporary only when an interaction or short moment starts the change.",
    "- Example scene-scoped declaration: { \"schemaVersion\": \"player-form-v1\", \"source\": \"dream-forced\", \"scope\": { \"type\": \"scene\", \"sceneId\": \"underwater-classrooms\" }, \"formId\": \"fish-small\", \"movementProfileId\": \"swim-zone\", \"fallbackFormId\": \"human-default\" }.",
  ].join("\n");
}

export function validatePlayerFormDeclaration(value, options = {}) {
  const label = options.label || "playerForm";
  const errors = [];
  const warnings = [];

  if (value === undefined || value === null) {
    return { errors, warnings, declaration: null };
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.push(`${label} must be an object`);
    return { errors, warnings, declaration: null };
  }

  const schemaVersion = value.schemaVersion || value.playerFormSchemaVersion;
  if (schemaVersion !== PLAYER_FORM_SCHEMA_VERSION) {
    errors.push(`${label}.schemaVersion must be ${PLAYER_FORM_SCHEMA_VERSION}`);
  }

  const source = value.source || "dream-forced";
  if (!PLAYER_FORM_SOURCE_VALUES.has(source)) {
    errors.push(`${label}.source must be dream-forced, preview, or fallback`);
  }
  if (source === "preview" && options.allowPreviewSource !== true) {
    errors.push(`${label}.source preview is URL-only and must not be written into generated samples`);
  }

  const formId = normalizeFirstKnownId([value.formId, value.id, value.bodyFamily], PLAYER_FORM_DEFINITIONS);
  if (!formId) {
    errors.push(`${label}.formId must be one of: ${PLAYER_FORM_CONTRACT_FORM_IDS.join(", ")}`);
  }

  const fallbackFormId = normalizeFirstKnownId([value.fallbackFormId, value.fallbackForm], PLAYER_FORM_DEFINITIONS) ||
    DEFAULT_PLAYER_FORM_ID;
  const formDefinition = PLAYER_FORM_DEFINITIONS[formId] || PLAYER_FORM_DEFINITIONS[DEFAULT_PLAYER_FORM_ID];
  const movementProfileId = normalizeKnownId(
    value.movementProfileId || value.movementProfile || formDefinition.defaultMovementProfileId,
    PLAYER_MOVEMENT_PROFILE_DEFINITIONS,
  );
  if (!movementProfileId) {
    errors.push(
      `${label}.movementProfileId must be one of: ${PLAYER_FORM_CONTRACT_MOVEMENT_PROFILE_IDS.join(", ")}`,
    );
  }

  const scope = normalizePlayerFormScope(value.scope, label, errors, warnings, {
    allowScoped: options.allowScoped === true,
  });

  if (formId === "fish-small" && movementProfileId && movementProfileId !== "swim-zone") {
    warnings.push(`${label}.formId fish-small usually pairs with swim-zone; keep as dream logic if intentional`);
  }
  if (movementProfileId === "swim-zone" && formId !== "fish-small") {
    warnings.push(`${label}.movementProfileId swim-zone is water-biased; ensure the scene can read it`);
  }

  if (errors.length > 0) {
    return { errors, warnings, declaration: null };
  }

  return {
    errors,
    warnings,
    declaration: {
      schemaVersion: PLAYER_FORM_SCHEMA_VERSION,
      source,
      scope,
      formId,
      movementProfileId,
      fallbackFormId,
    },
  };
}

export function normalizePlayerFormDeclaration(value, options = {}) {
  return validatePlayerFormDeclaration(value, options).declaration;
}

export function validatePlayerFormDeclarations(value, options = {}) {
  const label = options.label || "playerForms";
  const errors = [];
  const warnings = [];
  const declarations = [];

  if (value === undefined || value === null) {
    return { errors, warnings, declarations };
  }
  if (!Array.isArray(value)) {
    errors.push(`${label} must be an array`);
    return { errors, warnings, declarations };
  }

  value.forEach((item, index) => {
    const validation = validatePlayerFormDeclaration(item, {
      ...options,
      label: `${label}[${index}]`,
      allowScoped: true,
    });
    errors.push(...validation.errors);
    warnings.push(...validation.warnings);
    if (validation.declaration) {
      declarations.push(validation.declaration);
    }
  });

  return { errors, warnings, declarations };
}

export function getMovementProfileCapabilityEnvelope(movementProfileId) {
  const definition =
    PLAYER_MOVEMENT_PROFILE_DEFINITIONS[movementProfileId] ||
    PLAYER_MOVEMENT_PROFILE_DEFINITIONS[DEFAULT_PLAYER_MOVEMENT_PROFILE_ID];
  return { ...definition.capabilityEnvelope };
}

function normalizePlayerFormScope(scope, label, errors, warnings, options = {}) {
  if (scope === undefined || scope === null) {
    return { type: "global" };
  }
  if (!scope || typeof scope !== "object" || Array.isArray(scope)) {
    errors.push(`${label}.scope must be an object`);
    return { type: "global" };
  }
  const type = scope.type || "global";
  if (!PLAYER_FORM_SCOPE_TYPES.has(type)) {
    errors.push(`${label}.scope.type must be global, scene, flag, beat, temporary, or partial`);
    return { type: "global" };
  }
  if (type !== "global" && options.allowScoped !== true) {
    warnings.push(`${label}.scope.type ${type} is for scoped declarations; prefer spec.playerForms[] for runtime-scoped forms`);
  }
  const normalized = { type };
  for (const key of ["spaceId", "sceneId", "beatId", "timelineId", "flag", "zoneId"]) {
    const value = optionalString(scope[key]);
    if (value) {
      normalized[key] = value;
    }
  }
  if (type === "scene" && !normalized.sceneId && !normalized.spaceId) {
    errors.push(`${label}.scope.sceneId or ${label}.scope.spaceId is required for scene scope`);
  }
  if (type === "flag" && !normalized.flag) {
    errors.push(`${label}.scope.flag is required for flag scope`);
  }
  if (type === "beat" && !normalized.beatId && !normalized.timelineId) {
    errors.push(`${label}.scope.beatId or ${label}.scope.timelineId is required for beat scope`);
  }
  if (type === "temporary") {
    if (!normalized.flag) {
      errors.push(`${label}.scope.flag is required for temporary scope`);
    }
    copyOptionalPositiveNumber(scope, normalized, "duration", `${label}.scope.duration`, errors);
    copyOptionalPositiveNumber(scope, normalized, "durationSeconds", `${label}.scope.durationSeconds`, errors);
  }
  if (type === "partial") {
    warnings.push(`${label}.scope.type partial is recorded but not applied by the current runtime form switcher`);
  }
  return normalized;
}

function copyOptionalPositiveNumber(source, target, key, label, errors) {
  if (!(key in source)) {
    return;
  }
  const value = source[key];
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    errors.push(`${label} must be a positive number`);
    return;
  }
  target[key] = value;
}

function normalizeKnownId(value, definitions) {
  if (typeof value !== "string" || !PLAYER_FORM_ID_PATTERN.test(value)) {
    return "";
  }
  return definitions[value] ? value : "";
}

function normalizeFirstKnownId(values, definitions) {
  for (const value of values) {
    const normalized = normalizeKnownId(value, definitions);
    if (normalized) {
      return normalized;
    }
  }
  return "";
}

function optionalString(value) {
  return typeof value === "string" && value ? value : null;
}
