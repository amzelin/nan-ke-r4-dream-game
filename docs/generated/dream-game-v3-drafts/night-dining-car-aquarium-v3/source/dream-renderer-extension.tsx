import React from "react";
import { View } from "react-native";
import type {
  DreamRendererExtension,
  DreamObjectRenderContext,
  DreamEffectRenderContext,
} from "../../dream-renderer-extension";
import { v3EaseInOut, v3Loop, v3Phase, v3Progress, v3Yoyo } from "../../pixel-dream-v3-motion";

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const scaleRect = (
  x: number,
  y: number,
  width: number,
  height: number,
  scale: number,
) => ({
  position: "absolute" as const,
  left: x * scale,
  top: y * scale,
  width: width * scale,
  height: height * scale,
});

const anchorList = (context: DreamObjectRenderContext) =>
  (((context.level as unknown as { geometryAnchors?: Array<{ id: string; x: number; y: number; width: number; height: number }> })
    .geometryAnchors ?? []) as Array<{ id: string; x: number; y: number; width: number; height: number }>);

const findAnchor = (context: DreamObjectRenderContext, id: string) =>
  anchorList(context).find((anchor) => anchor.id === id);

const normalizedWalkableZones = (context: DreamObjectRenderContext) =>
  ((context.level.walkableZones ?? []) as Array<{
    id: string;
    x: number;
    y: number;
    width: number;
    height?: number;
    endY?: number;
    enableDelayMs?: number;
    anchorId?: string;
  }>);

const WindowSea: React.FC<{
  left: number;
  top: number;
  width: number;
  height: number;
  scale: number;
  now: number;
  palette: DreamObjectRenderContext["palette"];
}> = ({ left, top, width, height, scale, now, palette }) => {
  const loop = v3Loop({ now }, 5400);
  const drift = -width * 0.55 + loop * width * 0.8;

  return (
    <View
      style={[
        scaleRect(left, top, width, height, scale),
        {
          overflow: "hidden",
          borderRadius: 8 * scale,
          backgroundColor: "#060d13",
          borderWidth: 1 * scale,
          borderColor: "#1d3346",
        },
      ]}
    >
      <View
        style={[
          scaleRect(-20 + drift, height * 0.1, width * 1.7, height * 0.5, scale),
          {
            backgroundColor: "#09131b",
            borderRadius: 999,
            opacity: 0.95,
          },
        ]}
      />
      <View
        style={[
          scaleRect(-12 + drift * 0.7, height * 0.42, width * 1.55, height * 0.28, scale),
          {
            backgroundColor: "#0c1824",
            borderRadius: 999,
            opacity: 0.9,
          },
        ]}
      />
      <View
        style={[
          scaleRect(0, 0, width, height * 0.18, scale),
          {
            backgroundColor: palette.glow,
            opacity: 0.06,
          },
        ]}
      />
    </View>
  );
};

const LightBands: React.FC<{
  left: number;
  top: number;
  width: number;
  height: number;
  scale: number;
  palette: DreamObjectRenderContext["palette"];
  now: number;
}> = ({ left, top, width, height, scale, palette, now }) => {
  const pulse = 0.7 + 0.3 * v3Yoyo(v3Loop({ now }, 2600));
  const bands = [
    { x: 10, w: 88, tilt: 0.04 },
    { x: 138, w: 82, tilt: 0.03 },
    { x: 276, w: 84, tilt: 0.025 },
    { x: 414, w: 90, tilt: 0.02 },
  ];

  return (
    <View style={[scaleRect(left, top, width, height, scale), { pointerEvents: "none" }]}>
      {bands.map((band, index) => (
        <View
          key={`band-${index}`}
          style={[
            scaleRect(band.x, 4, band.w, height - 8, scale),
            {
              backgroundColor: palette.glow,
              opacity: 0.08 + 0.07 * pulse,
              transform: [{ skewX: `${band.tilt}rad` }],
              borderRadius: 10 * scale,
            },
          ]}
        >
          <View
            style={[
              scaleRect(0, 0, band.w, 42, scale),
              {
                backgroundColor: palette.accent,
                opacity: 0.18,
                borderTopLeftRadius: 10 * scale,
                borderTopRightRadius: 10 * scale,
              },
            ]}
          />
        </View>
      ))}
    </View>
  );
};

