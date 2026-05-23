import React from "react";
import { View } from "react-native";
import type {
  DreamRendererExtension,
  DreamObjectRenderContext,
  DreamEffectRenderContext,
} from "../../dream-renderer-extension";
import { v3Loop, v3Progress, v3Yoyo, v3EaseInOut, v3EaseOut } from "../../pixel-dream-v3-motion";

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const hasFlag = (activeFlags: Record<string, number>, flag: string) =>
  typeof activeFlags[flag] === "number";

const getAnchors = (
  context: DreamObjectRenderContext,
): Array<{ id: string; x: number; y: number; width: number; height: number }> =>
  ((context.level as {
    geometryAnchors?: Array<{ id: string; x: number; y: number; width: number; height: number }>;
  }).geometryAnchors ?? []);

const getWalkableZones = (
  context: DreamObjectRenderContext,
): Array<{
  id: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  endY?: number;
  enableDelayMs?: number;
  visibleWhenFlag?: string;
}> =>
  (context.level.walkableZones ?? []) as Array<{
    id: string;
    x: number;
    y: number;
    width: number;
    height?: number;
    endY?: number;
    enableDelayMs?: number;
    visibleWhenFlag?: string;
  }>;

const findAnchor = (context: DreamObjectRenderContext, id: string) =>
  getAnchors(context).find((anchor) => anchor.id === id);

const relAnchor = (context: DreamObjectRenderContext, id: string) => {
  const anchor = findAnchor(context, id);
  if (!anchor) {
    return undefined;
  }
  return {
    left: anchor.x - context.object.x,
    top: anchor.y - context.object.y,
    width: anchor.width,
    height: anchor.height,
  };
};

const sceneWrapperStyle = (context: DreamObjectRenderContext) => [
  { position: "absolute" as const },
  context.helpers.rect(
    context.object.y,
    context.object.x,
    context.object.width,
    context.object.height,
    context.scale,
  ),
];

const absolute = (left: number, top: number, width: number, height: number, scale: number) => ({
  position: "absolute" as const,
  left: left * scale,
  top: top * scale,
  width: width * scale,
  height: height * scale,
});

