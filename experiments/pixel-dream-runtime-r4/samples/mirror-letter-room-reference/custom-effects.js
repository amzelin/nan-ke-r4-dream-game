export function mirrorLetterAppearsByDistance({ requiresFlag }) {
  return {
    type: "playerProximityVisual",
    requiresFlag,
    axis: "x",
    range: 360,
    near: 70,
    from: { alpha: 0.18, glowAlpha: 0, openAmount: 0 },
    to: { alpha: 1, glowAlpha: 0.6, openAmount: 0.35 },
  };
}

export function mirrorWakes(entityId) {
  return [
    {
      type: "visual",
      entityId,
      to: { glowAlpha: 0.64, openAmount: 0.38 },
      delay: 0,
      duration: 0.9,
    },
  ];
}

export function inkRainFalls({ floorId, rainId }) {
  return [
    {
      type: "visual",
      entityId: rainId,
      to: { alpha: 0.86, driftY: 1, speed: 52 },
      delay: 0.22,
      duration: 1.1,
    },
    {
      type: "visual",
      entityId: floorId,
      to: { alpha: 0.58 },
      delay: 0.72,
      duration: 0.9,
    },
  ];
}

export function corridorLampAnswers({ lampId, gateId, lightId }) {
  return [
    {
      type: "visual",
      entityId: lampId,
      to: { glowAlpha: 0.8 },
      delay: 0,
      duration: 0.6,
    },
    {
      type: "visual",
      entityId: lightId,
      to: { alpha: 0.72 },
      delay: 0.18,
      duration: 0.9,
    },
    {
      type: "visual",
      entityId: gateId,
      to: { glowAlpha: 0.62, openAmount: 1 },
      delay: 0.52,
      duration: 1,
    },
  ];
}