const DiningCarSpaceSystemSprite: React.FC<{ context: DreamObjectRenderContext }> = ({ context }) => {
  const { object, palette, scale, now, activeFlags } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const aisle = normalizedWalkableZones(context)[0];
  const localAisle = aisle
    ? {
        x: aisle.x - object.x,
        y: aisle.y - object.y,
        width: aisle.width,
        height: aisle.height ?? Math.max(0, object.y + object.height - aisle.y),
      }
    : { x: 62, y: 306, width: 786, height: 56 };

  const shellAnchor = findAnchor(context, "car-shell");
  const doorAnchor = findAnchor(context, "far-door-frame");
  const lightAnchor = findAnchor(context, "window-light-zone");

  const doorOpen = v3EaseInOut(v3Progress({ activeFlags, now }, "door_revealed", { durationMs: 1200, delayMs: 60 }));
  const seaLoop = v3Loop({ now }, 5200);
  const floorLoop = v3Loop({ now }, 3200);
  const floorWave = v3Yoyo(floorLoop);

  const windows = [
    { x: 112, y: 40, width: 92, height: 78 },
    { x: 238, y: 40, width: 92, height: 78 },
    { x: 364, y: 40, width: 92, height: 78 },
    { x: 490, y: 40, width: 92, height: 78 },
    { x: 616, y: 40, width: 92, height: 78 },
  ];

  const tableBays = [
    { x: 92, y: 130 },
    { x: 218, y: 130 },
    { x: 344, y: 130 },
    { x: 470, y: 130 },
    { x: 596, y: 130 },
  ];

  const nestedFrame = doorAnchor
    ? {
        x: doorAnchor.x - object.x + 10,
        y: doorAnchor.y - object.y + 12,
        width: doorAnchor.width - 18,
        height: doorAnchor.height - 24,
      }
    : { x: 772, y: 62, width: 70, height: 164 };

  const lightRect = lightAnchor
    ? {
        x: lightAnchor.x - object.x,
        y: lightAnchor.y - object.y,
        width: lightAnchor.width,
        height: lightAnchor.height,
      }
    : { x: 114, y: 38, width: 566, height: 214 };

  return (
    <View
      style={[
        { position: "absolute" },
        rect,
      ]}
    >
      <View
        style={[
          scaleRect(0, 0, object.width, object.height, scale),
          {
            backgroundColor: "#0a1520",
            borderWidth: 2 * scale,
            borderColor: "#1f3142",
            borderRadius: 18 * scale,
          },
        ]}
      />
      <View
        style={[
          scaleRect(20, 20, object.width - 40, object.height - 40, scale),
          {
            backgroundColor: "#122233",
            borderRadius: 12 * scale,
          },
        ]}
      />
      <View
        style={[
          scaleRect(24, 22, object.width - 48, 108, scale),
          {
            backgroundColor: "#17283b",
            borderTopLeftRadius: 10 * scale,
            borderTopRightRadius: 10 * scale,
          },
        ]}
      />
      {windows.map((windowRect, index) => (
        <WindowSea
          key={`window-${index}`}
          left={windowRect.x}
          top={windowRect.y}
          width={windowRect.width}
          height={windowRect.height}
          scale={scale}
          now={now + index * 240}
          palette={palette}
        />
      ))}

      <View
        style={[
          scaleRect(lightRect.x, lightRect.y + 20, lightRect.width, lightRect.height - 8, scale),
          {
            pointerEvents: "none",
          },
        ]}
      >
        {[18, 146, 284, 422].map((x, index) => (
          <View
            key={`floor-light-${index}`}
            style={[
              scaleRect(x, 0, 84, lightRect.height - 8, scale),
              {
                backgroundColor: palette.glow,
                opacity: 0.035 + 0.02 * Math.sin((seaLoop + index * 0.21) * Math.PI * 2),
                transform: [{ skewX: "0.05rad" }],
                borderRadius: 8 * scale,
              },
            ]}
          />
        ))}
      </View>

      {tableBays.map((bay, index) => (
        <View key={`bay-${index}`}>
          <View
            style={[
              scaleRect(bay.x, bay.y, 78, 22, scale),
              {
                backgroundColor: "#5b4637",
                borderRadius: 5 * scale,
                borderWidth: 1 * scale,
                borderColor: "#8a6e58",
              },
            ]}
          />
          <View
            style={[
              scaleRect(bay.x + 8, bay.y + 18, 62, 7, scale),
              {
                backgroundColor: "#3a2b24",
                opacity: 0.8,
              },
            ]}
          />
          <View
            style={[
              scaleRect(bay.x - 10, bay.y - 8, 22, 62, scale),
              {
                backgroundColor: "#324454",
                borderRadius: 8 * scale,
                borderWidth: 1 * scale,
                borderColor: "#617789",
              },
            ]}
          />
          <View
            style={[
              scaleRect(bay.x + 66, bay.y - 8, 22, 62, scale),
              {
                backgroundColor: "#324454",
                borderRadius: 8 * scale,
                borderWidth: 1 * scale,
                borderColor: "#617789",
              },
            ]}
          />
          <View
            style={[
              scaleRect(bay.x - 10, bay.y + 44, 22, 54, scale),
              {
                backgroundColor: "#283847",
                borderRadius: 8 * scale,
                borderWidth: 1 * scale,
                borderColor: "#5f7382",
                opacity: 0.95,
              },
            ]}
          />
          <View
            style={[
              scaleRect(bay.x + 66, bay.y + 44, 22, 54, scale),
              {
                backgroundColor: "#283847",
                borderRadius: 8 * scale,
                borderWidth: 1 * scale,
                borderColor: "#5f7382",
                opacity: 0.95,
              },
            ]}
          />
        </View>
      ))}

      <View
        style={[
          scaleRect(localAisle.x, localAisle.y, localAisle.width, localAisle.height, scale),
          {
            backgroundColor: "#24384a",
            borderRadius: 9 * scale,
            borderWidth: 1 * scale,
            borderColor: "#4c6577",
          },
        ]}
      />
      {[0, 1, 2, 3, 4].map((index) => {
        const x = 24 + index * 140 + floorWave * 20;
        return (
          <View
            key={`aisle-sheen-${index}`}
            style={[
              scaleRect(localAisle.x + x, localAisle.y + 8 + Math.sin((floorLoop + index * 0.16) * Math.PI * 2) * 3, 100, 8, scale),
              {
                backgroundColor: palette.glow,
                opacity: 0.08,
                borderRadius: 999,
              },
            ]}
          />
        );
      })}
      {[0, 1, 2, 3].map((index) => {
        const y = localAisle.y + 18 + index * 9;
        const wobble = Math.sin((floorLoop + index * 0.13) * Math.PI * 2) * 10;
        return (
          <View
            key={`aisle-line-${index}`}
            style={[
              scaleRect(localAisle.x + 20 + wobble, y, localAisle.width - 40, 2, scale),
              {
                backgroundColor: palette.accent,
                opacity: 0.12 - index * 0.015,
                borderRadius: 999,
              },
            ]}
          />
        );
      })}

      <View
        style={[
          scaleRect(758, 48, 94, 194, scale),
          {
            backgroundColor: "#14212f",
            borderWidth: 2 * scale,
            borderColor: "#607586",
            borderRadius: 10 * scale,
          },
        ]}
      />
      <View
        style={[
          scaleRect(768, 58, 74, 174, scale),
          {
            backgroundColor: "#0c1722",
            borderRadius: 6 * scale,
            overflow: "hidden",
          },
        ]}
      >
        {doorOpen > 0.02 ? (
          <View
            style={[
              scaleRect(4, 6, 66, 160, scale),
              {
                backgroundColor: "#17304e",
                borderRadius: 6 * scale,
                borderWidth: 1 * scale,
                borderColor: "#7eb4db",
              },
            ]}
          >
            <View
              style={[
                scaleRect(8, 10, 50, 20, scale),
                {
                  backgroundColor: "#315a80",
                  opacity: 0.9,
                  borderRadius: 4 * scale,
                },
              ]}
            />
            {[0, 1, 2].map((row) => (
              <View key={`nested-bay-${row}`} style={[scaleRect(8, 44 + row * 36, 50, 18, scale)]}>
                <View
                  style={[
                    scaleRect(0, 0, 50, 10, scale),
                    {
                      backgroundColor: "#557ba0",
                      borderRadius: 3 * scale,
                    },
                  ]}
                />
                <View
                  style={[
                    scaleRect(-4, 8, 10, 18, scale),
                    {
                      backgroundColor: "#3d5f7e",
                      borderRadius: 3 * scale,
                    },
                  ]}
                />
                <View
                  style={[
                    scaleRect(44, 8, 10, 18, scale),
                    {
                      backgroundColor: "#3d5f7e",
                      borderRadius: 3 * scale,
                    },
                  ]}
                />
              </View>
            ))}
          </View>
        ) : (
          <View
            style={[
              scaleRect(6, 6, 62, 160, scale),
              {
                backgroundColor: "#0a131d",
                borderRadius: 6 * scale,
              },
            ]}
          />
        )}
      </View>

      <View
        style={[
          scaleRect(769 - doorOpen * 48, 58, 54, 174, scale),
          {
            backgroundColor: "#384b5a",
            borderRadius: 6 * scale,
            borderWidth: 2 * scale,
            borderColor: "#718898",
            transform: [{ skewY: `${-0.03 * doorOpen}rad` }],
            opacity: 1 - doorOpen * 0.2,
          },
        ]}
      >
        <View
          style={[
            scaleRect(36, 82, 8, 8, scale),
            {
              backgroundColor: "#cad8e3",
              borderRadius: 999,
              opacity: 0.8,
            },
          ]}
        />
      </View>

      <View
        style={[
          scaleRect(nestedFrame.x + 2, nestedFrame.y + 32 + doorOpen * 3, 12, 96, scale),
          {
            backgroundColor: "#182430",
            borderRadius: 999,
            opacity: 0.4 + 0.45 * doorOpen,
          },
        ]}
      />

      <View
        style={[
          scaleRect(36, 256, object.width - 72, 42, scale),
          {
            backgroundColor: "#0e1722",
            borderTopWidth: 1 * scale,
            borderTopColor: "#33485a",
          },
        ]}
      />
      <View
        style={[
          scaleRect(48, 286, object.width - 96, 18, scale),
          {
            backgroundColor: palette.shadow,
            opacity: 0.45,
            borderRadius: 999,
          },
        ]}
      />
      {shellAnchor ? (
        <View
          style={[
            scaleRect(12, object.height - 16, shellAnchor.width - 24, 6, scale),
            {
              backgroundColor: "#000000",
              opacity: 0.24,
              borderRadius: 999,
            },
          ]}
        />
      ) : null}
    </View>
  );
};