const LobbySystem = (context: DreamObjectRenderContext) => {
  const { palette, scale, object, activeFlags, now } = context;
  const poster = relAnchor(context, "poster-frame");
  const curtain = relAnchor(context, "curtain-door");
  const ticketHotspot = relAnchor(context, "ticket-hotspot");
  const ticketTaken = hasFlag(activeFlags, "wet_ticket_taken");
  const curtainOpen = ticketTaken
    ? v3EaseOut(v3Progress({ activeFlags, now }, "wet_ticket_taken", { durationMs: 900 }))
    : 0;
  const ticketIdle = v3Yoyo(v3Loop({ now }, 2600));
  const ticketSlide = ticketTaken ? 0 : 10 + ticketIdle * 16;

  return (
    <View style={sceneWrapperStyle(context)}>
      <View
        style={[
          absolute(0, 0, object.width, object.height, scale),
          { backgroundColor: palette.far, overflow: "hidden" },
        ]}
      />
      <View style={[absolute(0, 0, object.width, 76, scale), { backgroundColor: "#181522" }]} />
      <View style={[absolute(24, 26, 252, 44, scale), { backgroundColor: "#2f1f36", borderWidth: 2 * scale, borderColor: palette.shadow }]}>
        <View style={[absolute(8, 7, 236, 8, scale), { backgroundColor: palette.accent, opacity: 0.95 }]} />
        <View style={[absolute(18, 22, 156, 8, scale), { backgroundColor: "#ffd6e5", opacity: 0.8 }]} />
        <View style={[absolute(178, 20, 34, 12, scale), { backgroundColor: palette.glow, opacity: 0.7 }]} />
      </View>

      <View style={[absolute(36, 86, 182, 220, scale), { backgroundColor: "#121019", borderWidth: 2 * scale, borderColor: "#544055" }]} />
      <View style={[absolute(56, 106, 142, 164, scale), { backgroundColor: "#1b1d2b" }]} />
      <View style={[absolute(46, 274, 162, 20, scale), { backgroundColor: "#0d0c13", opacity: 0.65 }]} />

      <View style={[absolute(248, 112, 206, 194, scale), { backgroundColor: "#2c2230", borderWidth: 2 * scale, borderColor: "#5d4553" }]} />
      <View style={[absolute(316, 146, 92, 68, scale), { backgroundColor: "#0b0b10", borderWidth: 2 * scale, borderColor: "#82656d" }]} />
      <View style={[absolute(300, 220, 124, 16, scale), { backgroundColor: "#43323b" }]} />
      <View style={[absolute(324 + ticketSlide, 190, 42, 14, scale), { backgroundColor: "#e6dcc7", borderWidth: 1 * scale, borderColor: "#9f927a", opacity: ticketTaken ? 0 : 0.95 }]} />
      <View style={[absolute(324 + ticketSlide, 202, 42, 2, scale), { backgroundColor: palette.glow, opacity: ticketTaken ? 0 : 0.35 }]} />

      {poster ? (
        <View style={[absolute(poster.left, poster.top, poster.width, poster.height, scale), { backgroundColor: "#3f2a38", borderWidth: 2 * scale, borderColor: "#8e6874", overflow: "hidden" }]}>
          <View style={[absolute(10, 12, poster.width - 20, poster.height - 24, scale), { backgroundColor: "#5a3d4d" }]} />
          <View style={[absolute(24, 26, 46, 56, scale), { backgroundColor: "#f0ddcf", borderRadius: 18 * scale }]} />
          <View style={[absolute(18, 16, 58, 22, scale), { backgroundColor: "#2b1e28", borderRadius: 14 * scale }]} />
          <View style={[absolute(28, 52, 8, 3, scale), { backgroundColor: "#2f2329" }]} />
          <View style={[absolute(50, 52, 8, 3, scale), { backgroundColor: "#2f2329" }]} />
          <View style={[absolute(31, 72, 24, 4, scale), { backgroundColor: "#aa6d77" }]} />
          <View style={[absolute(12, 106, 72, 22, scale), { backgroundColor: palette.accent, opacity: 0.25 }]} />
        </View>
      ) : null}

      <View style={[absolute(458, 116, 252, 204, scale), { backgroundColor: "#241d28" }]} />
      <View style={[absolute(468, 126, 232, 184, scale), { backgroundColor: "#1b1620" }]} />
      <View style={[absolute(516, 138, 150, 152, scale), { backgroundColor: "#221a24" }]} />
      <View style={[absolute(572, 160, 14, 116, scale), { backgroundColor: "#2d2431" }]} />

      {curtain ? (
        <>
          <View style={[absolute(curtain.left, curtain.top, curtain.width, curtain.height, scale), { backgroundColor: "#140f17", overflow: "hidden", borderWidth: 2 * scale, borderColor: "#6b4f58" }]}>
            <View style={[absolute(0, 0, curtain.width, curtain.height, scale), { backgroundColor: "#111018" }]} />
            <View style={[absolute(0, 0, 12, curtain.height, scale), { backgroundColor: "#3b2a31" }]} />
            <View style={[absolute(curtain.width - 12, 0, 12, curtain.height, scale), { backgroundColor: "#3b2a31" }]} />
            <View
              style={[
                absolute(0, -curtain.height * curtainOpen, curtain.width, curtain.height, scale),
                { backgroundColor: "#672b35" },
              ]}
            />
            <View
              style={[
                absolute(14, -curtain.height * curtainOpen + 10, curtain.width - 28, curtain.height - 20, scale),
                { backgroundColor: "#8d3947", opacity: 0.45 },
              ]}
            />
            <View
              style={[
                absolute(0, 0, curtain.width, 14, scale),
                { backgroundColor: "#b78d55", opacity: curtainOpen > 0.05 ? 0.75 : 0.35 },
              ]}
            />
          </View>
          <View style={[absolute(curtain.left + 8, curtain.top + curtain.height - 10, curtain.width - 16, 10, scale), { backgroundColor: palette.shadow, opacity: 0.6 * (1 - curtainOpen) }]} />
        </>
      ) : null}

      {ticketHotspot && !ticketTaken ? (
        <View style={[absolute(ticketHotspot.left + 10, ticketHotspot.top + 22, ticketHotspot.width - 24, 4, scale), { backgroundColor: palette.glow, opacity: 0.18 }]} />
      ) : null}

      <View style={[absolute(0, object.height - 44, object.width, 44, scale), { backgroundColor: "#171319" }]} />
      <View style={[absolute(0, object.height - 28, object.width, 10, scale), { backgroundColor: "#2c2329" }]} />
      <View style={[absolute(84, object.height - 22, 262, 6, scale), { backgroundColor: palette.glow, opacity: 0.12 }]} />
      <View style={[absolute(262, object.height - 16, 240, 4, scale), { backgroundColor: palette.accent, opacity: 0.1 }]} />
    </View>
  );
};

