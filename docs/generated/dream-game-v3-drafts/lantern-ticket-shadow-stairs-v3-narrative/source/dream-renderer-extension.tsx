import React from "react";
import { View, type ViewStyle } from "react-native";
import type {
  DreamRendererExtension,
  DreamObjectRenderContext,
  DreamEffectRenderContext,
} from "../../dream-renderer-extension";
import {
  v3EaseInOut,
  v3EaseOut,
  v3Loop,
  v3Oscillate,
  v3PendulumAngle,
  v3PointOnRotatedSegment,
  v3Progress,
} from "../../pixel-dream-v3-motion";

type Anchor = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  visibleWhenFlag?: string;
};

type WalkableZone = {
  id: string;
  anchorId?: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  endY?: number;
  enableDelayMs?: number;
  visibleWhenFlag?: string;
};

function getAnchors(context: DreamObjectRenderContext | DreamEffectRenderContext): Anchor[] {
  return (((context.level as { geometryAnchors?: Anchor[] }).geometryAnchors) ?? []) as Anchor[];
}

function getAnchor(
  context: DreamObjectRenderContext | DreamEffectRenderContext,
  id: string,
): Anchor | undefined {
  return getAnchors(context).find((anchor) => anchor.id === id);
}

function getWalkableZones(context: DreamObjectRenderContext): WalkableZone[] {
  return ((context.level.walkableZones ?? []) as WalkableZone[]);
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function shadowStepProgress(context: DreamObjectRenderContext, zone: WalkableZone): number {
  if (!context.activeFlags.sign_touched) {
    return 0;
  }
  return v3Progress(context, "sign_touched", {
    durationMs: 1200,
    delayMs: zone.enableDelayMs ?? 0,
  });
}

function AbsoluteRect(props: {
  left: number;
  top: number;
  width: number;
  height: number;
  children?: React.ReactNode;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  opacity?: number;
  overflow?: "hidden" | "visible";
  transform?: ViewStyle["transform"];
}) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: props.left,
        top: props.top,
        width: props.width,
        height: props.height,
        backgroundColor: props.backgroundColor,
        borderColor: props.borderColor,
        borderWidth: props.borderWidth,
        borderRadius: props.borderRadius,
        opacity: props.opacity,
        overflow: props.overflow,
        transform: props.transform,
      }}
    >
      {props.children}
    </View>
  );
}

