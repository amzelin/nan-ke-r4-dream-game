import React from "react";
import { View } from "react-native";
import {
  DreamRendererExtension,
  DreamEffectRenderContext,
  DreamObjectRenderContext,
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3EaseOut,
  v3Loop,
  v3Oscillate,
  v3Progress,
  v3Yoyo,
} from "../../pixel-dream-v3-motion";

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const colorWithAlpha = (hex: string, alpha: number) => {
  const safe = clamp01(alpha);
  const normalized = hex.replace("#", "");
  if (normalized.length !== 6) {
    return hex;
  }
  const a = Math.round(safe * 255)
    .toString(16)
    .padStart(2, "0");
  return `#${normalized}${a}`;
};

const portholes = [
  { left: 306, top: 82, size: 128, initialFill: 0.78 },
  { left: 392, top: 82, size: 128, initialFill: 0.62 },
  { left: 478, top: 82, size: 128, initialFill: 0.86 },
  { left: 564, top: 82, size: 128, initialFill: 0.56 },
  { left: 650, top: 82, size: 128, initialFill: 0.72 },
];

function FishBand({
  width,
  height,
  fishProgress,
  palette,
  scale,
}: {
  width: number;
  height: number;
  fishProgress: number;
  palette: DreamObjectRenderContext["palette"];
  scale: number;
}) {
  if (fishProgress <= 0 || fishProgress >= 1) {
    return null;
  }

  const eased = v3EaseInOut(fishProgress);
  const bodyLength = 240;
  const headX = -80 + (width + bodyLength + 120) * eased;
  const bodyY = height * 0.53;
  const thickness = 14 + 6 * Math.sin(Math.PI * eased);
  const shimmer = 0.4 + 0.35 * Math.sin(Math.PI * fishProgress);

  return (
    <View
      style={{
        position: "absolute",
        left: headX - bodyLength,
        top: bodyY - 22,
        width: bodyLength + 70,
        height: 44,
        transform: [{ scale }],
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 34,
          top: 12,
          width: bodyLength,
          height: thickness,
          borderRadius: 999,
          backgroundColor: colorWithAlpha("#b9d6e6", 0.9),
          borderWidth: 1,
          borderColor: colorWithAlpha("#f3fbff", 0.75),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 60,
          top: 15,
          width: bodyLength - 56,
          height: Math.max(4, thickness - 8),
          borderRadius: 999,
          backgroundColor: colorWithAlpha(palette.glow, shimmer),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: bodyLength + 10,
          top: 8,
          width: 32,
          height: 26,
          borderTopLeftRadius: 16,
          borderTopRightRadius: 18,
          borderBottomRightRadius: 18,
          borderBottomLeftRadius: 10,
          backgroundColor: colorWithAlpha("#d7edf8", 0.95),
          borderWidth: 1,
          borderColor: colorWithAlpha("#f4fcff", 0.8),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: bodyLength + 29,
          top: 18,
          width: 4,
          height: 4,
          borderRadius: 99,
          backgroundColor: "#08111d",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 7,
          width: 34,
          height: 28,
          borderTopLeftRadius: 22,
          borderBottomLeftRadius: 22,
          borderTopRightRadius: 6,
          borderBottomRightRadius: 6,
          backgroundColor: colorWithAlpha("#a7c7d9", 0.7),
          transform: [{ rotate: `${-12 + 24 * Math.sin(fishProgress * Math.PI * 2)}deg` }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: bodyLength * 0.45,
          top: 4,
          width: 34,
          height: 18,
          backgroundColor: colorWithAlpha("#d8eef8", 0.58),
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
          transform: [{ rotate: "-16deg" }],
        }}
      />
    </View>
  );
}

function WetTicketField({
  width,
  height,
  palette,
  reveal,
  shimmer,
}: {
  width: number;
  height: number;
  palette: DreamObjectRenderContext["palette"];
  reveal: number;
  shimmer: number;
}) {
  if (reveal <= 0) {
    return null;
  }

  const tickets = Array.from({ length: 12 }, (_, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const left = 10 + col * 26 + ((row % 2) * 7);
    const top = 16 + row * 20;
    const rotate = -16 + ((index * 11) % 30);
    return (
      <View
        key={`ticket-${index}`}
        style={{
          position: "absolute",
          left,
          top,
          width: 22,
          height: 12,
          backgroundColor: colorWithAlpha("#c9c0ae", 0.32 + 0.2 * shimmer),
          borderWidth: 1,
          borderColor: colorWithAlpha("#8f7d63", 0.38),
          transform: [{ rotate: `${rotate}deg` }],
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 4,
            top: 2,
            width: 12,
            height: 1,
            backgroundColor: colorWithAlpha(palette.shadow, 0.25),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 4,
            top: 5,
            width: 10,
            height: 1,
            backgroundColor: colorWithAlpha(palette.shadow, 0.2),
          }}
        />
      </View>
    );
  });

  return (
    <View
      style={{
        position: "absolute",
        left: 0,
        top: height * 0.58,
        width,
        height: height * 0.42,
        opacity: reveal,
      }}
    >
      <View
        style={{
          position: "absolute",
          left: -6,
          top: 0,
          width: width + 12,
          height: height * 0.42,
          backgroundColor: colorWithAlpha("#4a5560", 0.78),
          borderTopWidth: 2,
          borderTopColor: colorWithAlpha("#96a9b4", 0.55),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 4,
          width,
          height: 12,
          backgroundColor: colorWithAlpha("#aac8d5", 0.12 + 0.18 * shimmer),
        }}
      />
      {tickets}
    </View>
  );
}

function WindowChamber({
  left,
  top,
  size,
  initialFill,
  palette,
  waterDrainProgress,
  ticketClippedProgress,
  fishProgress,
  index,
  scale,
}: {
  left: number;
  top: number;
  size: number;
  initialFill: number;
  palette: DreamObjectRenderContext["palette"];
  waterDrainProgress: number;
  ticketClippedProgress: number;
  fishProgress: number;
  index: number;
  scale: number;
}) {
  const drain = v3EaseOut(waterDrainProgress);
  const remainingFill = Math.max(0.08, initialFill * (1 - drain * 0.9));
  const waterHeight = size * remainingFill;
  const waterTop = size - waterHeight;
  const waveTilt = -1 + 11 * v3EaseInOut(ticketClippedProgress);
  const waveOffset = (index - 2) * 1.8;
  const shimmer = 0.45 + 0.25 * Math.sin((fishProgress + index * 0.13) * Math.PI * 2);

  return (
    <View
      style={{
        position: "absolute",
        left,
        top,
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: "hidden",
        backgroundColor: colorWithAlpha("#0e1823", 0.96),
      }}
    >
      <View
        style={{
          position: "absolute",
          left: size * 0.08,
          top: size * 0.08,
          width: size * 0.84,
          height: size * 0.84,
          borderRadius: size * 0.42,
          backgroundColor: colorWithAlpha("#122436", 0.96),
        }}
      />
      <WetTicketField
        width={size}
        height={size}
        palette={palette}
        reveal={drain}
        shimmer={shimmer}
      />
      <View
        style={{
          position: "absolute",
          left: -4,
          top: waterTop,
          width: size + 8,
          height: waterHeight + 6,
          backgroundColor: colorWithAlpha("#26536c", 0.72),
        }}
      />
      <View
        style={{
          position: "absolute",
          left: -8,
          top: Math.max(0, waterTop - 4),
          width: size + 16,
          height: 12,
          backgroundColor: colorWithAlpha("#9cd3e5", 0.35),
          transform: [{ rotate: `${waveTilt + waveOffset}deg` }],
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 8,
          top: Math.max(0, waterTop + 6),
          width: size * 0.7,
          height: 4,
          backgroundColor: colorWithAlpha("#dff5fb", 0.16 + shimmer * 0.2),
          transform: [{ rotate: `${waveTilt * 0.6 + waveOffset * 0.7}deg` }],
        }}
      />
      {index === 2 ? (
        <FishBand
          width={size}
          height={size}
          fishProgress={fishProgress}
          palette={palette}
          scale={1 / Math.max(1, scale)}
        />
      ) : null}
      <View
        style={{
          position: "absolute",
          left: size * 0.18,
          top: size * 0.16,
          width: size * 0.18,
          height: size * 0.42,
          borderRadius: 999,
          backgroundColor: colorWithAlpha("#ffffff", 0.08),
          transform: [{ rotate: "-12deg" }],
        }}
      />
    </View>
  );
}

function SeatRow({
  palette,
  now,
}: {
  palette: DreamObjectRenderContext["palette"];
  now: number;
}) {
  const swing = v3Oscillate({ now }, 2200, 6);
  const sway = swing * 0.7;
  const seats = [0, 1, 2];

  return (
    <View
      style={{
        position: "absolute",
        left: 72 + swing,
        top: 194,
        width: 210,
        height: 148,
      }}
    >
      {seats.map((seat) => {
        const left = seat * 62;
        const localBreathe = Math.sin(now / 300 + seat) * 1.5;
        return (
          <View key={`seat-${seat}`} style={{ position: "absolute", left, top: 0, width: 58, height: 136 }}>
            <View
              style={{
                position: "absolute",
                left: 2,
                top: 6 + localBreathe,
                width: 54,
                height: 72,
                borderTopLeftRadius: 14,
                borderTopRightRadius: 14,
                borderBottomLeftRadius: 8,
                borderBottomRightRadius: 8,
                backgroundColor: colorWithAlpha("#5b6771", 0.96),
                borderWidth: 2,
                borderColor: colorWithAlpha("#8c9aa3", 0.5),
                transform: [{ rotate: `${sway * 0.4}deg` }],
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 8,
                top: 72,
                width: 42,
                height: 38,
                backgroundColor: colorWithAlpha("#4d5861", 0.98),
                borderRadius: 7,
                transform: [{ rotate: `${sway * 0.24}deg` }],
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 0,
                top: 82,
                width: 8,
                height: 22,
                backgroundColor: colorWithAlpha(palette.tileLight, 0.55),
                borderRadius: 4,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 50,
                top: 82,
                width: 8,
                height: 22,
                backgroundColor: colorWithAlpha(palette.tileLight, 0.55),
                borderRadius: 4,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 14,
                top: 108,
                width: 4,
                height: 26,
                backgroundColor: colorWithAlpha("#2b3138", 0.92),
              }}
            />
            <View
              style={{
                position: "absolute",
                left: 40,
                top: 108,
                width: 4,
                height: 26,
                backgroundColor: colorWithAlpha("#2b3138", 0.92),
              }}
            />
          </View>
        );
      })}
    </View>
  );
}

function FerryCabinWindowSystem(context: DreamObjectRenderContext) {
  const { object, scale, palette, activeFlags, now, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);

  const fishProgress = activeFlags.fish_seen
    ? v3Progress({ activeFlags, now }, "fish_seen", { durationMs: 2600 })
    : 0;
  const waterDrainProgress = activeFlags.water_drained
    ? v3Progress({ activeFlags, now }, "water_drained", { durationMs: 2600 })
    : 0;
  const ticketClippedProgress = activeFlags.ticket_clipped
    ? v3Progress({ activeFlags, now }, "ticket_clipped", { durationMs: 1800 })
    : 0;

  const cabinDim = v3EaseInOut(waterDrainProgress) * 0.52;
  const cabinLoop = v3Loop({ now }, 2400);
  const lampPulse = 0.22 + 0.08 * v3Yoyo(cabinLoop);
  const hullShadow = 0.18 + cabinDim * 0.26;

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: object.width,
            height: object.height,
            backgroundColor: colorWithAlpha("#18212a", 0.98),
            transform: [{ scale }],
            transformOrigin: "top left" as never,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: object.width,
            height: object.height,
            backgroundColor: colorWithAlpha("#091016", hullShadow),
            transform: [{ scale }],
            transformOrigin: "top left" as never,
          }}
        />

        <View
          style={{
            position: "absolute",
            left: 36 * scale,
            top: 22 * scale,
            width: 830 * scale,
            height: 22 * scale,
            backgroundColor: colorWithAlpha("#28343d", 0.95),
            borderRadius: 8 * scale,
          }}
        />
        {[0, 1, 2, 3].map((lamp) => {
          const left = 156 + lamp * 176;
          const brightness = lampPulse * (1 - cabinDim * 0.7);
          return (
            <View
              key={`lamp-${lamp}`}
              style={{
                position: "absolute",
                left: left * scale,
                top: 16 * scale,
                width: 82 * scale,
                height: 12 * scale,
                borderRadius: 8 * scale,
                backgroundColor: colorWithAlpha("#d1d6bb", 0.2 + brightness),
                shadowColor: "#e9efc6",
                shadowOpacity: brightness,
                shadowRadius: 8 * scale,
              }}
            />
          );
        })}

        <View
          style={{
            position: "absolute",
            left: 292 * scale,
            top: 56 * scale,
            width: 510 * scale,
            height: 192 * scale,
            backgroundColor: colorWithAlpha("#2a3640", 0.7),
            borderRadius: 16 * scale,
          }}
        />

        {portholes.map((porthole, index) => (
          <React.Fragment key={`porthole-${index}`}>
            <WindowChamber
              left={porthole.left}
              top={porthole.top}
              size={porthole.size}
              initialFill={porthole.initialFill}
              palette={palette}
              waterDrainProgress={waterDrainProgress}
              ticketClippedProgress={ticketClippedProgress}
              fishProgress={fishProgress}
              index={index}
              scale={scale}
            />
            <View
              style={{
                position: "absolute",
                left: (porthole.left - 10) * scale,
                top: (porthole.top - 10) * scale,
                width: (porthole.size + 20) * scale,
                height: (porthole.size + 20) * scale,
                borderRadius: ((porthole.size + 20) / 2) * scale,
                borderWidth: 12 * scale,
                borderColor: colorWithAlpha("#6e7680", 0.95),
                backgroundColor: "transparent",
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (porthole.left - 2) * scale,
                top: (porthole.top - 2) * scale,
                width: (porthole.size + 4) * scale,
                height: (porthole.size + 4) * scale,
                borderRadius: ((porthole.size + 4) / 2) * scale,
                borderWidth: 2 * scale,
                borderColor: colorWithAlpha("#b6c3cc", 0.35),
              }}
            />
          </React.Fragment>
        ))}

        <SeatRow palette={palette} now={now} />

        <View
          style={{
            position: "absolute",
            left: 18 * scale,
            top: 254 * scale,
            width: 276 * scale,
            height: 88 * scale,
            backgroundColor: colorWithAlpha("#111920", 0.5),
            borderTopRightRadius: 18 * scale,
            borderBottomRightRadius: 18 * scale,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 326 * scale,
            width: 900 * scale,
            height: 24 * scale,
            backgroundColor: colorWithAlpha("#24313b", 0.98),
            borderTopWidth: 2 * scale,
            borderTopColor: colorWithAlpha("#6c7f8a", 0.28),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 348 * scale,
            width: 900 * scale,
            height: 10 * scale,
            backgroundColor: colorWithAlpha("#0d1318", 0.84),
          }}
        />

        <View
          style={{
            position: "absolute",
            left: 18 * scale,
            top: 332 * scale,
            width: 214 * scale,
            height: 14 * scale,
            backgroundColor: colorWithAlpha("#5a6771", 0.22),
            borderRadius: 10 * scale,
          }}
        />

        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: object.width * scale,
            height: object.height * scale,
            backgroundColor: colorWithAlpha("#05080d", cabinDim * 0.48),
          }}
        />
      </View>
    </View>
  );
}

