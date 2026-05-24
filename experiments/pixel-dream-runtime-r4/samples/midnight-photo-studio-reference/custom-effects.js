export function cameraShutterFlash(entityId) {
  return [
    {
      type: "setFlag",
      flag: `${entityId}_visible`,
      at: 0,
    },
    {
      type: "visual",
      entityId,
      to: { alpha: 0 },
      delay: 0.08,
      duration: 0.72,
    },
  ];
}

export function photoWallDevelopByDistance({ requiresFlag }) {
  return {
    type: "playerProximityVisual",
    requiresFlag,
    axis: "x",
    range: 420,
    near: 80,
    from: { headTurn: 0.42, rainLeak: 0.35, glowAlpha: 0.12 },
    to: { headTurn: 1, rainLeak: 1, glowAlpha: 0.52 },
  };
}

export function photoPaperDevelopByDistance({ requiresFlag }) {
  return {
    type: "playerProximityVisual",
    requiresFlag,
    axis: "x",
    range: 430,
    near: 80,
    from: { developAmount: 0.35, frameDepth: 0.12, glowAlpha: 0.1, openAmount: 0.18 },
    to: { developAmount: 1, frameDepth: 0.85, glowAlpha: 0.48, openAmount: 0.82 },
  };
}

export function photoDoorDevelopByDistance({ requiresFlag }) {
  return {
    type: "playerProximityVisual",
    requiresFlag,
    axis: "x",
    range: 430,
    near: 78,
    from: { alpha: 0.24, frameDepth: 0.18, glowAlpha: 0.08, openAmount: 0, innerSelfAlpha: 0 },
    to: { alpha: 1, frameDepth: 1, glowAlpha: 0.72, openAmount: 0.34, innerSelfAlpha: 0.34 },
  };
}

export function photoDoorRespondsToDistance() {
  return {
    type: "playerProximityVisual",
    axis: "x",
    range: 440,
    near: 90,
    from: { frameDepth: 0.08, glowAlpha: 0.18, openAmount: 0, innerSelfAlpha: 0 },
    to: { frameDepth: 0.82, glowAlpha: 0.68, openAmount: 0.24, innerSelfAlpha: 0.46 },
  };
}
