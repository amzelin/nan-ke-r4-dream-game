import type { ReactNode } from "react";
import { View } from "react-native";

export interface V3FrameRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface V3OccludingFrameProps {
  children: ReactNode;
  frame: V3FrameRect;
  scale: number;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  depthColor?: string;
}

export function V3OccludingFrame({
  children,
  frame,
  scale,
  backgroundColor = "#0f172a",
  borderColor = "#64748b",
  borderWidth = 4,
  depthColor = "rgba(2, 6, 23, 0.72)",
}: V3OccludingFrameProps) {
  const border = borderWidth * scale;

  return (
    <View
      style={{
        backgroundColor,
        borderColor,
        borderWidth: border,
        height: frame.height * scale,
        left: frame.x * scale,
        overflow: "hidden",
        position: "absolute",
        top: frame.y * scale,
        width: frame.width * scale,
      }}
    >
      <View style={{ height: "100%", overflow: "hidden", position: "relative", width: "100%" }}>{children}</View>
      <View style={{ backgroundColor: depthColor, height: border, left: 0, position: "absolute", top: 0, width: "100%" }} />
      <View style={{ backgroundColor: depthColor, height: "100%", left: 0, position: "absolute", top: 0, width: border }} />
      <View style={{ backgroundColor: "rgba(248, 250, 252, 0.18)", height: border * 0.55, left: border, position: "absolute", top: border, width: frame.width * scale - border * 2 }} />
    </View>
  );
}

export interface V3AttachedGlowProps {
  color: string;
  height: number;
  left: number;
  opacity?: number;
  pulse?: number;
  scale: number;
  top: number;
  width: number;
}

export function V3AttachedGlow({ color, height, left, opacity = 0.18, pulse = 0, scale, top, width }: V3AttachedGlowProps) {
  const grow = 1 + pulse * 0.16;
  return (
    <View
      pointerEvents="none"
      style={{
        borderRadius: 999,
        height: height * grow * scale,
        left: (left - (width * (grow - 1)) / 2) * scale,
        position: "absolute",
        top: (top - (height * (grow - 1)) / 2) * scale,
        width: width * grow * scale,
      }}
    >
      <View
        style={{
          backgroundColor: color,
          borderRadius: 999,
          height: "100%",
          opacity: opacity * 0.45,
          position: "absolute",
          width: "100%",
        }}
      />
      <View
        style={{
          backgroundColor: color,
          borderRadius: 999,
          height: "62%",
          left: "19%",
          opacity: opacity * 0.72,
          position: "absolute",
          top: "19%",
          width: "62%",
        }}
      />
      <View
        style={{
          backgroundColor: color,
          borderRadius: 999,
          height: "26%",
          left: "37%",
          opacity,
          position: "absolute",
          top: "37%",
          width: "26%",
        }}
      />
    </View>
  );
}

export interface V3LightBeamProps {
  color: string;
  height: number;
  left: number;
  opacity?: number;
  rotate?: string;
  scale: number;
  top: number;
  width: number;
}

export function V3LightBeam({ color, height, left, opacity = 0.18, rotate = "0deg", scale, top, width }: V3LightBeamProps) {
  return (
    <View
      pointerEvents="none"
      style={{
        backgroundColor: color,
        height: height * scale,
        left: left * scale,
        opacity,
        position: "absolute",
        top: top * scale,
        transform: [{ rotate }],
        width: width * scale,
      }}
    />
  );
}

export interface V3ParticleFieldProps {
  color: string;
  count: number;
  height: number;
  left: number;
  opacity?: number;
  progress?: number;
  scale: number;
  top: number;
  width: number;
}

export function V3ParticleField({ color, count, height, left, opacity = 0.32, progress = 0, scale, top, width }: V3ParticleFieldProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => {
        const seedA = ((index * 37) % 100) / 100;
        const seedB = ((index * 61) % 100) / 100;
        const drift = progress * (0.22 + seedB * 0.62);
        return (
          <View
            key={`v3-particle-${index}`}
            pointerEvents="none"
            style={{
              backgroundColor: color,
              borderRadius: 999,
              height: (2 + (index % 3)) * scale,
              left: (left + width * ((seedA + drift) % 1)) * scale,
              opacity: opacity * (0.4 + seedB * 0.6),
              position: "absolute",
              top: (top + height * ((seedB + progress * 0.35) % 1)) * scale,
              width: (2 + (index % 3)) * scale,
            }}
          />
        );
      })}
    </>
  );
}