function StationPlatformShellSprite(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const gate = getAnchor(context, "gate_sign_anchor");
  const lantern = getAnchor(context, "lantern_anchor");
  const signTouched = !!context.activeFlags.sign_touched;
  const shadowSweep = v3PendulumAngle(context, 3200, 10, 300);
  const floorShadowShift = v3Oscillate(context, 3200, 20, 300);
  const riverLoop = v3Loop({ now: context.now }, 3200);

  const gateLocal = gate
    ? {
        left: gate.x - object.x,
        top: gate.y - object.y,
        width: gate.width,
        height: gate.height,
      }
    : undefined;

  const lanternLocal = lantern
    ? {
        left: lantern.x - object.x,
        top: lantern.y - object.y,
        width: lantern.width,
        height: lantern.height,
      }
    : undefined;

  return (
    <View pointerEvents="none" style={{ position: "absolute", ...rect }}>
      <AbsoluteRect left={0} top={0} width={object.width} height={object.height} backgroundColor="transparent">
        <AbsoluteRect
          left={0}
          top={0}
          width={object.width}
          height={120}
          backgroundColor="#161a2b"
        />
        <AbsoluteRect
          left={0}
          top={56}
          width={object.width}
          height={18}
          backgroundColor="#2a3041"
          opacity={0.6}
        />
        <AbsoluteRect
          left={0}
          top={70}
          width={object.width}
          height={10}
          backgroundColor="#1f2434"
          opacity={0.9}
        />
        {Array.from({ length: 7 }).map((_, index) => (
          <AbsoluteRect
            key={`roof-beam-${index}`}
            left={40 + index * 132}
            top={74}
            width={12}
            height={90 + (index % 2) * 12}
            backgroundColor="#292e3e"
            opacity={0.85}
          />
        ))}

        {Array.from({ length: 5 }).map((_, index) => (
          <AbsoluteRect
            key={`far-lantern-${index}`}
            left={512 + index * 62}
            top={52 + (index % 2) * 8}
            width={28}
            height={38}
            backgroundColor="#533c23"
            borderColor="#816341"
            borderWidth={2}
            borderRadius={14}
            opacity={0.4 - index * 0.04}
          >
            <AbsoluteRect
              left={11}
              top={-14}
              width={4}
              height={16}
              backgroundColor="#403628"
              opacity={0.7}
            />
          </AbsoluteRect>
        ))}

        <AbsoluteRect
          left={0}
          top={390}
          width={object.width}
          height={36}
          backgroundColor="#202432"
        />
        <AbsoluteRect
          left={0}
          top={426}
          width={object.width}
          height={74}
          backgroundColor="#090b13"
        >
          {Array.from({ length: 10 }).map((_, index) => (
            <AbsoluteRect
              key={`river-sheen-${index}`}
              left={index * 108 - 40 + riverLoop * 48}
              top={16 + (index % 3) * 10}
              width={34}
              height={2}
              backgroundColor="#182032"
              opacity={0.3}
              transform={[{ rotate: "-8deg" }]}
            />
          ))}
        </AbsoluteRect>

        {Array.from({ length: 25 }).map((_, index) => (
          <AbsoluteRect
            key={`tile-${index}`}
            left={index * 38}
            top={390}
            width={34}
            height={34}
            backgroundColor={index % 2 === 0 ? "#343949" : "#2a2f3e"}
            borderColor="#474c5b"
            borderWidth={1}
          />
        ))}

        <AbsoluteRect
          left={760}
          top={390}
          width={96}
          height={34}
          backgroundColor="#1b1e29"
          borderColor="#3d4350"
          borderWidth={1}
        />
        <AbsoluteRect
          left={856}
          top={390}
          width={104}
          height={34}
          backgroundColor="#0d1017"
          borderColor="#262b36"
          borderWidth={1}
        />

        {gateLocal ? (
          <>
            <AbsoluteRect
              left={gateLocal.left + 20}
              top={gateLocal.top - 52}
              width={12}
              height={140}
              backgroundColor="#55596a"
            />
            <AbsoluteRect
              left={gateLocal.left + 58}
              top={gateLocal.top - 52}
              width={12}
              height={140}
              backgroundColor="#55596a"
            />
            <AbsoluteRect
              left={gateLocal.left + 14}
              top={gateLocal.top - 56}
              width={56}
              height={10}
              backgroundColor="#727687"
            />
            <AbsoluteRect
              left={gateLocal.left + 2}
              top={gateLocal.top + 8}
              width={70}
              height={56}
              backgroundColor="#3a2f22"
              borderColor="#d3b36a"
              borderWidth={3}
              borderRadius={6}
              transform={[{ rotate: "-4deg" }]}
            >
              <AbsoluteRect
                left={10}
                top={10}
                width={50}
                height={5}
                backgroundColor="#f0e3bd"
                opacity={0.9}
              />
              <AbsoluteRect
                left={10}
                top={21}
                width={44}
                height={4}
                backgroundColor="#d9c7a4"
                opacity={0.75}
              />
              <AbsoluteRect
                left={10}
                top={31}
                width={40}
                height={4}
                backgroundColor="#d9c7a4"
                opacity={0.75}
              />
            </AbsoluteRect>
            {signTouched ? (
              <AbsoluteRect
                left={gateLocal.left - 22}
                top={gateLocal.top + 48}
                width={132}
                height={10}
                backgroundColor="#0d0f16"
                opacity={0.5}
              />
            ) : null}
          </>
        ) : null}

        {lanternLocal ? (
          <>
            <AbsoluteRect
              left={lanternLocal.left + lanternLocal.width / 2 - 3}
              top={0}
              width={6}
              height={lanternLocal.top + 16}
              backgroundColor="#4f4433"
            />
            <AbsoluteRect
              left={lanternLocal.left + 38}
              top={108}
              width={160}
              height={52}
              backgroundColor="#0b0d14"
              opacity={0.34}
              borderRadius={26}
              transform={[
                { translateX: floorShadowShift },
                { rotate: `${shadowSweep * 0.55}deg` },
              ]}
            />
          </>
        ) : null}
      </AbsoluteRect>
    </View>
  );
}

