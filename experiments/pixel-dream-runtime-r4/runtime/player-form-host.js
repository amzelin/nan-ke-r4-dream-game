const DEFAULT_PLAYER_FORM_ID = "human-default";
const PLAYER_FORM_ID_PATTERN = /^[a-z0-9][a-z0-9-_]*$/u;

const PLAYER_FORM_DEFINITIONS = {
  "human-default": {
    id: "human-default",
    label: "Human",
    bodyFamily: "biped-standard",
    visualProfile: "human",
    movementProfile: "platform-default",
    colliderPolicy: "default-shell",
  },
  "cat-small": {
    id: "cat-small",
    label: "Cat",
    bodyFamily: "quadruped-small",
    visualProfile: "cat",
    movementProfile: "platform-default",
    colliderPolicy: "default-shell",
  },
  "dog-small": {
    id: "dog-small",
    label: "Dog",
    bodyFamily: "quadruped-small",
    visualProfile: "dog",
    movementProfile: "platform-default",
    colliderPolicy: "default-shell",
  },
  "fish-small": {
    id: "fish-small",
    label: "Fish",
    bodyFamily: "fish-small",
    visualProfile: "fish",
    movementProfile: "platform-default",
    colliderPolicy: "default-shell",
  },
  "shadow-flat": {
    id: "shadow-flat",
    label: "Shadow",
    bodyFamily: "shadow-flat",
    visualProfile: "shadow",
    movementProfile: "platform-default",
    colliderPolicy: "default-shell",
  },
  "paper-thin": {
    id: "paper-thin",
    label: "Paper",
    bodyFamily: "paper-thin",
    visualProfile: "paper",
    movementProfile: "platform-default",
    colliderPolicy: "default-shell",
  },
};

export const DEFAULT_PLAYER_FORM_DEFINITION = PLAYER_FORM_DEFINITIONS[DEFAULT_PLAYER_FORM_ID];

export function resolvePlayerFormId(params, playerFormDeclaration = null) {
  const forcedFormId = resolveDeclaredPlayerFormId(playerFormDeclaration, { requireDreamForced: true });
  if (forcedFormId) {
    return forcedFormId;
  }
  return (
    normalizePlayerFormId(params?.get("playerFormId") || params?.get("form")) ||
    resolveDeclaredPlayerFormId(playerFormDeclaration) ||
    DEFAULT_PLAYER_FORM_ID
  );
}

export function getPlayerFormIdQueryValue(params) {
  return resolvePlayerFormId(params);
}

export function loadPlayerFormDefinition(playerFormId) {
  return PLAYER_FORM_DEFINITIONS[normalizePlayerFormId(playerFormId)] || DEFAULT_PLAYER_FORM_DEFINITION;
}

export function listPlayerFormOptions() {
  return Object.values(PLAYER_FORM_DEFINITIONS).map((form) => ({
    id: form.id,
    label: form.label,
  }));
}

export function writePlayerFormToParams(params, playerFormId) {
  const normalized = normalizePlayerFormId(playerFormId) || DEFAULT_PLAYER_FORM_ID;
  if (normalized === DEFAULT_PLAYER_FORM_ID) {
    params.delete("playerFormId");
    params.delete("form");
    return params;
  }
  params.set("playerFormId", normalized);
  params.delete("form");
  return params;
}

export function normalizePlayerFormId(value) {
  if (typeof value !== "string") {
    return "";
  }
  return PLAYER_FORM_ID_PATTERN.test(value) && PLAYER_FORM_DEFINITIONS[value] ? value : "";
}

function resolveDeclaredPlayerFormId(playerFormDeclaration, options = {}) {
  if (!playerFormDeclaration || typeof playerFormDeclaration !== "object" || Array.isArray(playerFormDeclaration)) {
    return "";
  }
  if (options.requireDreamForced && playerFormDeclaration.source !== "dream-forced") {
    return "";
  }
  if ((playerFormDeclaration.scope?.type || "global") !== "global") {
    return "";
  }
  return normalizePlayerFormId(
    playerFormDeclaration.formId ||
      playerFormDeclaration.id ||
      playerFormDeclaration.bodyFamily ||
      playerFormDeclaration.fallbackFormId ||
      playerFormDeclaration.fallbackForm,
  );
}