const HallSystem = (context: DreamObjectRenderContext) => {
  const { palette, scale, object, activeFlags, now } = context;
  const screen = relAnchor(context, "screen-frame");
  const beamPath = relAnchor(context, "beam-path");
  const fogZone = getWalkableZones(context).find((zone) => zone.id === "fog-corridor-walk");
  const fogProgress = hasFlag(activeFlags, "approach_screen_zone")
    ? v3EaseOut(v3Progress({ activeFlags, now }, "approach_screen_zone", { durationMs: 1400 }))
    : 0;

  return (
    <View style={sceneWrapperStyle(context)}>
      <View
        style={[
          absolute(0, 0, object.width, object.height, scale),
          { backgroundColor: "#141621", overflow: "hidden" },
        ]}
      />
      <View style={[absolute(0, 0, object.width, 62, scale), { backgroundColor: "#10111a" }]} />
      <View style={[absolute(0, object.height - 52, object.width, 52, scale), { backgroundColor: "#11141b" }]} />

      <View style={[absolute(40, 286, 588, 54, scale), { backgroundColor: "#1b1f2c" }]} />
      <View style={[absolute(80, 220, 384, 22, scale), { backgroundColor: "#161924", opacity: 0.55 }]} />
      <View style={[absolute(122, 238, 310, 16, scale), { backgroundColor: "#171a26", opacity: 0.4 }]} />

      <View
        style={[
          absolute(54, 226, 334, 132, scale),
          {
            borderLeftWidth: 2 * scale,
            borderRightWidth: 2 * scale,
            borderBottomWidth: 2 * scale,
            borderColor: "#2d3240",
          },
        ]}
      />
      <View style={[absolute(72, 332, 310, 8, scale), { backgroundColor: palette.shadow, opacity: 0.45 }]} />

      <View style={[absolute(80, 84, 46, 28, scale), { backgroundColor: "#313645" }]} />
      <View style={[absolute(112, 94, 12, 10, scale), { backgroundColor: "#5f6677" }]} />
      <View style={[absolute(116, 98, 330, 4, scale), { backgroundColor: "#dde8f7", opacity: 0.16 }]} />

      {beamPath ? (
        <>
          <View
            style={[
              absolute(beamPath.left, beamPath.top + 34, beamPath.width, 8 + fogProgress * 14, scale),
              { backgroundColor: "#f7fbff", opacity: 0.14 + fogProgress * 0.18 },
            ]}
          />
          <View
            style={[
              absolute(beamPath.left + 20, beamPath.top + 36 - fogProgress * 8, beamPath.width - 24, 4 + fogProgress * 34, scale),
              { backgroundColor: "#ffffff", opacity: 0.06 + fogProgress * 0.16 },
            ]}
          />
        </>
      ) : null}

      {fogZone && fogProgress > 0 ? (
        <View
          style={[
            absolute(fogZone.x - object.x, (fogZone.endY ?? fogZone.y) - object.y, fogZone.width, fogZone.y - (fogZone.endY ?? fogZone.y) + (fogZone.height ?? 0), scale),
            { overflow: "hidden" },
          ]}
        >
          {Array.from({ length: 8 }).map((_, index) => {
            const stripeY = index * 10;
            const inset = Math.max(0, 40 - index * 4);
            return (
              <View
                key={`fog-corridor-${index}`}
                style={[
                  absolute(inset, stripeY, fogZone.width - inset * 2, 12, scale),
                  {
                    backgroundColor: index % 2 === 0 ? palette.glow : "#ffffff",
                    opacity: (0.1 + (index / 8) * 0.16) * fogProgress,
                  },
                ]}
              />
            );
          })}
        </View>
      ) : null}

      {screen ? (
        <View
          style={[
            absolute(screen.left, screen.top, screen.width, screen.height, scale),
            {
              backgroundColor: "#dfe8f1",
              borderWidth: 3 * scale,
              borderColor: "#8793a6",
              overflow: "hidden",
            },
          ]}
        >
          <View style={[absolute(0, 0, screen.width, screen.height, scale), { backgroundColor: "#e7eef5" }]} />
          <View style={[absolute(8, 22, screen.width - 16, screen.height - 34, scale), { backgroundColor: "#a5b2c3" }]} />
          {Array.from({ length: 4 }).map((_, index) => (
            <View
              key={`screen-lamp-pole-${index}`}
              style={[
                absolute(24 + index * 34, 42 + index * 2, 3, 70 - index * 6, scale),
                { backgroundColor: "#59667a", opacity: 0.65 },
              ]}
            />
          ))}
          {Array.from({ length: 4 }).map((_, index) => (
            <View
              key={`screen-lamp-glow-${index}`}
              style={[
                absolute(16 + index * 34, 34 + index * 2, 18, 12, scale),
                {
                  backgroundColor: "#fff8dd",
                  borderRadius: 8 * scale,
                  opacity: 0.85,
                },
              ]}
            />
          ))}
          <View style={[absolute(0, screen.height - 56, screen.width, 56, scale), { backgroundColor: "#708197", opacity: 0.4 }]} />
          {fogProgress > 0 ? (
            <View style={[absolute(0, 0, screen.width, screen.height, scale), { backgroundColor: "#ffffff", opacity: 0.08 + fogProgress * 0.18 }]} />
          ) : null}
        </View>
      ) : null}

      <View style={[absolute(634, 92, 214, 214, scale), { borderWidth: 3 * scale, borderColor: "#4a5260", opacity: 0.45 }]} />
      <View style={[absolute(666, 300, 186, 16, scale), { backgroundColor: palette.shadow, opacity: 0.45 }]} />
    </View>
  );
};

