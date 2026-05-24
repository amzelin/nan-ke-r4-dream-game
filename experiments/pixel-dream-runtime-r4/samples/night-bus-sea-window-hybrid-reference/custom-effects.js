export function routeMapSummonsBus({ busId, doorId, headlightId, mapGlowId, stepId }) {
  return [
    {
      type: "move",
      entityId: busId,
      to: { x: 650, y: 296, width: 456, height: 154 },
      delay: 0,
      duration: 2.1,
      ease: "inOutSine",
    },
    {
      type: "move",
      entityId: doorId,
      to: { x: 968, y: 316, width: 78, height: 124 },
      delay: 0,
      duration: 2.1,
      ease: "inOutSine",
    },
    {
      type: "move",
      entityId: stepId,
      to: { x: 958, y: 424, width: 104, height: 16 },
      delay: 0,
      duration: 2.1,
      ease: "inOutSine",
    },
    {
      type: "visual",
      entityId: headlightId,
      to: { alpha: 0.28 },
      delay: 0.18,
      duration: 1.2,
    },
    {
      type: "visual",
      entityId: mapGlowId,
      to: { alpha: 0.22 },
      delay: 0,
      duration: 1,
    },
    {
      type: "enableBody",
      entityId: stepId,
      at: 2.08,
    },
  ];
}

export function windowSeaWakesByDistance({ requiresFlag }) {
  return {
    type: "playerProximityVisual",
    requiresFlag,
    axis: "x",
    range: 430,
    near: 80,
    from: { alpha: 0.5, glowAlpha: 0.05 },
    to: { alpha: 0.9, glowAlpha: 0.34 },
  };
}

export function seaClimbsWindow({ seaId, frameId, moonId, sprayId, exitId, lampAId, lampBId, roadGlowId, topLightId }) {
  const changes = [
    {
      type: "move",
      entityId: seaId,
      to: { x: 492, y: 172, width: 562, height: 162 },
      delay: 0,
      duration: 2.05,
      ease: "inOutSine",
    },
    {
      type: "visual",
      entityId: frameId,
      to: { glowAlpha: 0.3, openAmount: 0.18 },
      delay: 0.05,
      duration: 1.4,
    },
    {
      type: "visual",
      entityId: moonId,
      to: { alpha: 0.78, glowAlpha: 0.45 },
      delay: 0.35,
      duration: 1.35,
    },
    {
      type: "visual",
      entityId: sprayId,
      to: { alpha: 0.5 },
      delay: 0.55,
      duration: 1.15,
    },
    {
      type: "visual",
      entityId: exitId,
      to: { glowAlpha: 0.25, openAmount: 0.45 },
      delay: 1.1,
      duration: 1.05,
    },
  ];

  if (lampAId) {
    changes.push({
      type: "visual",
      entityId: lampAId,
      to: { glowAlpha: 0.26, alpha: 0.85 },
      delay: 0.12,
      duration: 1.2,
    });
  }
  if (lampBId) {
    changes.push({
      type: "visual",
      entityId: lampBId,
      to: { glowAlpha: 0.18, alpha: 0.66 },
      delay: 0.3,
      duration: 1.2,
    });
  }
  if (roadGlowId) {
    changes.push({
      type: "visual",
      entityId: roadGlowId,
      to: { alpha: 0.22 },
      delay: 0.08,
      duration: 1.35,
    });
  }
  if (topLightId) {
    changes.push({
      type: "visual",
      entityId: topLightId,
      to: { alpha: 0.14 },
      delay: 0.16,
      duration: 1.45,
    });
  }

  return changes;
}

export function umbrellaBellStillness({ bellGlowId, roofId, dropsId, signId }) {
  return [
    {
      type: "visual",
      entityId: bellGlowId,
      to: { alpha: 0.28 },
      delay: 0,
      duration: 1.1,
    },
    {
      type: "move",
      entityId: roofId,
      to: { x: 150, y: 94, width: 890, height: 198 },
      delay: 0,
      duration: 1.05,
      ease: "inOutSine",
    },
    {
      type: "visual",
      entityId: dropsId,
      to: { alpha: 0.46 },
      delay: 0.22,
      duration: 0.9,
    },
    {
      type: "visual",
      entityId: signId,
      to: { glowAlpha: 0.24 },
      delay: 0.3,
      duration: 0.9,
    },
  ];
}