const TableGlassStationSprite: React.FC<{ context: DreamObjectRenderContext }> = ({ context }) => {
  const { object, palette, scale, now, activeFlags } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const release = v3EaseInOut(v3Progress({ activeFlags, now }, "fish_released", { durationMs: 1000 }));
  const waterLift = v3Phase({ activeFlags, now }, "fish_released", 80, 360);
  const glint = 0.5 + 0.5 * v3Yoyo(v3Loop({ now }, 1800));

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={[
          scaleRect(8, 50, 36, 10, scale),
          {
            backgroundColor: "#0a141f",
            opacity: 0.3,
            borderRadius: 999,
          },
        ]}
      />
      <View
        style={[
          scaleRect(14, 6, 24, 50, scale),
          {
            borderWidth: 2 * scale,
            borderColor: "#cae3ef",
            borderBottomWidth: 3 * scale,
            borderRadius: 10 * scale,
            backgroundColor: "rgba(180,220,235,0.08)",
            overflow: "hidden",
          },
        ]}
      >
        <View
          style={[
            scaleRect(1, 18 - waterLift * 3, 18, 22, scale),
            {
              left: 3 * scale,
              backgroundColor: "#9fd7ea",
              opacity: 0.28 + glint * 0.08,
              borderRadius: 8 * scale,
            },
          ]}
        />
        <View
          style={[
            scaleRect(4, 28 - waterLift * 3, 16, 2, scale),
            {
              backgroundColor: palette.glow,
              opacity: 0.55,
              borderRadius: 999,
            },
          ]}
        />
        <View
          style={[
            scaleRect(7, 31, 10, 7, scale),
            {
              backgroundColor: "#f1d58d",
              opacity: 1 - release * 0.7,
              borderRadius: 2 * scale,
            },
          ]}
        />
        <View
          style={[
            scaleRect(10, 25, 4, 8, scale),
            {
              backgroundColor: "#c7b36a",
              opacity: 1 - release * 0.7,
            },
          ]}
        />
        <View
          style={[
            scaleRect(6, 37, 14, 1.5, scale),
            {
              backgroundColor: "#594e33",
              opacity: 1 - release * 0.55,
            },
          ]}
        />
        {release > 0.05 ? (
          <>
            {[0, 1, 2].map((index) => {
              const t = clamp01((release - index * 0.12) / 0.7);
              return (
                <View
                  key={`rim-fish-${index}`}
                  style={[
                    scaleRect(9 + index * 3 + t * 4, 18 - t * 13, 5, 3, scale),
                    {
                      backgroundColor: palette.accent,
                      borderRadius: 999,
                      opacity: 0.25 + t * 0.55,
                    },
                  ]}
                />
              );
            })}
          </>
        ) : null}
      </View>
      <View
        style={[
          scaleRect(18, 9, 16, 2, scale),
          {
            backgroundColor: palette.glow,
            opacity: 0.65 + glint * 0.18,
            borderRadius: 999,
          },
        ]}
      />
    </View>
  );
};