const PlatformSystem = (context: DreamObjectRenderContext) => {
  const { palette, scale, object, activeFlags, now } = context;
  const curtain = relAnchor(context, "platform-entry-curtain");
  const board = relAnchor(context, "look-back-board");
  const lookedBack = hasFlag(activeFlags, "look_back_platform");
  const boardReveal = lookedBack
    ? v3EaseInOut(v3Progress({ activeFlags, now }, "look_back_platform", { durationMs: 1200 }))
    : 0;

  return (
    <View style={sceneWrapperStyle(context)}>
      <View
        style={[
          absolute(0, 0, object.width, object.height, scale),
          { backgroundColor: "#19202c", overflow: "hidden" },
        ]}
      />
      <View style={[absolute(0, 0, object.width, 112, scale), { backgroundColor: "#121723" }]} />
      <View style={[absolute(290, 152, 786, 116, scale), { backgroundColor: "#2b3446", opacity: 0.32 }]} />
      <View style={[absolute(370, 204, 728, 96, scale), { backgroundColor: "#3b475c", opacity: 0.18 }]} />
      <View style={[absolute(480, 236, 590, 38, scale), { backgroundColor: "#dbe4ee", opacity: 0.08 }]} />

      <View style={[absolute(0, object.height - 56, object.width, 56, scale), { backgroundColor: "#1a2028" }]} />
      <View style={[absolute(18, object.height - 36, object.width - 36, 8, scale), { backgroundColor: "#68717e", opacity: 0.4 }]} />
      <View style={[absolute(18, object.height - 22, object.width - 36, 4, scale), { backgroundColor: "#f4f1dc", opacity: 0.16 }]} />

      {curtain ? (
        <View style={[absolute(curtain.left, curtain.top, curtain.width, curtain.height, scale), { backgroundColor: "#110d12", borderWidth: 2 * scale, borderColor: "#5a4049", overflow: "hidden" }]}>
          <View style={[absolute(0, 0, curtain.width, curtain.height, scale), { backgroundColor: "#762837" }]} />
          <View style={[absolute(14, 8, curtain.width - 28, curtain.height - 16, scale), { backgroundColor: "#a43a4d", opacity: 0.44 }]} />
          <View style={[absolute(0, 0, curtain.width, 12, scale), { backgroundColor: "#ba9155", opacity: 0.8 }]} />
        </View>
      ) : null}

      <View style={[absolute(214, 142, 26, 188, scale), { backgroundColor: "#2e3644" }]} />
      <View style={[absolute(230, 146, 8, 12, scale), { backgroundColor: "#f4f1dc", opacity: 0.85 }]} />
      <View style={[absolute(300, 150, 20, 180, scale), { backgroundColor: "#2a3140" }]} />
      <View style={[absolute(312, 154, 8, 12, scale), { backgroundColor: "#f4f1dc", opacity: 0.76 }]} />

      {board ? (
        <View
          style={[
            absolute(board.left, board.top, board.width, board.height, scale),
            {
              backgroundColor: lookedBack ? "#1f2c33" : "#232731",
              borderWidth: 3 * scale,
              borderColor: "#838d8f",
              overflow: "hidden",
            },
          ]}
        >
          {!lookedBack ? (
            <>
              <View style={[absolute(12, 16, board.width - 24, board.height - 32, scale), { backgroundColor: "#333946" }]} />
              <View style={[absolute(24, 32, board.width - 48, 10, scale), { backgroundColor: "#738099", opacity: 0.3 }]} />
            </>
          ) : (
            <>
              <View style={[absolute(10, 14, board.width - 20, board.height - 28, scale), { backgroundColor: "#162128" }]} />
              {Array.from({ length: 5 }).map((_, row) => (
                <View
                  key={`board-row-${row}`}
                  style={[
                    absolute(16, 18 + row * 18, board.width - 32, 1, scale),
                    { backgroundColor: "#4d6068", opacity: 0.45 + boardReveal * 0.3 },
                  ]}
                />
              ))}
              {Array.from({ length: 4 }).map((_, col) => (
                <View
                  key={`board-col-${col}`}
                  style={[
                    absolute(26 + col * 30, 18, 1, board.height - 36, scale),
                    { backgroundColor: "#3f525a", opacity: 0.28 + boardReveal * 0.18 },
                  ]}
                />
              ))}
              <View style={[absolute(24, 48, board.width - 48, 18, scale), { backgroundColor: "#f1efe6", opacity: 0.12 + boardReveal * 0.08 }]} />
              <View style={[absolute(34, 54, 16, 6, scale), { backgroundColor: "#f1efe6", opacity: boardReveal }]} />
              <View style={[absolute(56, 54, 10, 6, scale), { backgroundColor: "#f1efe6", opacity: boardReveal }]} />
              <View style={[absolute(72, 54, 18, 6, scale), { backgroundColor: "#f1efe6", opacity: boardReveal }]} />
              <View style={[absolute(98, 54, 12, 6, scale), { backgroundColor: "#f1efe6", opacity: boardReveal }]} />
            </>
          )}
        </View>
      ) : null}
    </View>
  );
};

