import React from "react";
import { View } from "react-native";
import type {
  DreamEffectRenderContext,
  DreamObjectRenderContext,
  DreamRendererExtension,
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3Loop,
  v3Phase,
  v3Progress,
  v3Yoyo,
} from "../../pixel-dream-v3-motion";

const rgba = (hex: string | undefined, alpha: number) => {
  const clean = (hex ?? "#ffffff").replace("#", "");
  const value =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = Number.parseInt(value, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const rectStyle = (
  left: number,
  top: number,
  width: number,
  height: number,
  extras?: Record<string, unknown>,
) => ({
  position: "absolute" as const,
  left,
  top,
  width,
  height,
  ...(extras ?? {}),
});

const renderPaintingInterior = (
  context: DreamObjectRenderContext,
  frameX: number,
  frameY: number,
  frameWidth: number,
  frameHeight: number,
) => {
  const loop = v3Loop({ now: context.now }, 2600);
  const shimmer = v3EaseInOut(v3Yoyo(loop));
  const dripShift = Math.sin((context.now + frameX * 9) / 420) * 3;
  return (
    <View
      style={rectStyle(frameX, frameY, frameWidth, frameHeight, {
        overflow: "hidden",
        borderRadius: 6,
        borderWidth: 4,
        borderColor: "#5b4e43",
        backgroundColor: "#1f2942",
      })}
    >
      <View
        style={rectStyle(12, 10, frameWidth - 24, frameHeight - 20, {
          backgroundColor: "#28385d",
        })}
      />
      <View
        style={rectStyle(frameWidth * 0.28, 10, frameWidth * 0.44, frameHeight - 20, {
          backgroundColor: rgba("#89b8ff", 0.18 + shimmer * 0.08),
        })}
      />
      <View
        style={rectStyle(frameWidth * 0.37, 6, frameWidth * 0.26, frameHeight - 12, {
          borderLeftWidth: 2,
          borderRightWidth: 2,
          borderColor: rgba("#bfdcff", 0.34),
        })}
      />
      <View
        style={rectStyle(frameWidth * 0.42, frameHeight * 0.08, frameWidth * 0.16, frameHeight * 0.64, {
          backgroundColor: rgba("#4f79ff", 0.24),
          transform: [{ perspective: 500 }, { scaleX: 0.72 }],
        })}
      />
      <View
        style={rectStyle(frameWidth * 0.44, frameHeight * 0.12, frameWidth * 0.12, frameHeight * 0.52, {
          backgroundColor: rgba("#d8ecff", 0.12),
        })}
      />
      {Array.from({ length: 4 }).map((_, index) => {
        const left = 30 + index * 22;
        const height = 22 + ((index * 17) % 30);
        return (
          <View key={`drip-${index}`}>
            <View
              style={rectStyle(left, frameHeight - 34, 6, height, {
                backgroundColor: rgba(index % 2 === 0 ? "#6a7dff" : "#ef6f8b", 0.78),
                borderRadius: 3,
                transform: [{ translateY: dripShift + index * 2 }],
              })}
            />
            <View
              style={rectStyle(left - 3, frameHeight - 14 + height * 0.35, 12, 12, {
                backgroundColor: rgba(index % 2 === 0 ? "#6a7dff" : "#ef6f8b", 0.85),
                borderRadius: 999,
                transform: [{ translateY: dripShift + index * 2 }],
              })}
            />
          </View>
        );
      })}
    </View>
  );
};

const renderClassroomScene = (context: DreamObjectRenderContext) => {
  const { object, palette, scale, activeFlags, now } = context;
  const extend = v3Progress(
    { activeFlags, now },
    "painting_corridor_extended",
    { durationMs: 2200 },
  );
  const easedExtend = v3EaseInOut(extend);
  const breath = v3EaseInOut(v3Yoyo(v3Loop({ now }, 3600)));
  const wrapper = context.helpers.rect(
    object.y,
    object.x,
    object.width,
    object.height,
    scale,
  );

  const stripTop = 255;
  const stripLeft = 560;
  const stripWidth = 225;
  const stripHeight = 160;
  const visibleHeight = stripHeight * easedExtend;
  const interiorGlow = 0.16 + breath * 0.08;

  return (
    <View style={wrapper}>
      <View
        style={rectStyle(0, 0, object.width, object.height, {
          backgroundColor: "#202738",
        })}
      />
      <View
        style={rectStyle(0, 56, 960, 290, {
          backgroundColor: rgba("#283046", 0.58),
        })}
      />
      <View
        style={rectStyle(72, 116, 178, 126, {
          backgroundColor: rgba("#9bb0d0", 0.1 + breath * 0.05),
          borderWidth: 1,
          borderColor: rgba("#c6d8ef", 0.1),
        })}
      />
      <View
        style={rectStyle(0, 408, 960, 132, {
          backgroundColor: "#5f5059",
        })}
      />
      <View
        style={rectStyle(0, 416, 960, 18, {
          backgroundColor: "#7a6871",
        })}
      />

      <View
        style={rectStyle(120, 298, 220, 112, {
          backgroundColor: "#2d2b33",
          borderRadius: 8,
        })}
      />
      {[0, 1, 2].map((desk) => (
        <View key={`desk-${desk}`}>
          <View
            style={rectStyle(138 + desk * 66, 318 - (desk % 2) * 10, 52, 14, {
              backgroundColor: "#685861",
              borderRadius: 4,
            })}
          />
          <View
            style={rectStyle(142 + desk * 66, 330 - (desk % 2) * 10, 6, 50, {
              backgroundColor: "#4b4047",
            })}
          />
          <View
            style={rectStyle(180 + desk * 66, 330 - (desk % 2) * 10, 6, 50, {
              backgroundColor: "#4b4047",
            })}
          />
        </View>
      ))}

      <View
        style={rectStyle(606, 112, 144, 196, {
          backgroundColor: rgba("#3e3337", 0.4),
          borderRadius: 8,
        })}
      />
      {renderPaintingInterior(context, 612, 118, 132, 184)}

      <View
        style={rectStyle(758, 132, 62, 154, {
          borderWidth: 4,
          borderColor: "#6b5d54",
          backgroundColor: "#6d879f",
        })}
      />
      <View
        style={rectStyle(764, 138, 50, 142, {
          backgroundColor: rgba("#c58ca1", 0.28),
        })}
      />
      <View
        style={rectStyle(832, 138, 62, 154, {
          borderWidth: 4,
          borderColor: "#6b5d54",
          backgroundColor: "#74845d",
        })}
      />
      <View
        style={rectStyle(838, 144, 50, 142, {
          backgroundColor: rgba("#d3b78c", 0.24),
        })}
      />

      {extend > 0.001 ? (
        <View
          style={rectStyle(stripLeft, stripTop, stripWidth, stripHeight, {
            overflow: "hidden",
          })}
        >
          <View
            style={rectStyle(0, stripHeight - visibleHeight, stripWidth, visibleHeight, {
              backgroundColor: rgba("#5f82ff", 0.35),
            })}
          />
          <View
            style={rectStyle(22, stripHeight - visibleHeight + 8, stripWidth - 44, Math.max(0, visibleHeight - 14), {
              backgroundColor: rgba("#9ad8ff", 0.16 + interiorGlow),
              borderLeftWidth: 2,
              borderRightWidth: 2,
              borderColor: rgba("#dff2ff", 0.28),
              transform: [{ skewX: "-22deg" }],
            })}
          />
          <View
            style={rectStyle(42, stripHeight - visibleHeight + 22, stripWidth - 96, Math.max(0, visibleHeight - 38), {
              backgroundColor: rgba("#ef6f8b", 0.12),
              transform: [{ skewX: "-22deg" }],
            })}
          />
        </View>
      ) : null}
    </View>
  );
};

const renderCorridorScene = (context: DreamObjectRenderContext) => {
  const { object, palette, scale, activeFlags, now } = context;
  const loop = v3Loop({ now }, 4200);
  const wash = v3EaseInOut(v3Yoyo(loop));
  const opened = v3Progress({ activeFlags, now }, "tiny_door_opened", {
    durationMs: 2400,
  });
  const wrapper = context.helpers.rect(
    object.y,
    object.x,
    object.width,
    object.height,
    scale,
  );
  const lightRecede = v3EaseInOut(opened);
  const crackWidth = 12 - lightRecede * 7;

  return (
    <View style={wrapper}>
      <View
        style={rectStyle(0, 0, object.width, object.height, {
          backgroundColor: "#edf1f2",
        })}
      />
      <View
        style={rectStyle(0, 82, 250, 326, {
          backgroundColor: rgba("#ece8ea", 0.95),
        })}
      />
      <View
        style={rectStyle(1030, 82, 250, 326, {
          backgroundColor: rgba("#e7e2e6", 0.98),
        })}
      />
      <View
        style={rectStyle(194, 112, 892, 212, {
          backgroundColor: rgba("#f6f0f2", 0.5 + wash * 0.08),
          borderTopWidth: 2,
          borderBottomWidth: 2,
          borderColor: rgba("#d9d1d6", 0.55),
        })}
      />
      <View
        style={rectStyle(64, 376, 1120, 96, {
          backgroundColor: "#98a5b1",
        })}
      />
      <View
        style={rectStyle(64, 384, 1120, 48, {
          backgroundColor: rgba("#758cff", 0.16),
        })}
      />
      {Array.from({ length: 16 }).map((_, index) => {
        const x = 90 + index * 66;
        const width = 28 + (index % 3) * 8;
        return (
          <View
            key={`sheen-${index}`}
            style={rectStyle(x, 392, width, 26, {
              backgroundColor: rgba(index % 2 === 0 ? "#ffffff" : "#ff8e7b", 0.08),
              borderRadius: 999,
              transform: [{ skewX: "-25deg" }],
            })}
          />
        );
      })}

      <View
        style={rectStyle(1098, 236, 70, 152, {
          backgroundColor: "#c8c4c7",
          borderWidth: 2,
          borderColor: "#8e8b90",
          borderRadius: 8,
        })}
      />
      <View
        style={rectStyle(1102, 238, 64, 148, {
          overflow: "hidden",
          borderRadius: 6,
          backgroundColor: rgba("#efe7dd", 0.4),
        })}
      >
        <View
          style={rectStyle(30 + lightRecede * 10, 18 + lightRecede * 20, Math.max(3, crackWidth), 108 - lightRecede * 58, {
            backgroundColor: rgba("#ffd6a0", 0.8),
            borderRadius: 999,
          })}
        />
        <View
          style={rectStyle(26 + lightRecede * 12, 14 + lightRecede * 18, 18 - lightRecede * 7, 118 - lightRecede * 52, {
            backgroundColor: rgba("#fff1d4", 0.34),
            borderRadius: 999,
          })}
        />
      </View>
      {opened > 0.001 ? (
        <View
          style={rectStyle(1104, 240, 26, 144, {
            backgroundColor: rgba("#e9e3df", 0.92),
            borderRightWidth: 2,
            borderColor: rgba("#8f8c93", 0.65),
            transform: [{ translateX: -18 * lightRecede }, { rotateY: `${lightRecede * 42}deg` }],
          })}
        />
      ) : null}
    </View>
  );
};

const renderPlaygroundScene = (context: DreamObjectRenderContext) => {
  const { object, scale, activeFlags, now } = context;
  const dripped = v3Progress({ activeFlags, now }, "brush_dripped", {
    durationMs: 2200,
  });
  const skyLoop = v3Loop({ now }, 5200);
  const skyShift = v3EaseInOut(v3Yoyo(skyLoop));
  const tremble = dripped > 0 ? Math.sin(now / 90) * 1.5 * (1 - Math.min(dripped, 1)) : 0;
  const wrapper = context.helpers.rect(
    object.y,
    object.x,
    object.width,
    object.height,
    scale,
  );

  return (
    <View style={wrapper}>
      <View
        style={rectStyle(0, 0, object.width, object.height, {
          backgroundColor: "#eef5f4",
        })}
      />
      <View
        style={rectStyle(0, 46, 1200, 142, {
          backgroundColor: rgba("#dcebf2", 0.86),
          transform: [{ translateX: -16 + skyShift * 20 }],
        })}
      />
      <View
        style={rectStyle(40, 148, 1080, 124, {
          backgroundColor: rgba("#eff6f6", 0.76),
          transform: [{ translateX: 12 - skyShift * 18 }],
        })}
      />
      <View
        style={rectStyle(0, 410, 1200, 130, {
          backgroundColor: "#cad1d1",
        })}
      />
      <View
        style={rectStyle(0, 416, 1200, 20, {
          backgroundColor: "#b7c0bf",
        })}
      />
      <View
        style={rectStyle(938 + tremble, 194 + tremble * 0.4, 90, 124, {
          backgroundColor: rgba("#dad5d5", 0.85),
          borderRadius: 4,
          borderWidth: 2,
          borderColor: "#8d8b8f",
        })}
      />
      <View
        style={rectStyle(944 + tremble, 202 + tremble * 0.4, 78, 112, {
          overflow: "hidden",
          borderRadius: 4,
          borderWidth: 3,
          borderColor: "#6e5e55",
          backgroundColor: "#f0e8dc",
        })}
      >
        <View
          style={rectStyle(10, 14, 58, 82, {
            backgroundColor: rgba("#ffe6b5", 0.25 + dripped * 0.1),
          })}
        />
        <View
          style={rectStyle(24, 18, 30, 68, {
            backgroundColor: rgba("#6f8cff", 0.18),
            transform: [{ scaleX: 0.7 }],
          })}
        />
        <View
          style={rectStyle(22, 82, 34, 12, {
            backgroundColor: rgba("#8f6c74", 0.4),
            borderRadius: 999,
          })}
        />
      </View>
    </View>
  );
};

const renderGiantBrush = (context: DreamObjectRenderContext) => {
  const { object, scale, activeFlags, now } = context;
  const drip = v3Progress({ activeFlags, now }, "brush_dripped", {
    durationMs: 2200,
  });
  const idle = v3EaseInOut(v3Yoyo(v3Loop({ now }, 4200)));
  const wrapper = context.helpers.rect(
    object.y,
    object.x,
    object.width,
    object.height,
    scale,
  );
  const dropGather = Math.min(1, drip * 1.4);
  const dropFall = Math.max(0, (drip - 0.55) / 0.45);

  return (
    <View style={wrapper}>
      <View
        style={rectStyle(72, 0, 26, 248, {
          backgroundColor: "#8a6b4f",
          borderRadius: 14,
          transform: [{ rotate: "7deg" }, { translateY: idle * 3 }],
        })}
      />
      <View
        style={rectStyle(58, 220, 54, 44, {
          backgroundColor: "#c7ae8b",
          borderRadius: 10,
          transform: [{ rotate: "7deg" }, { translateY: idle * 3 }],
        })}
      />
      <View
        style={rectStyle(40, 250, 86, 84, {
          backgroundColor: "#57443f",
          borderBottomLeftRadius: 40,
          borderBottomRightRadius: 40,
          borderTopLeftRadius: 18,
          borderTopRightRadius: 18,
          transform: [{ rotate: "7deg" }, { translateY: idle * 3 }],
        })}
      />
      <View
        style={rectStyle(48, 266, 70, 64, {
          backgroundColor: "#efe8d6",
          borderBottomLeftRadius: 34,
          borderBottomRightRadius: 34,
          borderTopLeftRadius: 14,
          borderTopRightRadius: 14,
          transform: [{ rotate: "7deg" }, { translateY: idle * 3 }],
        })}
      />
      <View
        style={rectStyle(69, 298 + idle * 3 + dropFall * 88, 24 + dropGather * 8, 22 + dropGather * 18, {
          backgroundColor: rgba("#4f79ff", 0.86),
          borderRadius: 999,
        })}
      />
    </View>
  );
};

const renderPaintDrips = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now } = context;
  const progress = v3Progress({ activeFlags, now }, effect.triggerFlag, {
    durationMs: effect.durationMs ?? 2400,
  });
  const wrapper = context.helpers.rect(
    effect.y,
    effect.x,
    effect.width,
    effect.height,
    scale,
  );
  const count = Math.max(1, effect.count ?? 5);

  return (
    <View style={wrapper} pointerEvents="none">
      {Array.from({ length: count }).map((_, index) => {
        const lane = count === 1 ? 0.5 : index / Math.max(1, count - 1);
        const left = lane * (effect.width - 16);
        const localPhase = Math.max(0, progress * 1.22 - index * 0.08);
        const stemHeight =
          18 + ((effect.height * 0.42 + index * 9) % Math.max(24, effect.height * 0.55));
        const dropTravel = localPhase > 0.55 ? (localPhase - 0.55) / 0.45 : 0;
        const color = index % 2 === 0 ? effect.color : effect.secondaryColor || effect.color;

        return (
          <View key={`paint-drip-${index}`}>
            <View
              style={rectStyle(left + 4, 0, 6, stemHeight, {
                backgroundColor: rgba(color, 0.72),
                borderRadius: 6,
              })}
            />
            <View
              style={rectStyle(left, stemHeight - 2 + dropTravel * (effect.height - stemHeight - 16), 14, 16, {
                backgroundColor: rgba(color, 0.88),
                borderRadius: 999,
              })}
            />
          </View>
        );
      })}
    </View>
  );
};