function NearestGiantLanternSprite(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const signProgress = context.activeFlags.sign_touched
    ? v3Progress(context, "sign_touched", { durationMs: 1400 })
    : 0;
  const baseAngle = v3PendulumAngle(context, 3200, 9, 300);
  const liftAngle = -16 * v3EaseOut(signProgress);
  const lanternAngle = baseAngle + liftAngle;
  const bodyTop = 18;
  const pivotX = object.width / 2;
  const pivotY = -28;
  const doorOpen = context.activeFlags.sign_touched
    ? v3Progress(context, "sign_touched", { durationMs: 700, delayMs: 980 })
    : 0;

  const leftBottom = v3PointOnRotatedSegment(pivotX, pivotY, 188, lanternAngle, 90);
  const rightBottom = v3PointOnRotatedSegment(pivotX, pivotY, 188, lanternAngle, 90);
  const ticketBob = v3Oscillate(context, 1900, 4, 180);

  return (
    <View pointerEvents="none" style={{ position: "absolute", ...rect }}>
      <AbsoluteRect left={pivotX - 3} top={0} width={6} height={34} backgroundColor="#544832" />
      <AbsoluteRect
        left={pivotX - 46}
        top={18}
        width={92}
        height={10}
        backgroundColor="#6f5f46"
        borderRadius={5}
        transform={[{ rotate: `${lanternAngle * 0.35}deg` }]}
      />
      <AbsoluteRect
        left={26}
        top={bodyTop}
        width={198}
        height={170}
        backgroundColor="#87633e"
        borderColor="#d4b37d"
        borderWidth={3}
        borderRadius={86}
        transform={[{ rotate: `${lanternAngle}deg` }]}
        overflow="hidden"
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <AbsoluteRect
            key={`rib-${index}`}
            left={18 + index * 22}
            top={12}
            width={4}
            height={140}
            backgroundColor="#c8a16d"
            opacity={0.42}
          />
        ))}
        <AbsoluteRect
          left={18}
          top={18}
          width={162}
          height={114}
          backgroundColor="#b98e5f"
          borderRadius={60}
          opacity={0.46}
        />
        <AbsoluteRect
          left={88}
          top={38 + ticketBob}
          width={28}
          height={18}
          backgroundColor={palette.glow}
          borderColor="#fff7d0"
          borderWidth={2}
          borderRadius={3}
          opacity={0.96}
          transform={[{ rotate: "-8deg" }]}
        />
        <AbsoluteRect
          left={100}
          top={58}
          width={3}
          height={82}
          backgroundColor="#a0886d"
          opacity={0.52}
        />
        <AbsoluteRect
          left={72}
          top={120}
          width={54}
          height={34}
          backgroundColor="#4b3627"
          borderColor="#d8bc94"
          borderWidth={2}
          borderRadius={0}
        />
        <AbsoluteRect
          left={84}
          top={130}
          width={30}
          height={26}
          backgroundColor="#2a1c15"
          borderColor="#f0dbb9"
          borderWidth={2}
          overflow="hidden"
        >
          <AbsoluteRect
            left={16}
            top={0}
            width={16}
            height={26}
            backgroundColor="#8f6d49"
            transform={[{ translateX: 14 * doorOpen }]}
          />
        </AbsoluteRect>
      </AbsoluteRect>

      <AbsoluteRect
        left={74}
        top={176}
        width={102}
        height={26}
        backgroundColor="#2f231a"
        borderColor="#d3b36a"
        borderWidth={2}
        borderRadius={12}
        opacity={0.92}
        transform={[{ rotate: `${lanternAngle * 0.8}deg` }]}
      />
      <AbsoluteRect
        left={86}
        top={188}
        width={78}
        height={8}
        backgroundColor="#0b0d13"
        borderRadius={4}
        opacity={0.74}
        transform={[{ rotate: `${lanternAngle * 0.8}deg` }]}
      />

      <AbsoluteRect
        left={104}
        top={188}
        width={44}
        height={52}
        borderColor="#e2d0ae"
        borderWidth={2}
        overflow="hidden"
        opacity={context.activeFlags.sign_touched ? 0.96 : 0.72}
        transform={[{ rotate: `${lanternAngle * 0.8}deg` }]}
      >
        <AbsoluteRect left={0} top={0} width={44} height={52} backgroundColor="#2e2118" />
        <AbsoluteRect
          left={22}
          top={0}
          width={22}
          height={52}
          backgroundColor="#8c6a45"
          transform={[{ translateX: 18 * doorOpen }]}
        />
      </AbsoluteRect>
    </View>
  );
}