const FishGroupSprite: React.FC<{ context: DreamObjectRenderContext }> = ({ context }) => {
  const { object, palette, scale, now, activeFlags } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const release = v3EaseInOut(v3Progress({ activeFlags, now }, "fish_released", { durationMs: 1500, delayMs: 80 }));
  const emerge = v3Phase({ activeFlags, now }, "fish_released", 0, 520);
  const fishColor = palette.accent;

  const bands = [
    { x: 10, y: 0, width: 96, height: 198 },
    { x: 144, y: 0, width: 88, height: 198 },
    { x: 282, y: 0, width: 88, height: 198 },
    { x: 418, y: 0, width: 96, height: 198 },
  ];

  const fish = [
    { band: 0, baseX: 18, baseY: 52, speed: 3100, drift: 18, bob: 22, size: 10 },
    { band: 0, baseX: 44, baseY: 126, speed: 3700, drift: 12, bob: 20, size: 8 },
    { band: 1, baseX: 22, baseY: 84, speed: 3400, drift: 16, bob: 16, size: 9 },
    { band: 1, baseX: 46, baseY: 146, speed: 4200, drift: 14, bob: 18, size: 7 },
    { band: 2, baseX: 18, baseY: 64, speed: 3600, drift: 20, bob: 20, size: 9 },
    { band: 2, baseX: 50, baseY: 132, speed: 3900, drift: 10, bob: 14, size: 8 },
    { band: 3, baseX: 16, baseY: 74, speed: 3300, drift: 18, bob: 18, size: 10 },
    { band: 3, baseX: 52, baseY: 150, speed: 4100, drift: 11, bob: 16, size: 7 },
  ];

  return (
    <View style={[{ position: "absolute" }, rect, { pointerEvents: "none" }]}>
      {bands.map((band, bandIndex) => (
        <View
          key={`fish-band-${bandIndex}`}
          style={[
            scaleRect(band.x, band.y, band.width, band.height, scale),
            {
              overflow: "hidden",
            },
          ]}
        >
          <View
            style={[
              scaleRect(0, 0, band.width, band.height, scale),
              {
                backgroundColor: palette.glow,
                opacity: 0.02 + release * 0.015,
              },
            ]}
          />
          {fish
            .filter((entry) => entry.band === bandIndex)
            .map((entry, entryIndex) => {
              const swim = v3Loop({ now: now + entryIndex * 170 }, entry.speed);
              const sway = Math.sin((swim + entryIndex * 0.18) * Math.PI * 2);
              const glide = v3Yoyo(swim);
              const localX = entry.baseX + glide * entry.drift;
              const localY = entry.baseY + sway * entry.bob * 0.5;
              const launchX = -band.x + 108 + emerge * (band.x + localX - 108);
              const launchY = 108 + emerge * (localY - 108);
              const show = clamp01((release - entryIndex * 0.04) / 0.7);

              return (
                <View
                  key={`fish-${bandIndex}-${entryIndex}`}
                  style={[
                    scaleRect(launchX, launchY, entry.size, Math.max(4, entry.size * 0.45), scale),
                    {
                      opacity: show,
                      transform: [{ scaleX: sway >= 0 ? 1 : -1 }],
                    },
                  ]}
                >
                  <View
                    style={[
                      scaleRect(0, 0, entry.size, Math.max(4, entry.size * 0.45), scale),
                      {
                        backgroundColor: fishColor,
                        borderRadius: 999,
                      },
                    ]}
                  />
                  <View
                    style={[
                      scaleRect(entry.size - 2, 0.5, 4, 3, scale),
                      {
                        backgroundColor: fishColor,
                        transform: [{ rotate: "0.7rad" }],
                        opacity: 0.85,
                      },
                    ]}
                  />
                </View>
              );
            })}
        </View>
      ))}
    </View>
  );
};