function SpeakerGrille(context: DreamObjectRenderContext) {
  const { object, scale, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: object.width * scale,
          height: object.height * scale,
          borderRadius: 6 * scale,
          backgroundColor: "#27323b",
          borderWidth: 2 * scale,
          borderColor: "#56646f",
        }}
      />
      {Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 7 }, (_, col) => (
          <View
            key={`hole-${row}-${col}`}
            style={{
              position: "absolute",
              left: (6 + col * 6) * scale,
              top: (7 + row * 6) * scale,
              width: 2 * scale,
              height: 2 * scale,
              borderRadius: 1 * scale,
              backgroundColor: "#11171c",
            }}
          />
        )),
      )}
      <View
        style={{
          position: "absolute",
          left: 8 * scale,
          top: 6 * scale,
          width: 10 * scale,
          height: 3 * scale,
          borderRadius: 2 * scale,
          backgroundColor: "#8aa8b9",
          opacity: 0.45,
        }}
      />
    </View>
  );
}

function RustyTicketClip(context: DreamObjectRenderContext) {
  const { object, scale, activeFlags, now, helpers } = context;
  const rect = helpers.rect(object.y, object.x, object.width, object.height, scale);
  const clippedProgress = activeFlags.ticket_clipped
    ? v3Progress({ activeFlags, now }, "ticket_clipped", { durationMs: 1800 })
    : 0;
  const ticketVisible = activeFlags.has_ticket || activeFlags.ticket_clipped ? 1 : 0;

  return (
    <View style={[{ position: "absolute" }, rect]}>
      <View
        style={{
          position: "absolute",
          left: 12 * scale,
          top: 0,
          width: 4 * scale,
          height: 60 * scale,
          backgroundColor: "#71482b",
          borderRadius: 2 * scale,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 6 * scale,
          top: 10 * scale,
          width: 16 * scale,
          height: 10 * scale,
          borderTopLeftRadius: 8 * scale,
          borderTopRightRadius: 8 * scale,
          borderBottomLeftRadius: 3 * scale,
          borderBottomRightRadius: 3 * scale,
          borderWidth: 2 * scale,
          borderColor: "#986340",
          backgroundColor: "#523324",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: 2 * scale,
          top: (24 + 6 * clippedProgress) * scale,
          width: 22 * scale,
          height: 28 * scale,
          opacity: ticketVisible,
          transform: [{ rotate: `${-8 + 4 * clippedProgress}deg` }],
          backgroundColor: colorWithAlpha("#d1c4ab", 0.92),
          borderWidth: 1 * scale,
          borderColor: colorWithAlpha("#8f7f62", 0.7),
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 4 * scale,
            top: 5 * scale,
            width: 12 * scale,
            height: 1 * scale,
            backgroundColor: colorWithAlpha("#6f6350", 0.5),
          }}
        />
        <View
          style={{
            position: "absolute",
            left: 4 * scale,
            top: 9 * scale,
            width: 10 * scale,
            height: 1 * scale,
            backgroundColor: colorWithAlpha("#6f6350", 0.38),
          }}
        />
      </View>
      <View
        style={{
          position: "absolute",
          left: 11 * scale,
          top: 20 * scale,
          width: 6 * scale,
          height: 8 * scale,
          borderRadius: 4 * scale,
          backgroundColor: colorWithAlpha("#c4936a", 0.35),
        }}
      />
    </View>
  );
}