function ShadowStairSurfaceSprite(context: DreamObjectRenderContext) {
  const { object, scale, palette } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const zones = getWalkableZones(context);
  const objectAnchorId = (object as { anchorId?: string }).anchorId;
  const zone = zones.find(
    (candidate) =>
      candidate.anchorId === objectAnchorId ||
      candidate.id.startsWith(context.object.id.replace("_obj", "_zone").replace("_anchor", "")),
  );
  const progress = zone ? shadowStepProgress(context, zone) : 1;
  if (progress <= 0.001) {
    return undefined;
  }

  const reveal = v3EaseOut(progress);
  const quiver = v3Oscillate(context, 2100, 2, object.x * 3 + object.y * 2);
  const settle = 1 - progress;
  const topLip = 3 + 1.5 * (1 - reveal);

  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        ...rect,
        opacity: 0.18 + reveal * 0.82,
        transform: [{ translateY: (1 - reveal) * 10 + quiver * settle }],
      }}
    >
      <AbsoluteRect
        left={0}
        top={6}
        width={object.width}
        height={10}
        backgroundColor="#090a11"
        borderColor="#2c3040"
        borderWidth={1}
        borderRadius={7}
      />
      <AbsoluteRect
        left={4}
        top={4}
        width={object.width - 8}
        height={topLip}
        backgroundColor="#2a2d39"
        opacity={0.7}
        borderRadius={3}
      />
      <AbsoluteRect
        left={6}
        top={7}
        width={Math.max(10, object.width - 18)}
        height={4}
        backgroundColor="#131722"
        opacity={0.7}
        borderRadius={2}
        transform={[{ translateX: quiver }]}
      />
      <AbsoluteRect
        left={object.width * 0.56}
        top={3}
        width={object.width * 0.28}
        height={5}
        backgroundColor="#353847"
        opacity={0.55}
        borderRadius={3}
        transform={[{ translateX: quiver * 0.5 }]}
      />
    </View>
  );
}