const SeatWaveRows = (context: DreamObjectRenderContext) => {
  const { object, scale, now, palette } = context;
  const loop = v3Loop({ now }, 4200);

  return (
    <View style={sceneWrapperStyle(context)}>
      {Array.from({ length: 5 }).map((_, row) => {
        const phase = (loop + row * 0.14) % 1;
        const crest = Math.sin(phase * Math.PI * 2) * 7;
        const rowTop = 10 + row * 22 + crest;
        const seatCount = 6 - Math.floor(row / 2);
        const startLeft = row * 14;
        const seatWidth = 46;
        const gap = 12;

        return (
          <View key={`seat-row-${row}`} style={[absolute(startLeft, rowTop, object.width - startLeft * 2, 18, scale)]}>
            {Array.from({ length: seatCount }).map((__, seat) => (
              <View
                key={`seat-${row}-${seat}`}
                style={[
                  absolute(seat * (seatWidth + gap), 0, seatWidth, 18, scale),
                  {
                    backgroundColor: row % 2 === 0 ? "#4f5668" : "#61697c",
                    borderTopLeftRadius: 4 * scale,
                    borderTopRightRadius: 4 * scale,
                  },
                ]}
              >
                <View
                  style={[
                    absolute(6, 5, seatWidth - 12, 6, scale),
                    {
                      backgroundColor: palette.tileLight,
                      opacity: 0.18,
                    },
                  ]}
                />
              </View>
            ))}
          </View>
        );
      })}
      <View style={[absolute(0, object.height - 8, object.width, 8, scale), { backgroundColor: "#0a0b11", opacity: 0.35 }]} />
    </View>
  );
};