export interface V3RisingMotesProps {
  color: string;
  alternateColor?: string;
  count: number;
  drift?: number;
  height: number;
  left: number;
  opacity?: number;
  progress?: number;
  scale: number;
  top: number;
  width: number;
}

export function V3RisingMotes({
  alternateColor,
  color,
  count,
  drift = 26,
  height,
  left,
  opacity = 0.34,
  progress = 0,
  scale,
  top,
  width,
}: V3RisingMotesProps) {
  if (opacity <= 0 || progress <= 0) {
    return null;
  }

  return (
    <>
      {Array.from({ length: count }).map((_, index) => {
        const seedA = ((index * 23) % 100) / 100;
        const seedB = ((index * 71) % 100) / 100;
        const seedC = ((index * 41) % 100) / 100;
        const cycle = (progress + seedB) % 1;
        const ease = cycle * cycle * (3 - 2 * cycle);
        const moteWidth = 2 + (index % 2);
        const moteHeight = 2 + ((index + 1) % 3);
        const fade = 1 - Math.abs(cycle - 0.48) * 1.65;
        const x = left + seedA * width + (seedC - 0.5) * drift * ease;
        const y = top + height - ease * height;
        return (
          <View
            key={`v3-rising-mote-${index}`}
            pointerEvents="none"
            style={{
              backgroundColor: alternateColor && index % 3 === 0 ? alternateColor : color,
              borderRadius: 999,
              height: moteHeight * scale,
              left: x * scale,
              opacity: Math.max(0, opacity * fade),
              position: "absolute",
              top: y * scale,
              transform: [{ rotate: `${-12 + seedC * 24}deg` }],
              width: moteWidth * scale,
            }}
          />
        );
      })}
    </>
  );
}

export interface V3DriftingMotesProps {
  color: string;
  alternateColor?: string;
  count: number;
  drift?: number;
  height: number;
  left: number;
  opacity?: number;
  progress?: number;
  scale: number;
  stagger?: number;
  top: number;
  travelX?: number;
  travelY?: number;
  width: number;
}

export function V3DriftingMotes({
  alternateColor,
  color,
  count,
  drift = 24,
  height,
  left,
  opacity = 0.36,
  progress = 0,
  scale,
  stagger = 0.38,
  top,
  travelX = 0,
  travelY = 90,
  width,
}: V3DriftingMotesProps) {
  if (opacity <= 0 || progress <= 0) {
    return null;
  }

  return (
    <>
      {Array.from({ length: count }).map((_, index) => {
        const seedA = ((index * 31) % 100) / 100;
        const seedB = ((index * 59) % 100) / 100;
        const seedC = ((index * 83) % 100) / 100;
        const localProgress = Math.max(0, Math.min(1, progress * (1 + stagger) - seedB * stagger));
        const sway = Math.sin(localProgress * Math.PI * 2 + seedC * Math.PI * 2) * drift;
        const moteWidth = 4 + (index % 4);
        const moteHeight = 2 + (index % 2);
        const fadeIn = Math.min(1, localProgress * 5);
        const fadeOut = Math.max(0, 1 - Math.max(0, localProgress - 0.72) / 0.28);
        const x = left + seedA * width + travelX * localProgress + sway;
        const y = top + seedB * height * 0.32 + travelY * localProgress;
        return (
          <View
            key={`v3-drifting-mote-${index}`}
            pointerEvents="none"
            style={{
              backgroundColor: alternateColor && index % 3 === 0 ? alternateColor : color,
              borderRadius: 999,
              height: moteHeight * scale,
              left: x * scale,
              opacity: opacity * fadeIn * fadeOut,
              position: "absolute",
              top: y * scale,
              transform: [{ rotate: `${-34 + localProgress * 96 + seedC * 28}deg` }],
              width: moteWidth * scale,
            }}
          />
        );
      })}
    </>
  );
}