function LanternWaitingRoomSystemSprite(context: DreamObjectRenderContext) {
  const { object, scale, palette, activeFlags } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const windowAnchor = getAnchor(context, "window_anchor");
  const doorAnchor = getAnchor(context, "paper_door_inside_anchor");
  const ticketClipAnchor = getAnchor(context, "ticket_clip_anchor");
  const punched = !!activeFlags.ticket_punched;
  const ticketTaken = !!activeFlags.ticket_taken;
  const glideProgress = punched
    ? v3Progress(context, "ticket_punched", { durationMs: 3800 })
    : 0;
  const ropeTension = v3EaseOut(clamp01(glideProgress * 1.2));
  const carriageDrift = glideProgress * 90;
  const lampLoop = v3Loop({ now: context.now }, 3400);
  const roomSway = punched ? 0 : v3PendulumAngle(context, 3600, 2.2, 180);

  const windowLocal = windowAnchor
    ? {
        left: windowAnchor.x - object.x,
        top: windowAnchor.y - object.y,
        width: windowAnchor.width,
        height: windowAnchor.height,
      }
    : undefined;

  const doorLocal = doorAnchor
    ? {
        left: doorAnchor.x - object.x,
        top: doorAnchor.y - object.y,
        width: doorAnchor.width,
        height: doorAnchor.height,
      }
    : undefined;

  const clipLocal = ticketClipAnchor
    ? {
        left: ticketClipAnchor.x - object.x,
        top: ticketClipAnchor.y - object.y,
        width: ticketClipAnchor.width,
        height: ticketClipAnchor.height,
      }
    : undefined;

  return (
    <View pointerEvents="none" style={{ position: "absolute", ...rect }}>
      <AbsoluteRect left={0} top={0} width={object.width} height={object.height} backgroundColor="#3a2b33">
        <AbsoluteRect
          left={32}
          top={20}
          width={object.width - 64}
          height={object.height - 48}
          backgroundColor="#5a424a"
          borderColor="#d8b16b"
          borderWidth={3}
          borderRadius={140}
          transform={[{ rotate: `${roomSway}deg` }]}
        >
          <AbsoluteRect
            left={38}
            top={28}
            width={object.width - 140}
            height={object.height - 90}
            backgroundColor="#6a5058"
            borderRadius={120}
            opacity={0.65}
          />
          {Array.from({ length: 9 }).map((_, index) => (
            <AbsoluteRect
              key={`shell-rib-${index}`}
              left={52 + index * 64}
              top={24}
              width={5}
              height={object.height - 96}
              backgroundColor="#8c726d"
              opacity={0.44}
            />
          ))}
        </AbsoluteRect>

        {Array.from({ length: 3 }).map((_, index) => (
          <AbsoluteRect
            key={`outer-rope-${index}`}
            left={122 + index * 272 - ropeTension * index * 8}
            top={0}
            width={4}
            height={104 + index * 6}
            backgroundColor={punched ? "#d9be82" : "#8b7861"}
            transform={[{ rotate: `${punched ? -6 + index * 6 : -10 + index * 10}deg` }]}
          />
        ))}

        <AbsoluteRect
          left={84}
          top={336}
          width={584}
          height={42}
          backgroundColor="#4a3539"
          borderColor="#816a68"
          borderWidth={2}
        />
        <AbsoluteRect
          left={72}
          top={376}
          width={610}
          height={18}
          backgroundColor="#2c2025"
        />

        {clipLocal ? (
          <>
            <AbsoluteRect
              left={clipLocal.left + 8}
              top={clipLocal.top + 10}
              width={14}
              height={48}
              backgroundColor="#c8b390"
              opacity={0.84}
            />
            <AbsoluteRect
              left={clipLocal.left + 30}
              top={clipLocal.top + 8}
              width={14}
              height={54}
              backgroundColor="#c8b390"
              opacity={0.84}
            />
            <AbsoluteRect
              left={clipLocal.left + 52}
              top={clipLocal.top + 12}
              width={14}
              height={46}
              backgroundColor="#c8b390"
              opacity={0.84}
            />
            {!ticketTaken ? (
              <AbsoluteRect
                left={clipLocal.left + 20}
                top={clipLocal.top + 22}
                width={34}
                height={22}
                backgroundColor={palette.glow}
                borderColor="#fff8d7"
                borderWidth={2}
                borderRadius={3}
                transform={[{ rotate: "-6deg" }]}
              />
            ) : null}
          </>
        ) : null}

        {Array.from({ length: 3 }).map((_, index) => (
          <View
            key={`hanging-chair-${index}`}
            pointerEvents="none"
            style={{
              position: "absolute",
              left: 214 + index * 136,
              top: 56,
              width: 52,
              height: 118,
              transform: [{ rotate: `${(index - 1) * 6 + (punched ? 2 : roomSway)}deg` }],
            }}
          >
            <AbsoluteRect left={18} top={0} width={3} height={54} backgroundColor="#8f7a63" />
            <AbsoluteRect left={31} top={0} width={3} height={54} backgroundColor="#8f7a63" />
            <AbsoluteRect left={4} top={54} width={44} height={10} backgroundColor="#b09365" />
            <AbsoluteRect left={8} top={64} width={36} height={20} backgroundColor="#5a3f2a" />
          </View>
        ))}

        {doorLocal ? (
          <AbsoluteRect
            left={doorLocal.left}
            top={doorLocal.top}
            width={doorLocal.width}
            height={doorLocal.height}
            borderColor="#e2cfab"
            borderWidth={3}
            overflow="hidden"
          >
            <AbsoluteRect left={0} top={0} width={doorLocal.width} height={doorLocal.height} backgroundColor="#2d2021" />
            <AbsoluteRect
              left={doorLocal.width * 0.44}
              top={0}
              width={doorLocal.width * 0.56}
              height={doorLocal.height}
              backgroundColor="#7c6147"
            />
            <AbsoluteRect
              left={doorLocal.width * 0.18}
              top={24}
              width={18}
              height={120}
              backgroundColor="#1a1316"
              opacity={0.65}
            />
          </AbsoluteRect>
        ) : null}

        {windowLocal ? (
          <AbsoluteRect
            left={windowLocal.left}
            top={windowLocal.top}
            width={windowLocal.width}
            height={windowLocal.height}
            borderColor="#ead6b0"
            borderWidth={4}
            overflow="hidden"
            backgroundColor="#181722"
          >
            <AbsoluteRect
              left={0}
              top={0}
              width={windowLocal.width}
              height={windowLocal.height}
              backgroundColor="#181722"
            />
            {!punched ? (
              <>
                <AbsoluteRect
                  left={24 - carriageDrift}
                  top={30}
                  width={124}
                  height={28}
                  backgroundColor="#3f3342"
                  opacity={0.55}
                />
                <AbsoluteRect
                  left={18 - carriageDrift * 0.5}
                  top={102}
                  width={160}
                  height={64}
                  backgroundColor="#0a0b12"
                />
                <AbsoluteRect
                  left={70 - carriageDrift * 0.7}
                  top={68}
                  width={56}
                  height={10}
                  backgroundColor="#6a563c"
                  opacity={0.5}
                />
                <AbsoluteRect
                  left={78 - carriageDrift * 0.7}
                  top={82}
                  width={42}
                  height={6}
                  backgroundColor="#8f7750"
                  opacity={0.42}
                />
              </>
            ) : (
              <>
                {Array.from({ length: 5 }).map((_, index) => {
                  const x = ((index * 78 - carriageDrift - lampLoop * 84) % 430) - 90;
                  return (
                    <View
                      key={`inverted-lamp-${index}`}
                      pointerEvents="none"
                      style={{ position: "absolute", left: x, top: -8, width: 64, height: 120 }}
                    >
                      <AbsoluteRect left={30} top={0} width={4} height={54} backgroundColor="#8c7b63" />
                      <AbsoluteRect left={18} top={52} width={28} height={22} backgroundColor="#d9b66d" borderRadius={12} opacity={0.85} />
                      <AbsoluteRect left={10} top={72} width={44} height={10} backgroundColor="#403744" borderRadius={5} opacity={0.7} />
                    </View>
                  );
                })}
                <AbsoluteRect
                  left={-10}
                  top={94}
                  width={220}
                  height={82}
                  backgroundColor="#090b12"
                />
              </>
            )}
          </AbsoluteRect>
        ) : null}
      </AbsoluteRect>
    </View>
  );
}