function SpeakerPulseNumbers(context: DreamEffectRenderContext) {
  const { effect, scale, now, palette } = context;
  const loop = v3Loop({ now }, effect.durationMs ?? 1800);
  const pulse = v3Yoyo(loop);
  const color = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? palette.text;

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
      }}
    >
      {[0, 1, 2].map((ring) => {
        const factor = (pulse + ring * 0.22) % 1;
        return (
          <View
            key={`ring-${ring}`}
            style={{
              position: "absolute",
              left: (22 - factor * 10) * scale,
              top: (16 - factor * 6) * scale,
              width: (22 + factor * 22) * scale,
              height: (14 + factor * 14) * scale,
              borderRadius: 999 * scale,
              borderWidth: 1 * scale,
              borderColor: colorWithAlpha(color, 0.25 - factor * 0.16),
            }}
          />
        );
      })}
      {["8", "1", "3", "0"].map((digit, index) => (
        <View
          key={`digit-${index}`}
          style={{
            position: "absolute",
            left: (38 + index * 9) * scale,
            top: (6 + (index % 2) * 6 + pulse * 3) * scale,
            width: 6 * scale,
            height: 10 * scale,
            opacity: 0.18 + 0.2 * ((index + pulse) % 1),
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 6 * scale,
              height: 2 * scale,
              backgroundColor: colorWithAlpha(secondary, 0.5),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 4 * scale,
              width: 6 * scale,
              height: 2 * scale,
              backgroundColor: colorWithAlpha(secondary, 0.4),
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 8 * scale,
              width: 6 * scale,
              height: 2 * scale,
              backgroundColor: colorWithAlpha(secondary, 0.32),
            }}
          />
          {digit ? null : null}
        </View>
      ))}
    </View>
  );
}