const renderCorridorExtension = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now } = context;
  const progress = v3EaseInOut(
    v3Progress({ activeFlags, now }, effect.triggerFlag, {
      durationMs: effect.durationMs ?? 2200,
    }),
  );
  const wrapper = context.helpers.rect(
    effect.y,
    effect.x,
    effect.width,
    effect.height,
    scale,
  );
  const height = effect.height * progress;

  return (
    <View style={wrapper} pointerEvents="none">
      <View
        style={rectStyle(40, effect.height - height, effect.width - 70, height, {
          backgroundColor: rgba(effect.color, 0.16),
          borderLeftWidth: 4,
          borderRightWidth: 4,
          borderColor: rgba(effect.secondaryColor || effect.color, 0.22),
          transform: [{ skewX: "-20deg" }],
        })}
      />
      <View
        style={rectStyle(68, effect.height - height + 10, effect.width - 124, Math.max(0, height - 18), {
          backgroundColor: rgba(effect.secondaryColor || effect.color, 0.12),
          transform: [{ skewX: "-20deg" }],
        })}
      />
    </View>
  );
};

const renderWetFootprints = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now } = context;
  const progress = v3Progress({ activeFlags, now }, effect.triggerFlag, {
    durationMs: effect.durationMs ?? 2600,
  });
  const wrapper = context.helpers.rect(
    effect.y,
    effect.x,
    effect.width,
    effect.height,
    scale,
  );
  const count = Math.max(6, effect.count ?? 12);

  return (
    <View style={wrapper} pointerEvents="none">
      {Array.from({ length: count }).map((_, index) => {
        const lane = index / count;
        const reveal = progress * 1.25 - lane * 0.7;
        if (reveal <= 0) return null;
        const left = lane * (effect.width - 34);
        const top = 8 + ((index % 3) * 16);
        const color = index % 2 === 0 ? effect.color : effect.secondaryColor || effect.color;
        return (
          <View key={`footprint-${index}`}>
            <View
              style={rectStyle(left, top, 14, 24, {
                backgroundColor: rgba(color, 0.2 + Math.min(0.45, reveal * 0.3)),
                borderRadius: 999,
                transform: [{ rotate: `${-18 + (index % 2) * 36}deg` }],
              })}
            />
            <View
              style={rectStyle(left + 12, top + 12, 11, 20, {
                backgroundColor: rgba(color, 0.15 + Math.min(0.4, reveal * 0.26)),
                borderRadius: 999,
                transform: [{ rotate: `${10 - (index % 2) * 30}deg` }],
              })}
            />
          </View>
        );
      })}
    </View>
  );
};