function PunchMachineSprite(context: DreamObjectRenderContext) {
  const { object, scale, palette, activeFlags } = context;
  const rect = context.helpers.rect(object.y, object.x, object.width, object.height, scale);
  const taken = !!activeFlags.ticket_taken;
  const punched = !!activeFlags.ticket_punched;
  const punchProgress = punched
    ? v3Progress(context, "ticket_punched", { durationMs: 800 })
    : 0;
  const pulse = 0.5 + 0.5 * v3EaseInOut(v3Loop({ now: context.now }, 1600));
  const carriageGlow = taken && !punched ? 0.4 + pulse * 0.35 : 0.15;

  return (
    <View pointerEvents="none" style={{ position: "absolute", ...rect }}>
      <AbsoluteRect
        left={14}
        top={22}
        width={90}
        height={36}
        backgroundColor="#44333a"
        borderColor="#b59563"
        borderWidth={3}
        borderRadius={8}
      >
        <AbsoluteRect
          left={18}
          top={-12}
          width={56}
          height={18}
          backgroundColor="#7d6660"
          borderColor="#d9c09a"
          borderWidth={2}
          borderRadius={4}
        />
        <AbsoluteRect
          left={39}
          top={-4}
          width={14}
          height={24}
          backgroundColor={taken ? palette.glow : "#6a564a"}
          opacity={carriageGlow}
        />
        <AbsoluteRect
          left={12}
          top={8}
          width={66}
          height={10}
          backgroundColor="#271c20"
          borderRadius={4}
        />
        <AbsoluteRect
          left={68}
          top={4}
          width={12}
          height={22}
          backgroundColor="#d6b16d"
          transform={[{ translateY: 6 * punchProgress }]}
        />
      </AbsoluteRect>
      <AbsoluteRect
        left={24}
        top={58}
        width={70}
        height={10}
        backgroundColor="#2b1f23"
        borderRadius={4}
      />
      <AbsoluteRect
        left={48}
        top={8}
        width={10}
        height={18}
        backgroundColor="#836b5e"
      />
    </View>
  );
}

function LanternShadowQuiverEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const rect = context.helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const color = effect.color ?? context.palette.shadow;
  const secondary = effect.secondaryColor ?? context.palette.mid;
  const loop = v3Loop({ now: context.now }, effect.durationMs || 2200);
  const phase = 0.5 - Math.abs(loop - 0.5);
  const alpha = 0.14 + phase * 0.18;
  const bands = context.effect.id === "shadow_stair_quiver" ? 6 : 3;

  return (
    <View pointerEvents="none" style={{ position: "absolute", ...rect, opacity: 0.95 }}>
      {Array.from({ length: bands }).map((_, index) => {
        const width = effect.width - index * 18;
        const localTop = index * (effect.height / (bands + 1));
        const shift = v3Oscillate(context, 1800 + index * 120, 3 + index, index * 120);
        return (
          <AbsoluteRect
            key={`quiver-band-${index}`}
            left={Math.max(0, 8 + index * 6 + shift)}
            top={localTop}
            width={Math.max(20, width)}
            height={index === 0 ? 18 : 12}
            backgroundColor={index % 2 === 0 ? color : secondary}
            opacity={alpha - index * 0.018}
            borderRadius={12}
            transform={[{ rotate: `${-4 + index * 1.2}deg` }]}
          />
        );
      })}
    </View>
  );
}

function TicketGlowEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const rect = context.helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const glow = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? "#fff7d2";
  const loop = v3Loop({ now: context.now }, effect.durationMs || 1800);
  const pulse = 0.55 + 0.45 * v3EaseInOut(loop);

  return (
    <View pointerEvents="none" style={{ position: "absolute", ...rect }}>
      <AbsoluteRect
        left={0}
        top={2}
        width={effect.width}
        height={effect.height - 4}
        backgroundColor={glow}
        opacity={0.16 + pulse * 0.2}
        borderRadius={effect.height / 2}
      />
      <AbsoluteRect
        left={effect.width * 0.14}
        top={effect.height * 0.16}
        width={effect.width * 0.72}
        height={effect.height * 0.68}
        backgroundColor={secondary}
        opacity={0.32 + pulse * 0.35}
        borderRadius={8}
      />
      <AbsoluteRect
        left={effect.width * 0.3}
        top={effect.height * 0.34}
        width={effect.width * 0.4}
        height={effect.height * 0.28}
        backgroundColor="#fffef1"
        opacity={0.6 + pulse * 0.25}
        borderRadius={4}
      />
    </View>
  );
}

function RopeTensionSnapEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const rect = context.helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const color = effect.color ?? context.palette.accent;
  const secondary = effect.secondaryColor ?? context.palette.glow;
  const progress = context.activeFlags.ticket_punched
    ? v3Progress(context, "ticket_punched", { durationMs: effect.durationMs || 1400 })
    : 0;
  if (progress <= 0.001) {
    return undefined;
  }
  const snap = v3EaseOut(progress);
  const count = typeof (effect as { count?: number }).count === "number" ? (effect as { count?: number }).count ?? 6 : 6;

  return (
    <View pointerEvents="none" style={{ position: "absolute", ...rect, opacity: 1 - progress * 0.25 }}>
      {Array.from({ length: count }).map((_, index) => (
        <AbsoluteRect
          key={`rope-snap-${index}`}
          left={12 + index * ((effect.width - 24) / count)}
          top={44 - snap * 18 + index * 2}
          width={2}
          height={56 + snap * 28}
          backgroundColor={index % 2 === 0 ? color : secondary}
          opacity={0.35 + (1 - Math.abs(index - count / 2) / count) * 0.45}
          transform={[{ rotate: `${-12 + index * 5}deg` }]}
        />
      ))}
      <AbsoluteRect
        left={effect.width * 0.22}
        top={84 - snap * 22}
        width={effect.width * 0.56}
        height={4}
        backgroundColor={secondary}
        opacity={0.28 + snap * 0.3}
        borderRadius={2}
      />
    </View>
  );
}