const ConductorDoorActorSprite: React.FC<{ context: DreamObjectRenderContext }> = ({ context }) => {
  const { object, scale, now, activeFlags } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const open = v3EaseInOut(v3Progress({ activeFlags, now }, "door_revealed", { durationMs: 1300, delayMs: 40 }));
  const settle = v3Loop({ now }, 2400);

  return (
    <View style={[{ position: "absolute" }, rect, { pointerEvents: "none" }]}>
      <View
        style={[
          scaleRect(22, 6, 92, 188, scale),
          {
            overflow: "hidden",
          },
        ]}
      >
        <View
          style={[
            scaleRect(18, 18, 62, 150, scale),
            {
              backgroundColor: "#1c3d62",
              borderRadius: 6 * scale,
              borderWidth: 1 * scale,
              borderColor: "#8bc5ed",
              opacity: 0.82,
            },
          ]}
        />
        {[0, 1, 2].map((row) => (
          <View key={`nested-row-${row}`}>
            <View
              style={[
                scaleRect(24, 30 + row * 38, 48, 9, scale),
                {
                  backgroundColor: "#6e9cc2",
                  borderRadius: 3 * scale,
                  opacity: 0.92,
                },
              ]}
            />
            <View
              style={[
                scaleRect(20, 38 + row * 38, 10, 18, scale),
                {
                  backgroundColor: "#466987",
                  borderRadius: 3 * scale,
                },
              ]}
            />
            <View
              style={[
                scaleRect(68, 38 + row * 38, 10, 18, scale),
                {
                  backgroundColor: "#466987",
                  borderRadius: 3 * scale,
                },
              ]}
            />
          </View>
        ))}
        {open > 0.3 ? (
          <View
            style={[
              scaleRect(28, 18 + Math.sin(settle * Math.PI * 2) * 1.5, 40, 4, scale),
              {
                backgroundColor: "#bde1ff",
                opacity: 0.45,
                borderRadius: 999,
              },
            ]}
          />
        ) : null}
      </View>

      <View
        style={[
          scaleRect(24 - open * 18, 8, 50, 184, scale),
          {
            backgroundColor: "#516779",
            borderWidth: 2 * scale,
            borderColor: "#95aaba",
            borderRadius: 6 * scale,
            opacity: 0.95,
            transform: [{ skewY: `${-0.07 * open}rad` }],
          },
        ]}
      >
        <View
          style={[
            scaleRect(32, 88, 7, 7, scale),
            {
              backgroundColor: "#d5e1ea",
              borderRadius: 999,
            },
          ]}
        />
      </View>

      <View
        style={[
          scaleRect(0, 52 - open * 4, 26, 118, scale),
          {
            backgroundColor: "#091019",
            borderRadius: 12 * scale,
            opacity: 0.38 + open * 0.46,
          },
        ]}
      />
      <View
        style={[
          scaleRect(6, 34 - open * 3, 12, 26, scale),
          {
            backgroundColor: "#0c141d",
            borderRadius: 999,
            opacity: 0.5 + open * 0.3,
          },
        ]}
      />
      <View
        style={[
          scaleRect(6, 164, 16, 26, scale),
          {
            backgroundColor: "#0a1119",
            borderRadius: 8 * scale,
            opacity: 0.55 + open * 0.25,
          },
        ]}
      />
    </View>
  );
};