const TrainLightRow = (context: DreamObjectRenderContext) => {
  const { object, scale, now, palette } = context;
  const approach = v3Yoyo(v3Loop({ now }, 2800));
  const offsetX = 44 - approach * 40;
  const glowScale = 0.75 + approach * 0.45;

  return (
    <View style={sceneWrapperStyle(context)}>
      <View style={[absolute(0, 0, object.width, object.height, scale), { overflow: "hidden" }]}>
        {Array.from({ length: 6 }).map((_, index) => {
          const size = 14 + index * 2 + glowScale * 6;
          const left = offsetX + index * 28;
          const top = 28 + Math.abs(2 - index) * 2 - approach * 4;
          return (
            <React.Fragment key={`train-light-${index}`}>
              <View
                style={[
                  absolute(left - 8, top - 8, size + 16, size + 16, scale),
                  {
                    backgroundColor: palette.glow,
                    borderRadius: (size + 16) * scale,
                    opacity: 0.08 + approach * 0.08,
                  },
                ]}
              />
              <View
                style={[
                  absolute(left, top, size, size, scale),
                  {
                    backgroundColor: "#fff7d6",
                    borderRadius: size * scale,
                    opacity: 0.92,
                  },
                ]}
              />
            </React.Fragment>
          );
        })}
        <View style={[absolute(0, 50, object.width, 34, scale), { backgroundColor: "#dbe4ee", opacity: 0.05 + approach * 0.06 }]} />
      </View>
    </View>
  );
};