const renderRecedingLight = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now } = context;
  const progress = v3EaseInOut(
    v3Progress({ activeFlags, now }, effect.triggerFlag, {
      durationMs: effect.durationMs ?? 2400,
    }),
  );
  const wrapper = context.helpers.rect(
    effect.y,
    effect.x,
    effect.width,
    effect.height,
    scale,
  );
  const innerWidth = Math.max(3, effect.width * (0.42 - progress * 0.26));
  const innerHeight = Math.max(28, effect.height * (0.8 - progress * 0.38));
  const offsetX = effect.width * (0.28 + progress * 0.22);
  const offsetY = effect.height * (0.1 + progress * 0.16);

  return (
    <View style={wrapper} pointerEvents="none">
      <View
        style={rectStyle(0, 0, effect.width, effect.height, {
          overflow: "hidden",
          borderRadius: 6,
        })}
      >
        <View
          style={rectStyle(offsetX, offsetY, innerWidth, innerHeight, {
            backgroundColor: rgba(effect.color, 0.7),
            borderRadius: 999,
          })}
        />
        <View
          style={rectStyle(offsetX - 6, Math.max(0, offsetY - 6), innerWidth + 10, innerHeight + 12, {
            borderWidth: 2,
            borderColor: rgba(effect.secondaryColor || effect.color, 0.45),
            borderRadius: 999,
          })}
        />
      </View>
    </View>
  );
};