function PunchedLightPathEffect(context: DreamEffectRenderContext) {
  const { effect, scale } = context;
  const rect = context.helpers.rect(effect.y, effect.x, effect.width, effect.height, scale);
  const color = effect.color ?? context.palette.glow;
  const secondary = effect.secondaryColor ?? "#fff9d8";
  const progress = context.activeFlags.ticket_punched
    ? v3Progress(context, "ticket_punched", { durationMs: effect.durationMs || 2600 })
    : 0;
  if (progress <= 0.001) {
    return undefined;
  }

  const reveal = v3EaseOut(progress);
  const shimmer = v3Loop({ now: context.now }, 1800);
  const headX = effect.width * reveal;

  return (
    <View pointerEvents="none" style={{ position: "absolute", ...rect }}>
      <AbsoluteRect
        left={0}
        top={effect.height * 0.45}
        width={headX}
        height={4}
        backgroundColor={color}
        opacity={0.55 + 0.2 * shimmer}
        borderRadius={2}
      />
      <AbsoluteRect
        left={0}
        top={effect.height * 0.34}
        width={headX}
        height={10}
        backgroundColor={secondary}
        opacity={0.16 + 0.1 * shimmer}
        borderRadius={5}
      />
      <AbsoluteRect
        left={Math.max(0, headX - 16)}
        top={effect.height * 0.28}
        width={16}
        height={16}
        backgroundColor="#fffef1"
        opacity={0.75}
        borderRadius={8}
      />
      {Array.from({ length: 5 }).map((_, index) => {
        const x = Math.max(0, headX - 110 + index * 26 + shimmer * 12);
        return (
          <AbsoluteRect
            key={`path-speck-${index}`}
            left={x}
            top={effect.height * 0.4 - (index % 2) * 4}
            width={6}
            height={6}
            backgroundColor={index % 2 === 0 ? secondary : color}
            opacity={0.35}
            borderRadius={3}
          />
        );
      })}
    </View>
  );
}

export const dreamRendererExtension: DreamRendererExtension = {
  id: "lantern-ticket-shadow-stairs-v3-narrative-lab",
  gameId: "lantern-ticket-shadow-stairs-v3-narrative-lab",
  needsContinuousClock: true,
  objectSprites: {
    station_platform_shell: (context) => <StationPlatformShellSprite {...context} />,
    nearest_giant_lantern: (context) => <NearestGiantLanternSprite {...context} />,
    shadow_stair_surface: (context) => <ShadowStairSurfaceSprite {...context} />,
    lantern_waiting_room_system: (context) => <LanternWaitingRoomSystemSprite {...context} />,
    punch_machine: (context) => <PunchMachineSprite {...context} />,
  },
  effectTypes: {
    lantern_shadow_quiver: (context) => <LanternShadowQuiverEffect {...context} />,
    ticket_glow: (context) => <TicketGlowEffect {...context} />,
    rope_tension_snap: (context) => <RopeTensionSnapEffect {...context} />,
    punched_light_path: (context) => <PunchedLightPathEffect {...context} />,
  },
  getActionLabel: (object) => {
    if (object.id === "gate_sign_hotspot") return "触碰";
    if (object.id === "paper_door_hotspot") return "进门";
    if (object.id === "glowing_ticket_collect_spot") return "拿取";
    if (object.id === "ticket_slot_hotspot") return "打孔";
    if (object.id === "light_path_hotspot") return "前往";
    return undefined;
  },
};