function SeatMicroSway(context: DreamEffectRenderContext) {
  const { effect, scale, now } = context;
  const swing = v3Oscillate({ now }, effect.durationMs ?? 2200, 6);

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
      }}
    >
      {[0, 1, 2].map((index) => (
        <View
          key={`trail-${index}`}
          style={{
            position: "absolute",
            left: (16 + index * 62 + (index - 1) * swing * 0.22) * scale,
            top: (18 + Math.abs(swing) * 0.6) * scale,
            width: 58 * scale,
            height: 90 * scale,
            borderRadius: 14 * scale,
            borderWidth: 1 * scale,
            borderColor: colorWithAlpha("#cad9e1", 0.06 + Math.abs(swing) * 0.014),
          }}
        />
      ))}
    </View>
  );
}

function WaterNotchMarks(context: DreamEffectRenderContext) {
  const { effect, scale, activeFlags, now, palette } = context;
  const progress = activeFlags.fish_seen
    ? v3Progress({ activeFlags, now }, "fish_seen", { durationMs: effect.durationMs ?? 2600, delayMs: 150 })
    : 0;
  const draining = activeFlags.water_drained
    ? v3Progress({ activeFlags, now }, "water_drained", { durationMs: effect.durationMs ?? 2600 })
    : 0;
  const combined = Math.max(progress * 0.35, draining);
  const color = effect.color ?? palette.glow;

  if (combined <= 0 || combined >= 1.02) {
    return null;
  }

  const stepCount = 5;
  const litSteps = Math.min(stepCount, Math.floor(combined * (stepCount + 0.9)));

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
      }}
    >
      {portholes.map((porthole, pIndex) =>
        Array.from({ length: stepCount }, (_, step) => {
          const y = porthole.top + 12 + step * 18;
          const visible = step <= litSteps;
          return (
            <View
              key={`mark-${pIndex}-${step}`}
              style={{
                position: "absolute",
                left: (porthole.left + porthole.size - 12) * scale,
                top: y * scale,
                width: 10 * scale,
                height: 2 * scale,
                opacity: visible ? 0.22 + step * 0.08 : 0.04,
                backgroundColor: colorWithAlpha(color, visible ? 0.85 : 0.2),
              }}
            />
          );
        }),
      )}
    </View>
  );
}