const LightMaskBandsEffect = ({ context }: { context: DreamEffectRenderContext }) => {
  const { effect, palette, scale, now } = context;
  const base = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? palette.accent;
  const pulse = 0.65 + 0.35 * v3Yoyo(v3Loop({ now }, effect.durationMs || 2600));
  const bandCount = effect.count || 4;
  const gap = effect.width / Math.max(1, bandCount);

  return (
    <View style={[scaleRect(effect.x, effect.y, effect.width, effect.height, scale), { pointerEvents: "none" }]}>
      {Array.from({ length: bandCount }).map((_, index) => {
        const width = gap * 0.58;
        const x = index * gap + gap * 0.08;
        return (
          <View
            key={`mask-${index}`}
            style={[
              scaleRect(x, 0, width, effect.height, scale),
              {
                backgroundColor: base,
                opacity: 0.08 + pulse * 0.08,
                borderRadius: 12 * scale,
                transform: [{ skewX: "0.05rad" }],
              },
            ]}
          >
            <View
              style={[
                scaleRect(0, 0, width, 46, scale),
                {
                  backgroundColor: secondary,
                  opacity: 0.18,
                  borderTopLeftRadius: 12 * scale,
                  borderTopRightRadius: 12 * scale,
                },
              ]}
            />
          </View>
        );
      })}
    </View>
  );
};