const renderWashedSky = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now } = context;
  const base = v3Progress({ activeFlags, now }, effect.triggerFlag, {
    durationMs: effect.durationMs ?? 3200,
  });
  const loop = v3Loop({ now }, 4800);
  const sway = v3EaseInOut(v3Yoyo(loop));
  const wrapper = context.helpers.rect(
    effect.y,
    effect.x,
    effect.width,
    effect.height,
    scale,
  );
  const count = Math.max(3, effect.count ?? 6);

  return (
    <View style={wrapper} pointerEvents="none">
      {Array.from({ length: count }).map((_, index) => {
        const bandHeight = 24 + (index % 3) * 12;
        const top = 12 + index * ((effect.height - 24) / count);
        const shift = (index % 2 === 0 ? -1 : 1) * (8 + sway * 18) * (0.4 + base * 0.6);
        return (
          <View
            key={`sky-band-${index}`}
            style={rectStyle(shift, top, effect.width * 0.94, bandHeight, {
              backgroundColor: rgba(index % 2 === 0 ? effect.color : effect.secondaryColor || effect.color, 0.16 + base * 0.1),
              borderRadius: 999,
            })}
          />
        );
      })}
    </View>
  );
};

const renderFrameTremble = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now } = context;
  const progress = v3Progress({ activeFlags, now }, effect.triggerFlag, {
    durationMs: effect.durationMs ?? 1800,
  });
  const phase = 1 - Math.min(1, progress);
  const shakeX = Math.sin(now / 58) * 2.2 * phase;
  const shakeY = Math.cos(now / 72) * 1.6 * phase;
  const wrapper = context.helpers.rect(
    effect.y + shakeY,
    effect.x + shakeX,
    effect.width,
    effect.height,
    scale,
  );

  return (
    <View style={wrapper} pointerEvents="none">
      <View
        style={rectStyle(0, 0, effect.width, effect.height, {
          borderWidth: 3,
          borderColor: rgba(effect.color, 0.7),
          borderRadius: 6,
        })}
      />
      <View
        style={rectStyle(4, 4, effect.width - 8, effect.height - 8, {
          borderWidth: 2,
          borderColor: rgba(effect.secondaryColor || effect.color, 0.4),
          borderRadius: 4,
        })}
      />
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "paint-corridor-playground-v3-responses-test-lab",
  gameId: "paint-corridor-playground-v3-responses-test-lab",
  needsContinuousClock: true,
  objectSprites: {
    v3_scene_art_classroom: renderClassroomScene,
    v3_scene_paint_corridor: renderCorridorScene,
    v3_scene_playground_wash: renderPlaygroundScene,
    v3_giant_brush: renderGiantBrush,
  },
  effectTypes: {
    "paint-drips": renderPaintDrips,
    "corridor-extends-from-painting": renderCorridorExtension,
    "wet-footprints": renderWetFootprints,
    "classroom-light-recedes": renderRecedingLight,
    "washed-sky": renderWashedSky,
    "frame-tremble": renderFrameTremble,
  },
  getActionLabel: (object) => {
    switch (object.id) {
      case "wet-painting-frame-hotspot":
        return "触碰画框";
      case "footprint-memory-hotspot":
        return "踩进湿颜料";
      case "tiny-door":
        return "靠近小门";
      case "far-door-painting":
        return "回头看小画";
      default:
        return undefined;
    }
  },
};