const NeonRainSheet = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const loop = v3Loop({ now: context.now }, 1800);
  const color = effect.color ?? context.palette.glow;
  const accent = effect.secondaryColor ?? context.palette.accent;
  const count = Math.max(16, effect.count ?? 36);

  return (
    <View style={[absolute(effect.x, effect.y, effect.width, effect.height, scale), { overflow: "hidden" }]}>
      {Array.from({ length: count }).map((_, index) => {
        const lane = index / count;
        const left = lane * effect.width;
        const travel = ((loop + lane * 0.77) % 1) * (effect.height + 30) - 30;
        const tint = index % 5 === 0 ? accent : color;
        return (
          <View
            key={`rain-${index}`}
            style={[
              absolute(left, travel, 2, 26, scale),
              {
                backgroundColor: tint,
                opacity: 0.28 + (index % 3) * 0.08,
                transform: [{ rotate: "18deg" }],
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const PosterBlink = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const loop = v3Loop({ now: context.now }, 2400);
  let blink = 0;
  if (loop > 0.62 && loop < 0.69) {
    blink = (loop - 0.62) / 0.07;
  } else if (loop >= 0.69 && loop < 0.76) {
    blink = 1 - (loop - 0.69) / 0.07;
  }
  blink = clamp01(blink);
  const lidColor = effect.color ?? context.palette.text;

  return (
    <View style={[absolute(effect.x, effect.y, effect.width, effect.height, scale), { overflow: "hidden" }]}>
      <View style={[absolute(2, 2, 11, 2 + blink * 6, scale), { backgroundColor: lidColor, opacity: 0.85 }]} />
      <View style={[absolute(effect.width - 13, 2, 11, 2 + blink * 6, scale), { backgroundColor: lidColor, opacity: 0.85 }]} />
    </View>
  );
};

const ProjectorFogBeam = (context: DreamEffectRenderContext) => {
  const { effect, scale, activeFlags, now, palette } = context;
  const progress = v3EaseOut(v3Progress({ activeFlags, now }, "approach_screen_zone", { durationMs: 1400 }));
  const primary = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? "#ffffff";

  return (
    <View style={[absolute(effect.x, effect.y, effect.width, effect.height, scale), { overflow: "hidden" }]}>
      {Array.from({ length: 10 }).map((_, index) => {
        const inset = Math.max(0, 30 - index * 3);
        const top = 34 - progress * 18 + index * 4;
        return (
          <View
            key={`beam-layer-${index}`}
            style={[
              absolute(inset, top, effect.width - inset * 2, 8 + progress * 10, scale),
              {
                backgroundColor: index % 2 === 0 ? primary : secondary,
                opacity: (0.06 + index * 0.012) * progress,
              },
            ]}
          />
        );
      })}
      <View
        style={[
          absolute(18, 20 - progress * 8, effect.width - 30, effect.height - 34, scale),
          {
            backgroundColor: secondary,
            opacity: 0.04 + progress * 0.08,
          },
        ]}
      />
    </View>
  );
};

const PlatformTrackFog = (context: DreamEffectRenderContext) => {
  const { effect, scale } = context;
  const loop = v3Loop({ now: context.now }, 2200);
  const primary = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? context.palette.text;

  return (
    <View style={[absolute(effect.x, effect.y, effect.width, effect.height, scale), { overflow: "hidden" }]}>
      {Array.from({ length: 7 }).map((_, index) => {
        const drift = (((loop + index * 0.13) % 1) - 0.5) * 34;
        const width = 120 + index * 28;
        const height = 22 + (index % 3) * 8;
        const left = index * 46 + drift;
        const top = 24 + index * 14;
        return (
          <View
            key={`platform-fog-${index}`}
            style={[
              absolute(left, top, width, height, scale),
              {
                backgroundColor: index % 2 === 0 ? primary : secondary,
                opacity: 0.06 + (index % 4) * 0.025,
                borderRadius: 24 * scale,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "r3lite-cinema-station-three-scenes-lab",
  gameId: "r3lite-cinema-station-three-scenes-lab",
  needsContinuousClock: true,
  objectSprites: {
    cinema_screen_station_system: (context) => {
      if (context.level.id === "cinema-lobby") {
        return <LobbySystem {...context} />;
      }
      if (context.level.id === "projection-hall") {
        return <HallSystem {...context} />;
      }
      if (context.level.id === "rear-platform") {
        return <PlatformSystem {...context} />;
      }
      return undefined;
    },
    seat_wave_rows: (context) => <SeatWaveRows {...context} />,
    train_light_row: (context) => <TrainLightRow {...context} />,
  },
  effectTypes: {
    neon_rain_sheet: (context) => <NeonRainSheet {...context} />,
    poster_blink: (context) => <PosterBlink {...context} />,
    projector_fog_beam: (context) => <ProjectorFogBeam {...context} />,
    platform_track_fog: (context) => <PlatformTrackFog {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id === "wet-ticket-hotspot") {
      return "取票";
    }
    if (object.id === "screen-approach-hotspot") {
      return "靠近银幕";
    }
    if (object.id === "look-back-hotspot-object") {
      return "回头看";
    }
    return undefined;
  },
};