const RippleFloorEffect = ({ context }: { context: DreamEffectRenderContext }) => {
  const { effect, palette, scale, now } = context;
  const color = effect.color ?? palette.accent;
  const secondary = effect.secondaryColor ?? palette.glow;
  const loop = v3Loop({ now }, effect.durationMs || 3200);
  const count = effect.count || 5;

  return (
    <View style={[scaleRect(effect.x, effect.y, effect.width, effect.height, scale), { pointerEvents: "none" }]}>
      {Array.from({ length: count }).map((_, index) => {
        const wave = Math.sin((loop + index * 0.12) * Math.PI * 2);
        const y = 8 + index * ((effect.height - 18) / Math.max(1, count - 1));
        const x = 18 + wave * 18;
        return (
          <View
            key={`ripple-${index}`}
            style={[
              scaleRect(x, y, effect.width - 36, 2 + (index % 2), scale),
              {
                backgroundColor: index % 2 === 0 ? color : secondary,
                opacity: 0.14 - index * 0.012,
                borderRadius: 999,
              },
            ]}
          />
        );
      })}
      <View
        style={[
          scaleRect(10 + v3Yoyo(loop) * 26, 12, 126, 8, scale),
          {
            backgroundColor: secondary,
            opacity: 0.1,
            borderRadius: 999,
          },
        ]}
      />
    </View>
  );
};

const WaterGlintBurstEffect = ({ context }: { context: DreamEffectRenderContext }) => {
  const { effect, palette, scale, now, activeFlags } = context;
  const color = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? palette.accent;
  const burst = v3Progress({ activeFlags, now }, "fish_released", {
    durationMs: effect.durationMs || 1000,
  });

  if (burst <= 0 || burst >= 1) {
    return null;
  }

  return (
    <View style={[scaleRect(effect.x, effect.y, effect.width, effect.height, scale), { pointerEvents: "none" }]}>
      {Array.from({ length: effect.count || 8 }).map((_, index) => {
        const angle = (Math.PI * 2 * index) / Math.max(1, effect.count || 8);
        const radius = 6 + burst * (10 + index * 2);
        const x = effect.width / 2 + Math.cos(angle) * radius;
        const y = effect.height / 2 + Math.sin(angle) * radius * 0.8;
        const size = Math.max(2.5, 5 - burst * 2);
        return (
          <View
            key={`glint-${index}`}
            style={[
              scaleRect(x, y, size, size * 0.6, scale),
              {
                backgroundColor: index % 2 === 0 ? color : secondary,
                opacity: 0.8 - burst * 0.7,
                borderRadius: 999,
              },
            ]}
          />
        );
      })}
      <View
        style={[
          scaleRect(effect.width / 2 - 8, 14 + burst * 4, 16, 2, scale),
          {
            backgroundColor: color,
            opacity: 0.75 - burst * 0.55,
            borderRadius: 999,
          },
        ]}
      />
    </View>
  );
};

export const dreamRendererExtension: DreamRendererExtension = {
  id: "night-dining-car-aquarium-v3-lab",
  gameId: "night-dining-car-aquarium-v3-lab",
  needsContinuousClock: true,
  objectSprites: {
    dining_car_space_system: (context) => <DiningCarSpaceSystemSprite context={context} />,
    table_glass_station: (context) => <TableGlassStationSprite context={context} />,
    fish_group: (context) => <FishGroupSprite context={context} />,
    conductor_door_actor: (context) => <ConductorDoorActorSprite context={context} />,
  },
  effectTypes: {
    light_mask_bands: (context) => <LightMaskBandsEffect context={context} />,
    ripple_floor: (context) => <RippleFloorEffect context={context} />,
    water_glint_burst: (context) => <WaterGlintBurstEffect context={context} />,
  },
  getActionLabel: (object) => {
    if (object.id === "table-glass-station") {
      return "Touch glass";
    }
    if (object.id === "conductor-door-hotspot") {
      return "Approach door";
    }
    return undefined;
  },
};