function RightwardSloshHighlight(context: DreamEffectRenderContext) {
  const { effect, scale, activeFlags, now, palette } = context;
  const progress = activeFlags.ticket_clipped
    ? v3Progress({ activeFlags, now }, "ticket_clipped", { durationMs: effect.durationMs ?? 1800 })
    : 0;
  const eased = v3EaseOut(progress);
  const color = effect.color ?? palette.glow;
  const secondary = effect.secondaryColor ?? palette.accent;

  if (eased <= 0) {
    return null;
  }

  return (
    <View
      style={{
        position: "absolute",
        left: effect.x * scale,
        top: effect.y * scale,
        width: effect.width * scale,
        height: effect.height * scale,
      }}
    >
      {portholes.map((porthole, index) => {
        const localLeft = porthole.left - 330;
        const localTop = porthole.top - 144;
        const streakWidth = 74 + index * 2;
        return (
          <React.Fragment key={`slosh-${index}`}>
            <View
              style={{
                position: "absolute",
                left: (localLeft + 18) * scale,
                top: (localTop + 34 - index * 1.6) * scale,
                width: streakWidth * scale,
                height: 8 * scale,
                backgroundColor: colorWithAlpha(color, 0.1 + 0.34 * (1 - progress)),
                transform: [{ rotate: `${10 * eased}deg` }],
                borderRadius: 8 * scale,
              }}
            />
            <View
              style={{
                position: "absolute",
                left: (localLeft + 52) * scale,
                top: (localTop + 88 + index * 2) * scale,
                width: 24 * scale,
                height: 36 * scale,
                backgroundColor: colorWithAlpha(secondary, 0.05 + 0.1 * (1 - progress)),
                transform: [{ rotate: `${18 * eased}deg` }],
                borderRadius: 12 * scale,
              }}
            />
          </React.Fragment>
        );
      })}
    </View>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "r3r2-ferry-window-aquarium-lab",
  gameId: "r3r2-ferry-window-aquarium-lab",
  needsContinuousClock: true,
  objectSprites: {
    ferry_cabin_window_system: FerryCabinWindowSystem,
    speaker_grille: SpeakerGrille,
    rusty_ticket_clip: RustyTicketClip,
  },
  effectTypes: {
    speaker_pulse_numbers: SpeakerPulseNumbers,
    seat_micro_sway: SeatMicroSway,
    water_notch_marks: WaterNotchMarks,
    rightward_slosh_highlight: RightwardSloshHighlight,
  },
  getActionLabel: (object) => {
    if (object.id === "middle-window-fish-hotspot") {
      return "Watch";
    }
    if (object.id === "drain-window-hotspot") {
      return "Wait";
    }
    if (object.id === "rusty-ticket-clip") {
      return "Clip Ticket";
    }
    return undefined;
  },
};
