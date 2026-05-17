import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import type {
  PixelDreamCollectibleSpec,
  PixelDreamGameSpec,
  PixelDreamLevelSpec,
  PixelDreamPlatformSpec,
  PixelDreamPropSpec,
  PixelDreamVisualEffectSpec,
} from "../game/pixel-dream-game-spec";

const viewportWidth = 960;
const viewportHeight = 540;
const playerWidth = 34;
const playerHeight = 52;
const gravity = 0.82;
const moveSpeed = 5.4;
const jumpVelocity = -14.2;
const detailTileSize = 16;

interface PixelDreamSideScrollerProps {
  spec: PixelDreamGameSpec;
}

interface PlayerState {
  x: number;
  y: number;
  vy: number;
  facing: "left" | "right";
  grounded: boolean;
}

interface ControlsState {
  left: boolean;
  right: boolean;
  jump: boolean;
}

interface KeyboardLikeEvent {
  key?: string;
  repeat?: boolean;
  preventDefault?: () => void;
}

export function PixelDreamSideScroller({ spec }: PixelDreamSideScrollerProps) {
  const startLevelIndex = useMemo(() => {
    const foundIndex = spec.levels.findIndex((level) => level.id === spec.player.startLevelId);
    return foundIndex >= 0 ? foundIndex : 0;
  }, [spec.levels, spec.player.startLevelId]);
  const [levelIndex, setLevelIndex] = useState(startLevelIndex);
  const level = spec.levels[levelIndex] ?? spec.levels[0];
  const [stageWidth, setStageWidth] = useState(0);
  const scale = stageWidth > 0 ? stageWidth / viewportWidth : 1;
  const [player, setPlayer] = useState<PlayerState>(() => createPlayerState(level));
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const [activeFlags, setActiveFlags] = useState<Record<string, number>>({});
  const [dialogue, setDialogue] = useState(level.objective);
  const [endingId, setEndingId] = useState<string | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const controlsRef = useRef<ControlsState>({ left: false, right: false, jump: false });
  const playerRef = useRef(player);
  const levelRef = useRef(level);
  const collectedRef = useRef(collectedIds);
  const activeFlagsRef = useRef(activeFlags);

  useEffect(() => {
    playerRef.current = player;
  }, [player]);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  useEffect(() => {
    collectedRef.current = collectedIds;
  }, [collectedIds]);

  useEffect(() => {
    activeFlagsRef.current = activeFlags;
  }, [activeFlags]);

  const goToLevel = useCallback(
    (nextLevelId: string) => {
      const nextIndex = spec.levels.findIndex((candidate) => candidate.id === nextLevelId);
      if (nextIndex < 0) {
        return;
      }

      const nextLevel = spec.levels[nextIndex];
      const nextPlayer = createPlayerState(nextLevel);
      setLevelIndex(nextIndex);
      setPlayer(nextPlayer);
      playerRef.current = nextPlayer;
      levelRef.current = nextLevel;
      setDialogue(nextLevel.objective);
    },
    [spec.levels],
  );

  const finishDream = useCallback(() => {
    const ending = collectedRef.current.length >= 3 ? "follow" : "release";
    setEndingId(ending);
    const endingText = spec.endings.find((item) => item.id === ending);
    setDialogue(endingText?.text ?? "梦在这里轻轻收束。");
  }, [spec.endings]);

  const interact = useCallback(() => {
    if (endingId) {
      return;
    }

    const currentLevel = levelRef.current;
    const currentPlayer = playerRef.current;
    const currentFlags = activeFlagsRef.current;
    const playerCenterX = currentPlayer.x + playerWidth / 2;
    const nearbyProps = currentLevel.props.filter((prop) => isPropVisible(prop, currentFlags) && isNear(playerCenterX, currentPlayer.y, prop));
    const isNearExit = Math.abs(playerCenterX - currentLevel.exit.x) <= 96;
    const exitRequirementMet = !currentLevel.exit.requiresFlag || currentFlags[currentLevel.exit.requiresFlag] !== undefined;
    const requiredInteractiveProp = currentLevel.exit.requiresFlag
      ? nearbyProps.find(
          (prop) =>
            prop.interaction?.triggerFlag === currentLevel.exit.requiresFlag &&
            currentFlags[currentLevel.exit.requiresFlag ?? ""] === undefined,
        )
      : undefined;

    if (requiredInteractiveProp?.interaction) {
      const interaction = requiredInteractiveProp.interaction;
      const nextFlags = {
        ...activeFlagsRef.current,
        [interaction.triggerFlag]: Date.now(),
      };
      activeFlagsRef.current = nextFlags;
      setActiveFlags(nextFlags);
      setDialogue(`${requiredInteractiveProp.label}：${interaction.message}`);
      return;
    }

    if (isNearExit && exitRequirementMet) {
      setDialogue(currentLevel.exit.message);
      if (currentLevel.exit.nextLevelId) {
        windowSetTimeout(() => goToLevel(currentLevel.exit.nextLevelId ?? ""), 260);
      } else {
        windowSetTimeout(finishDream, 260);
      }
      return;
    }

    const nearbyInteractiveProp = nearbyProps.find(
      (prop) => prop.interaction && currentFlags[prop.interaction.triggerFlag] === undefined,
    );
    if (nearbyInteractiveProp?.interaction) {
      const interaction = nearbyInteractiveProp.interaction;
      const nextFlags = {
        ...activeFlagsRef.current,
        [interaction.triggerFlag]: Date.now(),
      };
      activeFlagsRef.current = nextFlags;
      setActiveFlags(nextFlags);
      setDialogue(`${nearbyInteractiveProp.label}：${interaction.message}`);
      return;
    }

    if (isNearExit && !exitRequirementMet) {
      setDialogue(currentLevel.exit.requiresMessage ?? "这里还没准备好，梦还在等一个信号。");
      return;
    }

    const nearbyTriggeredInteractiveProp = nearbyProps.find(
      (prop) => prop.interaction && currentFlags[prop.interaction.triggerFlag] !== undefined,
    );
    if (nearbyTriggeredInteractiveProp?.interaction) {
      setDialogue(`${nearbyTriggeredInteractiveProp.label}：${nearbyTriggeredInteractiveProp.interaction.repeatMessage}`);
      return;
    }

    const nearbyProp = nearbyProps[0];
    if (nearbyProp) {
      setDialogue(`${nearbyProp.label}：${nearbyProp.message}`);
      return;
    }

    setDialogue("这里暂时没有回应。梦里的安静也像一种线索。");
  }, [endingId, finishDream, goToLevel]);

  useEffect(() => {
    if (Platform.OS !== "web") {
      return undefined;
    }

    const keyboardTarget = globalThis as unknown as {
      addEventListener?: (type: string, listener: (event: KeyboardLikeEvent) => void) => void;
      removeEventListener?: (type: string, listener: (event: KeyboardLikeEvent) => void) => void;
    };

    const setKey = (event: KeyboardLikeEvent, pressed: boolean) => {
      const key = event.key?.toLowerCase();
      if (!key) {
        return;
      }

      if (["arrowleft", "a"].includes(key)) {
        controlsRef.current.left = pressed;
        event.preventDefault?.();
      }
      if (["arrowright", "d"].includes(key)) {
        controlsRef.current.right = pressed;
        event.preventDefault?.();
      }
      if ([" ", "spacebar", "w", "arrowup"].includes(key)) {
        controlsRef.current.jump = pressed;
        event.preventDefault?.();
      }
      if (key === "e" && pressed && !event.repeat) {
        interact();
        event.preventDefault?.();
      }
    };

    const handleKeyDown = (event: KeyboardLikeEvent) => setKey(event, true);
    const handleKeyUp = (event: KeyboardLikeEvent) => setKey(event, false);
    keyboardTarget.addEventListener?.("keydown", handleKeyDown);
    keyboardTarget.addEventListener?.("keyup", handleKeyUp);

    return () => {
      keyboardTarget.removeEventListener?.("keydown", handleKeyDown);
      keyboardTarget.removeEventListener?.("keyup", handleKeyUp);
    };
  }, [interact]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (endingId) {
        return;
      }

      setClock(Date.now());
      const currentLevel = levelRef.current;
      const controls = controlsRef.current;
      const currentPlayer = playerRef.current;
      const nextPlayer = stepPlayer(currentPlayer, currentLevel, controls);
      const pickedCollectible = currentLevel.collectibles.find(
        (collectible) =>
          !collectedRef.current.includes(collectible.id) &&
          Math.abs(nextPlayer.x + playerWidth / 2 - collectible.x) <= 42 &&
          Math.abs(nextPlayer.y + playerHeight / 2 - collectible.y) <= 58,
      );

      if (pickedCollectible) {
        const nextCollected = [...collectedRef.current, pickedCollectible.id];
        collectedRef.current = nextCollected;
        setCollectedIds(nextCollected);
        setDialogue(`${pickedCollectible.label}：${pickedCollectible.message}`);
      }

      playerRef.current = nextPlayer;
      setPlayer(nextPlayer);
    }, 16);

    return () => clearInterval(intervalId);
  }, [endingId]);

  const ending = endingId ? spec.endings.find((item) => item.id === endingId) : null;
  const cameraX = Math.min(Math.max(player.x - viewportWidth * 0.42, 0), Math.max(level.width - viewportWidth, 0));

  return (
    <View style={styles.shell}>
      <View style={styles.topBar}>
        <View style={styles.titleBlock}>
          <Text style={styles.eyebrow}>像素梦境原型</Text>
          <Text style={styles.title}>{spec.title}</Text>
          <Text style={styles.subtitle}>{spec.subtitle}</Text>
        </View>
        <View style={styles.inventory}>
          <Text style={styles.inventoryLabel}>梦境碎片</Text>
          <Text style={styles.inventoryValue}>{collectedIds.length}/3</Text>
        </View>
      </View>

      <View
        style={[styles.stage, { backgroundColor: level.palette.sky }]}
        onLayout={(event) => setStageWidth(event.nativeEvent.layout.width)}
      >
        <View
          style={[
            styles.world,
            {
              height: viewportHeight * scale,
              transform: [{ translateX: -cameraX * scale }],
              width: level.width * scale,
            },
          ]}
        >
          <PixelBackground level={level} scale={scale} />
          <View
            style={[
              styles.ground,
              rect(level.groundY, 0, level.width, viewportHeight - level.groundY, scale),
              { backgroundColor: level.palette.ground },
            ]}
          />
          <GroundDetail level={level} scale={scale} />
          {level.platforms.map((platform) => (
            <View
              key={platform.id}
              style={[
                styles.platform,
                rect(platform.y, platform.x, platform.width, platform.height, scale),
                { backgroundColor: level.palette.platform },
              ]}
            >
              <PlatformTileDetail platform={platform} scale={scale} palette={level.palette} />
            </View>
          ))}
          {level.collectibles.map((collectible) =>
            collectedIds.includes(collectible.id) ? null : (
              <Collectible key={collectible.id} collectible={collectible} scale={scale} accent={level.palette.accent} />
            ),
          )}
          {level.effects
            .filter((effect) => effect.layer === "backdrop")
            .map((effect) => (
              <VisualEffect
                key={effect.id}
                effect={effect}
                scale={scale}
                activatedAt={activeFlags[effect.triggerFlag]}
                now={clock}
              />
            ))}
          {level.props.map((prop) => (
            <PixelProp key={prop.id} prop={prop} scale={scale} palette={level.palette} activeFlags={activeFlags} />
          ))}
          {level.props.map((prop) => (
            <InteractionMarker key={`${prop.id}-marker`} prop={prop} scale={scale} palette={level.palette} activeFlags={activeFlags} />
          ))}
          {level.effects
            .filter((effect) => effect.layer !== "backdrop")
            .map((effect) => (
              <VisualEffect
                key={effect.id}
                effect={effect}
                scale={scale}
                activatedAt={activeFlags[effect.triggerFlag]}
                now={clock}
              />
            ))}
          <ExitMarker level={level} scale={scale} />
          <PlayerSprite player={player} scale={scale} palette={level.palette} label={spec.player.label} />
        </View>

        <View style={styles.stageOverlay}>
          <Text style={styles.levelName} numberOfLines={1}>
            {level.name}
          </Text>
        </View>
      </View>

      <View style={styles.dialogueBox}>
        <Text style={styles.dialogueText}>{ending ? `${ending.title}\n${dialogue}` : dialogue}</Text>
      </View>

      <View style={styles.controls}>
        <View style={styles.controlCluster}>
          <HoldButton label="←" onHold={(pressed) => setControl("left", pressed, controlsRef)} />
          <HoldButton label="→" onHold={(pressed) => setControl("right", pressed, controlsRef)} />
        </View>
        <View style={styles.controlCluster}>
          <HoldButton label="跳" onHold={(pressed) => setControl("jump", pressed, controlsRef)} />
          <Pressable style={styles.controlButton} onPress={interact}>
            <Text style={styles.controlText}>互动</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.hint}>键盘：A/D 或方向键移动，空格跳跃，E 互动。手机端使用下方按钮。</Text>
    </View>
  );
}

function createPlayerState(level: PixelDreamLevelSpec): PlayerState {
  return {
    x: level.startX,
    y: level.groundY - playerHeight,
    vy: 0,
    facing: "right",
    grounded: true,
  };
}

function stepPlayer(player: PlayerState, level: PixelDreamLevelSpec, controls: ControlsState): PlayerState {
  let nextX = player.x;
  let nextVy = player.vy + gravity;
  let facing = player.facing;

  if (controls.left) {
    nextX -= moveSpeed;
    facing = "left";
  }
  if (controls.right) {
    nextX += moveSpeed;
    facing = "right";
  }
  if (controls.jump && player.grounded) {
    nextVy = jumpVelocity;
  }

  nextX = clamp(nextX, 0, level.width - playerWidth);
  let nextY = player.y + nextVy;
  let grounded = false;
  const previousBottom = player.y + playerHeight;
  const nextBottom = nextY + playerHeight;

  for (const platform of level.platforms) {
    if (landsOnPlatform(nextX, previousBottom, nextBottom, platform)) {
      nextY = platform.y - playerHeight;
      nextVy = 0;
      grounded = true;
      break;
    }
  }

  if (nextY + playerHeight >= level.groundY) {
    nextY = level.groundY - playerHeight;
    nextVy = 0;
    grounded = true;
  }

  return {
    x: nextX,
    y: nextY,
    vy: nextVy,
    facing,
    grounded,
  };
}

function landsOnPlatform(nextX: number, previousBottom: number, nextBottom: number, platform: PixelDreamPlatformSpec) {
  const overlapsX = nextX + playerWidth > platform.x && nextX < platform.x + platform.width;
  return overlapsX && previousBottom <= platform.y && nextBottom >= platform.y;
}

function isNear(playerCenterX: number, playerY: number, prop: PixelDreamPropSpec) {
  const propCenterX = prop.x + prop.width / 2;
  const propCenterY = prop.y + prop.height / 2;
  const horizontalReach = prop.type === "window" ? prop.width / 2 + 76 : 96;
  const verticalReach = prop.type === "window" ? 260 : 130;
  return Math.abs(playerCenterX - propCenterX) <= horizontalReach && Math.abs(playerY + playerHeight / 2 - propCenterY) <= verticalReach;
}

function isPropVisible(prop: PixelDreamPropSpec, activeFlags: Record<string, number>) {
  if (prop.hiddenWhenFlag && activeFlags[prop.hiddenWhenFlag] !== undefined) {
    return false;
  }
  if (prop.visibleWhenFlag && activeFlags[prop.visibleWhenFlag] === undefined) {
    return false;
  }
  return true;
}

function setControl(key: keyof ControlsState, pressed: boolean, controlsRef: MutableRefObject<ControlsState>) {
  controlsRef.current[key] = pressed;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function windowSetTimeout(callback: () => void, ms: number) {
  const timer = setTimeout(callback, ms);
  return timer;
}

interface LeafBirdEmitter {
  x: number;
  y: number;
  width: number;
  height: number;
  count: number;
  startIndex: number;
}

function createLeafBirdEmitters(effect: PixelDreamVisualEffectSpec): LeafBirdEmitter[] {
  const totalCount = effect.count ?? 7;
  const emitters = effect.emitters;
  if (!emitters?.length) {
    return [
      {
        x: effect.x,
        y: effect.y,
        width: effect.width,
        height: effect.height,
        count: totalCount,
        startIndex: 0,
      },
    ];
  }

  const baseCount = Math.max(1, Math.floor(totalCount / emitters.length));
  let startIndex = 0;
  return emitters.map((emitter, index) => {
    const count = emitter.count ?? baseCount + (index < totalCount % emitters.length ? 1 : 0);
    const result = {
      x: emitter.x,
      y: emitter.y,
      width: Math.max(24, emitter.width ?? effect.width / emitters.length),
      height: Math.max(24, emitter.height ?? effect.height * 0.45),
      count,
      startIndex,
    };
    startIndex += count;
    return result;
  });
}

function seededUnit(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function isDarkColor(color: string) {
  const normalized = color.replace("#", "");
  if (normalized.length !== 6) {
    return false;
  }

  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  return red * 0.299 + green * 0.587 + blue * 0.114 < 95;
}

function rect(top: number, left: number, width: number, height: number, scale: number) {
  return {
    height: height * scale,
    left: left * scale,
    top: top * scale,
    width: width * scale,
  };
}

function PixelBackground({ level, scale }: { level: PixelDreamLevelSpec; scale: number }) {
  const showStars = isDarkColor(level.palette.sky);
  return (
    <>
      {showStars
        ? Array.from({ length: 34 }).map((_, index) => {
            const size = 2 + Math.floor(seededUnit(index + 9) * 3);
            return (
              <View
                key={`star-${level.id}-${index}`}
                style={[
                  styles.skyStar,
                  {
                    backgroundColor: index % 4 === 0 ? level.palette.accent : "#dbeafe",
                    height: size * scale,
                    left: seededUnit(index + 1) * level.width * scale,
                    opacity: 0.26 + seededUnit(index + 3) * 0.46,
                    top: (28 + seededUnit(index + 2) * 210) * scale,
                    width: size * scale,
                  },
                ]}
              />
            );
          })
        : null}
      {showStars
        ? Array.from({ length: Math.ceil(level.width / 96) }).map((_, index) => (
            <View
              key={`horizon-light-${level.id}-${index}`}
              style={[
                styles.horizonLight,
                {
                  backgroundColor: index % 3 === 0 ? level.palette.accent : "#93c5fd",
                  height: (2 + (index % 2)) * scale,
                  left: (34 + index * 96) * scale,
                  opacity: 0.24 + seededUnit(index + 55) * 0.36,
                  top: (level.groundY - 150 - seededUnit(index + 31) * 80) * scale,
                  width: (3 + (index % 4)) * scale,
                },
              ]}
            />
          ))
        : null}
      {level.background.sun ? (
        <View
          style={[
            styles.sun,
            rect(level.background.sun.y, level.background.sun.x, level.background.sun.size, level.background.sun.size, scale),
            { backgroundColor: level.background.sun.color },
          ]}
        />
      ) : null}
      {level.background.clouds.map((cloud, index) => (
        <View
          key={`${cloud.x}-${index}`}
          style={[styles.cloud, rect(cloud.y, cloud.x, cloud.width, 28, scale), { backgroundColor: cloud.color }]}
        >
          <View
            style={[
              styles.cloudBlock,
              {
                backgroundColor: cloud.color,
                height: 28 * scale,
                left: 28 * scale,
                top: -18 * scale,
                width: 54 * scale,
              },
            ]}
          />
          <View
            style={[
              styles.cloudBlock,
              {
                backgroundColor: cloud.color,
                height: 34 * scale,
                left: 82 * scale,
                top: -12 * scale,
                width: 62 * scale,
              },
            ]}
          />
        </View>
      ))}
      {level.background.hills.map((hill, index) => (
        <View
          key={`${hill.x}-${index}`}
          style={[styles.hill, rect(hill.y, hill.x, hill.width, hill.height, scale), { backgroundColor: hill.color }]}
        />
      ))}
      <View
        style={[
          styles.horizonHaze,
          rect(level.groundY - 126, 0, level.width, 126, scale),
          { backgroundColor: showStars ? "rgba(125, 211, 252, 0.08)" : "rgba(255, 255, 255, 0.12)" },
        ]}
      />
    </>
  );
}

function GroundDetail({ level, scale }: { level: PixelDreamLevelSpec; scale: number }) {
  const rows = Math.ceil((viewportHeight - level.groundY) / detailTileSize);
  const columns = Math.ceil(level.width / detailTileSize);

  return (
    <>
      {Array.from({ length: rows }).flatMap((_, row) =>
        Array.from({ length: columns }).map((__, column) => {
          const seed = row * 131 + column * 17 + level.id.length;
          const isTop = row === 0;
          const sparkle = seededUnit(seed + 4) > 0.92;
          const color =
            isTop && column % 5 === 0
              ? level.palette.accent
              : isTop
                ? level.palette.platform
                : sparkle
                  ? level.palette.far
                  : seededUnit(seed) > 0.56
                    ? level.palette.ground
                    : level.palette.shadow;
          return (
            <View
              key={`ground-tile-${level.id}-${row}-${column}`}
              style={[
                styles.groundTile,
                {
                  backgroundColor: color,
                  height: detailTileSize * scale,
                  left: column * detailTileSize * scale,
                  opacity: isTop ? 0.72 : 0.18 + seededUnit(seed + 9) * 0.18,
                  top: (level.groundY + row * detailTileSize) * scale,
                  width: detailTileSize * scale,
                },
              ]}
            />
          );
        }),
      )}
      <View
        style={[
          styles.groundLip,
          rect(level.groundY, 0, level.width, 8, scale),
          { backgroundColor: "rgba(248, 250, 252, 0.14)" },
        ]}
      />
      {Array.from({ length: Math.ceil(level.width / 130) }).map((_, index) => (
        <View
          key={`ground-detail-${level.id}-${index}`}
          style={[
            styles.groundPebble,
            {
              backgroundColor: index % 3 === 0 ? level.palette.accent : level.palette.shadow,
              height: (3 + (index % 2) * 2) * scale,
              left: (42 + index * 128) * scale,
              opacity: index % 3 === 0 ? 0.42 : 0.24,
              top: (level.groundY + 18 + (index % 4) * 12) * scale,
              width: (26 + (index % 4) * 12) * scale,
            },
          ]}
        />
      ))}
    </>
  );
}

function PlatformTileDetail({
  platform,
  scale,
  palette,
}: {
  platform: PixelDreamPlatformSpec;
  scale: number;
  palette: PixelDreamLevelSpec["palette"];
}) {
  const columns = Math.max(1, Math.ceil(platform.width / detailTileSize));
  return (
    <>
      {Array.from({ length: columns }).map((_, column) => {
        const isAccent = column % 5 === 1;
        return (
          <View
            key={`${platform.id}-tile-${column}`}
            style={[
              styles.platformTile,
              {
                backgroundColor: isAccent ? palette.accent : column % 2 === 0 ? palette.far : palette.shadow,
                height: Math.max(3, platform.height * 0.28 * scale),
                left: column * detailTileSize * scale,
                opacity: isAccent ? 0.32 : 0.22,
                top: 0,
                width: Math.min(detailTileSize, platform.width - column * detailTileSize) * scale,
              },
            ]}
          />
        );
      })}
      <View
        style={[
          styles.platformUnderside,
          {
            backgroundColor: palette.shadow,
            height: Math.max(4, platform.height * 0.28 * scale),
            top: platform.height * 0.72 * scale,
            width: platform.width * scale,
          },
        ]}
      />
    </>
  );
}

function Collectible({
  collectible,
  scale,
  accent,
}: {
  collectible: PixelDreamCollectibleSpec;
  scale: number;
  accent: string;
}) {
  return (
    <View style={[styles.collectible, rect(collectible.y - 14, collectible.x - 14, 28, 28, scale)]}>
      <View style={[styles.collectibleCore, { backgroundColor: accent, height: 18 * scale, width: 18 * scale }]} />
    </View>
  );
}

function InteractionMarker({
  prop,
  scale,
  palette,
  activeFlags,
}: {
  prop: PixelDreamPropSpec;
  scale: number;
  palette: PixelDreamLevelSpec["palette"];
  activeFlags: Record<string, number>;
}) {
  if (!prop.interaction || !isPropVisible(prop, activeFlags)) {
    return null;
  }

  const isTriggered = activeFlags[prop.interaction.triggerFlag] !== undefined;
  const markerSize = prop.type === "window" ? 30 : 24;
  const markerX = prop.x + prop.width / 2 - markerSize / 2;
  const markerY = Math.max(18, prop.y - markerSize - 10);
  return (
    <View
      style={[
        styles.interactionMarker,
        rect(markerY, markerX, markerSize, markerSize, scale),
        {
          backgroundColor: isTriggered ? "rgba(15, 23, 42, 0.72)" : palette.accent,
          borderColor: isTriggered ? palette.accent : "#f8fafc",
          opacity: isTriggered ? 0.58 : 0.96,
        },
      ]}
    >
      <Text
        style={[
          styles.interactionMarkerText,
          {
            color: isTriggered ? "#f8fafc" : palette.shadow,
            fontSize: 12 * scale,
            lineHeight: markerSize * scale,
          },
        ]}
      >
        E
      </Text>
    </View>
  );
}

function ExitMarker({ level, scale }: { level: PixelDreamLevelSpec; scale: number }) {
  return (
    <View style={[styles.exit, rect(level.groundY - 92, level.exit.x - 22, 44, 92, scale)]}>
      <View style={[styles.exitTop, { height: 16 * scale, width: 44 * scale }]} />
      <View style={[styles.exitBody, { height: 76 * scale, width: 24 * scale }]} />
    </View>
  );
}

function VisualEffect({
  effect,
  scale,
  activatedAt,
  now,
}: {
  effect: PixelDreamVisualEffectSpec;
  scale: number;
  activatedAt?: number;
  now: number;
}) {
  if (activatedAt === undefined) {
    return null;
  }

  const duration = effect.durationMs ?? 5000;
  const elapsed = Math.max(0, now - activatedAt);
  const progress = Math.min(elapsed / duration, 1);
  if (progress >= 1 && effect.type !== "door_glow" && effect.type !== "moon_pulse") {
    return null;
  }

  if (effect.type === "leaf_birds") {
    const emitters = createLeafBirdEmitters(effect);
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        {emitters.flatMap((emitter, emitterIndex) => {
          const count = emitter.count;
          return Array.from({ length: count }).map((_, index) => {
            const globalIndex = emitter.startIndex + index;
            const spreadX = seededUnit(globalIndex + 1) * emitter.width;
            const spreadY = seededUnit(globalIndex + 17) * emitter.height * 0.56;
            const lift = effect.height * (0.52 + seededUnit(globalIndex + 23) * 0.36);
            const driftDirection = emitterIndex % 2 === 0 ? -1 : 1;
            const drift =
              driftDirection * (28 + seededUnit(globalIndex + 31) * 72) * progress +
              Math.sin(progress * Math.PI * 5 + globalIndex) * 20;
            const flutter = Math.sin(progress * Math.PI * 7 + globalIndex * 0.7) * 14;
            const x = (emitter.x - effect.x + spreadX + drift) * scale;
            const y = (emitter.y - effect.y + spreadY + flutter - lift * progress) * scale;
            const sizeOffset = index / Math.max(count - 1, 1);
          return (
            <View
              key={`${effect.id}-${globalIndex}`}
              style={[
                styles.effectBird,
                {
                  left: x,
                  opacity: Math.max(0, 1 - progress * 0.85),
                  top: y,
                  transform: [{ scale: 0.64 + sizeOffset * 0.42 }],
                },
              ]}
            >
              <View
                style={[
                  styles.effectBirdWing,
                  {
                    backgroundColor: effect.color ?? "#facc15",
                    height: 9 * scale,
                    left: 0,
                    top: 7 * scale,
                    width: 16 * scale,
                  },
                ]}
              />
              <View
                style={[
                  styles.effectBirdBody,
                  {
                    backgroundColor: effect.secondaryColor ?? "#f8fafc",
                    height: 10 * scale,
                    left: 13 * scale,
                    top: 5 * scale,
                    width: 15 * scale,
                  },
                ]}
              />
              <View
                style={[
                  styles.effectBirdWing,
                  {
                    backgroundColor: effect.color ?? "#facc15",
                    height: 9 * scale,
                    left: 26 * scale,
                    top: 7 * scale,
                    width: 16 * scale,
                  },
                ]}
              />
            </View>
          );
          });
        })}
      </View>
    );
  }

  if (effect.type === "sparkles") {
    const count = effect.count ?? 8;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        {Array.from({ length: count }).map((_, index) => {
          const offset = index / Math.max(count - 1, 1);
          const pulse = Math.abs(Math.sin(progress * Math.PI * 6 + index));
          return (
            <View
              key={`${effect.id}-${index}`}
              style={[
                styles.sparkle,
                {
                  backgroundColor: index % 2 === 0 ? effect.color ?? "#fde68a" : effect.secondaryColor ?? "#f8fafc",
                  height: (8 + pulse * 12) * scale,
                  left: (offset * effect.width * 0.82 + 16) * scale,
                  opacity: Math.max(0, 1 - progress * 0.45),
                  top: ((index % 3) * 42 + pulse * 18) * scale,
                  width: (8 + pulse * 12) * scale,
                },
              ]}
            />
          );
        })}
      </View>
    );
  }

  if (effect.type === "planet_recede") {
    const planetWidth = Math.max(62, effect.width * 0.58 - progress * effect.width * 0.43);
    const planetHeight = Math.max(44, effect.height * 0.82 - progress * effect.height * 0.5);
    const x = (24 + progress * effect.width * 0.62) * scale;
    const y = (30 + progress * effect.height * 0.2) * scale;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        <View
          style={[
            styles.recedingSaturn,
            {
              height: planetHeight * scale,
              left: x,
              opacity: Math.max(0.22, 1 - progress * 0.68),
              top: y,
              width: planetWidth * scale,
            },
          ]}
        >
          <SaturnSprite
            bodyColor={effect.color ?? "#d8b4fe"}
            height={planetHeight}
            ringColor={effect.secondaryColor ?? "#f6c96b"}
            scale={scale}
            shadowColor="#10172f"
            width={planetWidth}
          />
        </View>
      </View>
    );
  }

  if (effect.type === "vehicle_pass") {
    const lineCount = effect.count ?? 6;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        {Array.from({ length: lineCount }).map((_, index) => (
          <View
            key={`${effect.id}-${index}`}
            style={[
              styles.speedLine,
              {
                backgroundColor: index % 2 === 0 ? effect.color ?? "#f6c96b" : effect.secondaryColor ?? "#f8fafc",
                height: 4 * scale,
                left: (effect.width * (0.12 + progress * 0.7) - index * 44) * scale,
                opacity: Math.max(0, 0.84 - progress * 0.58),
                top: (12 + index * 11) * scale,
                width: (80 + index * 10) * scale,
              },
            ]}
          />
        ))}
      </View>
    );
  }

  if (effect.type === "door_glow") {
    const pulse = 0.48 + Math.abs(Math.sin(elapsed / 260)) * 0.32;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        <View
          style={[
            styles.doorGlow,
            {
              backgroundColor: effect.color ?? "#fbbf24",
              height: effect.height * scale,
              opacity: pulse,
              width: effect.width * scale,
            },
          ]}
        />
      </View>
    );
  }

  const pulse = 0.42 + Math.abs(Math.sin(elapsed / 360)) * 0.34;
  return (
    <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
      <View
        style={[
          styles.moonPulse,
          {
            borderColor: effect.secondaryColor ?? "#f8fafc",
            height: effect.height * scale,
            opacity: pulse,
            width: effect.width * scale,
          },
        ]}
      />
      <View
        style={[
          styles.moonPulseInner,
          {
            borderColor: effect.color ?? "#ffd1dc",
            height: effect.height * 0.68 * scale,
            left: effect.width * 0.16 * scale,
            opacity: pulse,
            top: effect.height * 0.16 * scale,
            width: effect.width * 0.68 * scale,
          },
        ]}
      />
    </View>
  );
}

function PixelProp({
  prop,
  scale,
  palette,
  activeFlags,
}: {
  prop: PixelDreamPropSpec;
  scale: number;
  palette: PixelDreamLevelSpec["palette"];
  activeFlags: Record<string, number>;
}) {
  if (!isPropVisible(prop, activeFlags)) {
    return null;
  }

  const isTriggered = prop.interaction ? activeFlags[prop.interaction.triggerFlag] !== undefined : false;
  if (prop.type === "tree") {
    const trunkWidth = prop.width * 0.24;
    const trunkHeight = prop.height * 0.56;
    const trunkLeft = prop.width * 0.5 - trunkWidth / 2;
    const trunkTop = prop.height - trunkHeight;
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        {isTriggered ? (
          <>
            <View
              style={[
                styles.emptyBranch,
                { backgroundColor: palette.shadow, height: 7 * scale, left: prop.width * 0.32 * scale, top: prop.height * 0.17 * scale, width: prop.width * 0.54 * scale },
              ]}
            />
            <View
              style={[
                styles.emptyBranch,
                { backgroundColor: palette.shadow, height: 7 * scale, left: prop.width * 0.13 * scale, top: prop.height * 0.28 * scale, width: prop.width * 0.7 * scale },
              ]}
            />
            <View
              style={[
                styles.emptyBranch,
                { backgroundColor: palette.shadow, height: 6 * scale, left: prop.width * 0.46 * scale, top: prop.height * 0.39 * scale, width: prop.width * 0.38 * scale },
              ]}
            />
          </>
        ) : (
          <>
            <View
              style={[
                styles.treeCrown,
                {
                  backgroundColor: palette.mid,
                  height: prop.height * 0.34 * scale,
                  left: prop.width * 0.07 * scale,
                  top: prop.height * 0.04 * scale,
                  width: prop.width * 0.72 * scale,
                },
              ]}
            />
            <View
              style={[
                styles.treeCrown,
                {
                  backgroundColor: palette.mid,
                  height: prop.height * 0.28 * scale,
                  left: prop.width * 0.28 * scale,
                  top: 0,
                  width: prop.width * 0.62 * scale,
                },
              ]}
            />
            <View
              style={[
                styles.treeCrownDark,
                {
                  backgroundColor: palette.far,
                  height: prop.height * 0.22 * scale,
                  left: prop.width * 0.02 * scale,
                  top: prop.height * 0.22 * scale,
                  width: prop.width * 0.44 * scale,
                },
              ]}
            />
            <View
              style={[
                styles.treeCrown,
                {
                  backgroundColor: palette.accent,
                  height: prop.height * 0.14 * scale,
                  left: prop.width * 0.62 * scale,
                  top: prop.height * 0.16 * scale,
                  width: prop.width * 0.28 * scale,
                },
              ]}
            />
          </>
        )}
        <View
          style={[
            styles.treeTrunk,
            { backgroundColor: "#6b3f2f", height: trunkHeight * scale, left: trunkLeft * scale, top: trunkTop * scale, width: trunkWidth * scale },
          ]}
        />
        <View
          style={[
            styles.treeTrunkShade,
            {
              backgroundColor: palette.shadow,
              height: trunkHeight * scale,
              left: (trunkLeft + trunkWidth * 0.62) * scale,
              opacity: 0.28,
              top: trunkTop * scale,
              width: trunkWidth * 0.38 * scale,
            },
          ]}
        />
      </View>
    );
  }

  if (prop.type === "bird") {
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        <View style={[styles.birdWing, { backgroundColor: palette.accent, height: 26 * scale, left: 0, top: 24 * scale, width: 48 * scale }]} />
        <View style={[styles.birdBody, { backgroundColor: "#f8fafc", height: 28 * scale, left: 42 * scale, top: 18 * scale, width: 42 * scale }]} />
        <View
          style={[styles.birdWing, { backgroundColor: palette.accent, height: 26 * scale, left: 80 * scale, top: 24 * scale, width: 48 * scale }]}
        />
      </View>
    );
  }

  if (prop.type === "door") {
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        <View style={[styles.door, { backgroundColor: palette.shadow, height: 104 * scale, width: 58 * scale }]} />
        <View style={[styles.doorLight, { backgroundColor: palette.accent, height: 12 * scale, left: 38 * scale, top: 48 * scale, width: 10 * scale }]} />
      </View>
    );
  }

  if (prop.type === "moon") {
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        <View style={[styles.pixelMoon, { backgroundColor: palette.accent, height: 116 * scale, width: 116 * scale }]} />
        <View style={[styles.moonCut, { backgroundColor: palette.sky, height: 84 * scale, left: 44 * scale, top: 14 * scale, width: 78 * scale }]} />
      </View>
    );
  }

  if (prop.type === "planet") {
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        <SaturnSprite
          bodyColor="#d8b4fe"
          height={prop.height}
          ringColor={palette.accent}
          scale={scale}
          shadowColor={palette.shadow}
          width={prop.width}
        />
      </View>
    );
  }

  if (prop.type === "window") {
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        <View
          style={[
            styles.busWindowFrame,
            {
              backgroundColor: "rgba(224, 242, 254, 0.24)",
              height: prop.height * scale,
              width: prop.width * scale,
            },
          ]}
        />
        <View
          style={[
            styles.busWindowDivider,
            {
              backgroundColor: palette.shadow,
              height: prop.height * scale,
              left: prop.width * 0.33 * scale,
              width: 8 * scale,
            },
          ]}
        />
        <View
          style={[
            styles.busWindowDivider,
            {
              backgroundColor: palette.shadow,
              height: prop.height * scale,
              left: prop.width * 0.66 * scale,
              width: 8 * scale,
            },
          ]}
        />
        <View
          style={[
            styles.busWindowSill,
            {
              backgroundColor: palette.shadow,
              height: 16 * scale,
              top: (prop.height - 16) * scale,
              width: prop.width * scale,
            },
          ]}
        />
        <View
          style={[
            styles.busWindowReflection,
            {
              backgroundColor: "#f8fafc",
              height: 6 * scale,
              left: prop.width * 0.08 * scale,
              top: prop.height * 0.2 * scale,
              width: prop.width * 0.26 * scale,
            },
          ]}
        />
      </View>
    );
  }

  if (prop.type === "seat") {
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        <View
          style={[
            styles.seatBack,
            {
              backgroundColor: palette.mid,
              height: prop.height * 0.68 * scale,
              width: prop.width * scale,
            },
          ]}
        />
        <View
          style={[
            styles.seatBase,
            {
              backgroundColor: palette.accent,
              height: prop.height * 0.28 * scale,
              top: prop.height * 0.62 * scale,
              width: prop.width * 0.82 * scale,
            },
          ]}
        />
      </View>
    );
  }

  if (prop.type === "road_lines") {
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        {Array.from({ length: 5 }).map((_, index) => (
          <View
            key={`${prop.id}-${index}`}
            style={[
              styles.windowRoadLine,
              {
                backgroundColor: index % 2 === 0 ? palette.platform : palette.accent,
                height: 4 * scale,
                left: (index * 146) * scale,
                opacity: index % 2 === 0 ? 0.72 : 0.5,
                top: (index % 2 === 0 ? 8 : 30) * scale,
                width: (86 + (index % 3) * 22) * scale,
              },
            ]}
          />
        ))}
      </View>
    );
  }

  if (prop.type === "bus_frame") {
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        <View
          style={[
            styles.busCabinCeiling,
            {
              backgroundColor: palette.shadow,
              height: prop.height * 0.16 * scale,
              width: prop.width * scale,
            },
          ]}
        />
        <View
          style={[
            styles.busCabinSide,
            {
              backgroundColor: "rgba(12, 16, 39, 0.72)",
              height: prop.height * 0.54 * scale,
              top: prop.height * 0.12 * scale,
              width: prop.width * 0.08 * scale,
            },
          ]}
        />
        <View
          style={[
            styles.busCabinSide,
            {
              backgroundColor: "rgba(12, 16, 39, 0.72)",
              height: prop.height * 0.54 * scale,
              left: prop.width * 0.92 * scale,
              top: prop.height * 0.12 * scale,
              width: prop.width * 0.08 * scale,
            },
          ]}
        />
        <View
          style={[
            styles.busCabinFloor,
            {
              backgroundColor: "#2d2b3f",
              height: prop.height * 0.2 * scale,
              top: prop.height * 0.76 * scale,
              width: prop.width * scale,
            },
          ]}
        />
        {[0.31, 0.5, 0.69].map((left, index) => (
          <View
            key={`${prop.id}-pole-${index}`}
            style={[
              styles.busCabinPole,
              {
                backgroundColor: index === 1 ? palette.shadow : "#dbeafe",
                height: prop.height * 0.64 * scale,
                left: prop.width * left * scale,
                top: prop.height * 0.12 * scale,
                width: 8 * scale,
              },
            ]}
          />
        ))}
        <View
          style={[
            styles.busCabinHandleRail,
            {
              backgroundColor: palette.accent,
              height: 5 * scale,
              left: prop.width * 0.18 * scale,
              opacity: 0.72,
              top: prop.height * 0.11 * scale,
              width: prop.width * 0.66 * scale,
            },
          ]}
        />
        {[0.24, 0.4, 0.6, 0.76].map((left, index) => (
          <View
            key={`${prop.id}-handle-${index}`}
            style={[
              styles.busCabinHandle,
              {
                borderColor: "#dbeafe",
                height: 24 * scale,
                left: prop.width * left * scale,
                top: prop.height * 0.13 * scale,
                width: 18 * scale,
              },
            ]}
          />
        ))}
        <View
          style={[
            styles.busCabinFloorLine,
            {
              backgroundColor: "rgba(248, 250, 252, 0.18)",
              height: 4 * scale,
              top: prop.height * 0.76 * scale,
              width: prop.width * scale,
            },
          ]}
        />
      </View>
    );
  }

  if (prop.type === "bus") {
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        <View
          style={[
            styles.busBody,
            {
              backgroundColor: palette.accent,
              height: prop.height * 0.64 * scale,
              top: prop.height * 0.12 * scale,
              width: prop.width * scale,
            },
          ]}
        />
        <View
          style={[
            styles.busWindow,
            {
              backgroundColor: "#e0f2fe",
              height: prop.height * 0.22 * scale,
              left: prop.width * 0.16 * scale,
              top: prop.height * 0.24 * scale,
              width: prop.width * 0.54 * scale,
            },
          ]}
        />
        <View
          style={[
            styles.busWheel,
            {
              backgroundColor: palette.shadow,
              height: prop.height * 0.18 * scale,
              left: prop.width * 0.18 * scale,
              top: prop.height * 0.68 * scale,
              width: prop.height * 0.18 * scale,
            },
          ]}
        />
        <View
          style={[
            styles.busWheel,
            {
              backgroundColor: palette.shadow,
              height: prop.height * 0.18 * scale,
              left: prop.width * 0.72 * scale,
              top: prop.height * 0.68 * scale,
              width: prop.height * 0.18 * scale,
            },
          ]}
        />
      </View>
    );
  }

  if (prop.type === "crowd") {
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        {Array.from({ length: 6 }).map((_, index) => (
          <View
            key={`${prop.id}-${index}`}
            style={[
              styles.crowdPerson,
              {
                backgroundColor: index % 2 === 0 ? palette.accent : "#f8fafc",
                height: (38 + (index % 3) * 8) * scale,
                left: (index * 26) * scale,
                top: (28 - (index % 2) * 8) * scale,
                width: 14 * scale,
              },
            ]}
          />
        ))}
      </View>
    );
  }

  if (prop.type === "station") {
    return (
      <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
        <View style={[styles.stationPole, { backgroundColor: palette.accent, height: 112 * scale, left: 40 * scale, top: 10 * scale, width: 10 * scale }]} />
        <View style={[styles.stationSign, { backgroundColor: palette.shadow, height: 38 * scale, left: 0, top: 0, width: 90 * scale }]} />
      </View>
    );
  }

  return (
    <View style={[styles.prop, rect(prop.y, prop.x, prop.width, prop.height, scale)]}>
      <View style={[styles.signPost, { backgroundColor: "#6b3f2f", height: 70 * scale, left: 24 * scale, top: 22 * scale, width: 10 * scale }]} />
      <View style={[styles.signBoard, { backgroundColor: palette.accent, height: 34 * scale, width: 54 * scale }]} />
    </View>
  );
}

function SaturnSprite({
  bodyColor,
  height,
  ringColor,
  scale,
  shadowColor,
  width,
}: {
  bodyColor: string;
  height: number;
  ringColor: string;
  scale: number;
  shadowColor: string;
  width: number;
}) {
  const bodyWidth = width * 0.56;
  const bodyHeight = height * 0.68;
  const bodyLeft = width * 0.22;
  const bodyTop = height * 0.14;
  const ringHeight = height * 0.3;
  const ringTop = height * 0.36;
  const bandHeight = Math.max(3, bodyHeight * 0.08);

  return (
    <>
      <View
        style={[
          styles.saturnRingBack,
          {
            borderColor: ringColor,
            borderWidth: Math.max(3, height * 0.018 * scale),
            height: ringHeight * scale,
            left: width * 0.02 * scale,
            top: ringTop * scale,
            width: width * 0.96 * scale,
          },
        ]}
      />
      <View
        style={[
          styles.saturnBody,
          {
            backgroundColor: bodyColor,
            height: bodyHeight * scale,
            left: bodyLeft * scale,
            top: bodyTop * scale,
            width: bodyWidth * scale,
          },
        ]}
      >
        <View
          style={[
            styles.saturnBand,
            {
              backgroundColor: "#f3d7ff",
              height: bandHeight * scale,
              top: bodyHeight * 0.18 * scale,
              width: bodyWidth * scale,
            },
          ]}
        />
        <View
          style={[
            styles.saturnBand,
            {
              backgroundColor: "#b889e5",
              height: bandHeight * scale,
              top: bodyHeight * 0.38 * scale,
              width: bodyWidth * scale,
            },
          ]}
        />
        <View
          style={[
            styles.saturnBand,
            {
              backgroundColor: "#f6c96b",
              height: bandHeight * 0.85 * scale,
              top: bodyHeight * 0.56 * scale,
              width: bodyWidth * scale,
            },
          ]}
        />
        <View
          style={[
            styles.saturnShadow,
            {
              backgroundColor: shadowColor,
              height: bodyHeight * scale,
              left: bodyWidth * 0.68 * scale,
              opacity: 0.24,
              width: bodyWidth * 0.32 * scale,
            },
          ]}
        />
        <View
          style={[
            styles.saturnHighlight,
            {
              backgroundColor: "#f8fafc",
              height: bodyHeight * 0.18 * scale,
              left: bodyWidth * 0.18 * scale,
              opacity: 0.52,
              top: bodyHeight * 0.16 * scale,
              width: bodyWidth * 0.18 * scale,
            },
          ]}
        />
      </View>
      <View
        style={[
          styles.saturnRingFront,
          {
            backgroundColor: ringColor,
            height: Math.max(4, height * 0.055 * scale),
            left: width * 0.08 * scale,
            top: (ringTop + ringHeight * 0.52) * scale,
            width: width * 0.84 * scale,
          },
        ]}
      />
      <View
        style={[
          styles.saturnRingFrontShade,
          {
            backgroundColor: shadowColor,
            height: Math.max(2, height * 0.018 * scale),
            left: width * 0.16 * scale,
            opacity: 0.28,
            top: (ringTop + ringHeight * 0.64) * scale,
            width: width * 0.68 * scale,
          },
        ]}
      />
    </>
  );
}

function PlayerSprite({
  player,
  scale,
  palette,
  label,
}: {
  player: PlayerState;
  scale: number;
  palette: PixelDreamLevelSpec["palette"];
  label: string;
}) {
  return (
    <View style={[styles.playerWrap, rect(player.y, player.x, playerWidth, playerHeight, scale)]}>
      <View style={[styles.playerHead, { backgroundColor: "#f8d6bc", height: 14 * scale, left: 10 * scale, width: 14 * scale }]} />
      <View style={[styles.playerBody, { backgroundColor: palette.accent, height: 24 * scale, left: 6 * scale, top: 15 * scale, width: 22 * scale }]} />
      <View style={[styles.playerLeg, { backgroundColor: palette.shadow, height: 13 * scale, left: 7 * scale, top: 39 * scale, width: 8 * scale }]} />
      <View style={[styles.playerLeg, { backgroundColor: palette.shadow, height: 13 * scale, left: 20 * scale, top: 39 * scale, width: 8 * scale }]} />
      <View
        style={[
          styles.playerEye,
          {
            backgroundColor: palette.shadow,
            height: 3 * scale,
            left: player.facing === "right" ? 20 * scale : 11 * scale,
            top: 5 * scale,
            width: 3 * scale,
          },
        ]}
      />
      <Text style={[styles.playerLabel, { top: -22 * scale }]}>{label}</Text>
    </View>
  );
}

function HoldButton({ label, onHold }: { label: string; onHold: (pressed: boolean) => void }) {
  return (
    <Pressable
      style={styles.controlButton}
      onPressIn={() => onHold(true)}
      onPressOut={() => onHold(false)}
      onPress={() => {
        if (label === "跳") {
          onHold(true);
          windowSetTimeout(() => onHold(false), 120);
        }
      }}
    >
      <Text style={styles.controlText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shell: {
    gap: 14,
    width: "100%",
  },
  topBar: {
    alignItems: "flex-start",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
  },
  titleBlock: {
    flexShrink: 1,
  },
  eyebrow: {
    color: "#5eead4",
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  title: {
    color: "#f8fafc",
    fontSize: 28,
    fontWeight: "900",
    marginTop: 4,
  },
  subtitle: {
    color: "#a7b7c9",
    fontSize: 15,
    marginTop: 5,
  },
  inventory: {
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.88)",
    borderColor: "#38bdf8",
    borderWidth: 2,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  inventoryLabel: {
    color: "#cbd5e1",
    fontSize: 11,
    fontWeight: "800",
  },
  inventoryValue: {
    color: "#f8fafc",
    fontSize: 22,
    fontWeight: "900",
  },
  stage: {
    aspectRatio: viewportWidth / viewportHeight,
    borderColor: "#93c5fd",
    borderWidth: 4,
    overflow: "hidden",
    width: "100%",
  },
  world: {
    left: 0,
    position: "absolute",
    top: 0,
  },
  stageOverlay: {
    backgroundColor: "rgba(8, 17, 31, 0.82)",
    borderColor: "rgba(186, 230, 253, 0.58)",
    borderWidth: 2,
    left: 12,
    maxWidth: "50%",
    paddingHorizontal: 10,
    paddingVertical: 8,
    position: "absolute",
    top: 12,
  },
  levelName: {
    color: "#f8fafc",
    fontSize: 14,
    fontWeight: "900",
  },
  objective: {
    color: "#cbd5e1",
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 15,
    marginTop: 4,
  },
  sun: {
    position: "absolute",
  },
  skyStar: {
    position: "absolute",
  },
  horizonLight: {
    position: "absolute",
  },
  cloud: {
    position: "absolute",
  },
  cloudBlock: {
    position: "absolute",
  },
  hill: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    position: "absolute",
  },
  horizonHaze: {
    position: "absolute",
  },
  ground: {
    position: "absolute",
  },
  groundTile: {
    borderColor: "rgba(248, 250, 252, 0.05)",
    borderWidth: 1,
    position: "absolute",
  },
  groundLip: {
    position: "absolute",
  },
  groundPebble: {
    position: "absolute",
  },
  platform: {
    borderBottomColor: "rgba(0, 0, 0, 0.28)",
    borderBottomWidth: 4,
    overflow: "hidden",
    position: "absolute",
  },
  platformTile: {
    position: "absolute",
  },
  platformUnderside: {
    position: "absolute",
  },
  collectible: {
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
  },
  collectibleCore: {
    borderColor: "#f8fafc",
    borderWidth: 3,
  },
  interactionMarker: {
    alignItems: "center",
    borderWidth: 2,
    justifyContent: "center",
    position: "absolute",
  },
  interactionMarkerText: {
    fontWeight: "900",
    textAlign: "center",
  },
  prop: {
    position: "absolute",
  },
  treeCrown: {
    position: "absolute",
  },
  treeCrownDark: {
    position: "absolute",
  },
  emptyBranch: {
    position: "absolute",
  },
  treeTrunk: {
    position: "absolute",
  },
  treeTrunkShade: {
    position: "absolute",
  },
  birdWing: {
    position: "absolute",
  },
  birdBody: {
    position: "absolute",
  },
  door: {
    borderColor: "#94a3b8",
    borderWidth: 3,
  },
  doorLight: {
    position: "absolute",
  },
  pixelMoon: {
    position: "absolute",
  },
  moonCut: {
    position: "absolute",
  },
  signPost: {
    position: "absolute",
  },
  signBoard: {
    borderColor: "#111827",
    borderWidth: 3,
    position: "absolute",
  },
  exit: {
    alignItems: "center",
    position: "absolute",
  },
  exitTop: {
    backgroundColor: "#f8fafc",
  },
  exitBody: {
    backgroundColor: "rgba(248, 250, 252, 0.44)",
    borderColor: "#f8fafc",
    borderWidth: 3,
  },
  effectLayer: {
    position: "absolute",
  },
  effectBird: {
    position: "absolute",
  },
  effectBirdWing: {
    position: "absolute",
  },
  effectBirdBody: {
    position: "absolute",
  },
  sparkle: {
    position: "absolute",
  },
  doorGlow: {
    borderColor: "#f8fafc",
    borderWidth: 2,
  },
  moonPulse: {
    borderWidth: 4,
    position: "absolute",
  },
  moonPulseInner: {
    borderWidth: 3,
    position: "absolute",
  },
  recedingSaturn: {
    position: "absolute",
  },
  speedLine: {
    position: "absolute",
  },
  saturnRingBack: {
    borderRadius: 999,
    position: "absolute",
    transform: [{ rotate: "-8deg" }],
  },
  saturnBody: {
    borderColor: "#111827",
    borderRadius: 999,
    borderWidth: 3,
    overflow: "hidden",
    position: "absolute",
  },
  saturnBand: {
    position: "absolute",
  },
  saturnShadow: {
    position: "absolute",
    top: 0,
  },
  saturnHighlight: {
    position: "absolute",
  },
  saturnRingFront: {
    borderColor: "#111827",
    borderRadius: 999,
    borderWidth: 2,
    position: "absolute",
    transform: [{ rotate: "-8deg" }],
  },
  saturnRingFrontShade: {
    position: "absolute",
    transform: [{ rotate: "-8deg" }],
  },
  busWindowFrame: {
    borderColor: "#e0f2fe",
    borderWidth: 5,
  },
  busWindowDivider: {
    position: "absolute",
  },
  busWindowSill: {
    position: "absolute",
  },
  busWindowReflection: {
    opacity: 0.42,
    position: "absolute",
  },
  seatBack: {
    borderColor: "#111827",
    borderWidth: 3,
    position: "absolute",
  },
  seatBase: {
    borderColor: "#111827",
    borderWidth: 3,
    position: "absolute",
  },
  windowRoadLine: {
    position: "absolute",
  },
  busCabinCeiling: {
    borderBottomColor: "rgba(186, 230, 253, 0.22)",
    borderBottomWidth: 4,
    position: "absolute",
  },
  busCabinSide: {
    position: "absolute",
  },
  busCabinFloor: {
    borderTopColor: "rgba(248, 250, 252, 0.12)",
    borderTopWidth: 4,
    position: "absolute",
  },
  busCabinPole: {
    position: "absolute",
  },
  busCabinHandleRail: {
    position: "absolute",
  },
  busCabinHandle: {
    borderWidth: 3,
    position: "absolute",
  },
  busCabinFloorLine: {
    position: "absolute",
  },
  busBody: {
    borderColor: "#111827",
    borderWidth: 3,
    position: "absolute",
  },
  busWindow: {
    position: "absolute",
  },
  busWheel: {
    position: "absolute",
  },
  crowdPerson: {
    borderColor: "#111827",
    borderWidth: 2,
    position: "absolute",
  },
  stationPole: {
    position: "absolute",
  },
  stationSign: {
    borderColor: "#94a3b8",
    borderWidth: 3,
    position: "absolute",
  },
  playerWrap: {
    position: "absolute",
  },
  playerHead: {
    position: "absolute",
  },
  playerBody: {
    borderColor: "#111827",
    borderWidth: 2,
    position: "absolute",
  },
  playerLeg: {
    position: "absolute",
  },
  playerEye: {
    position: "absolute",
  },
  playerLabel: {
    color: "#f8fafc",
    fontSize: 10,
    fontWeight: "900",
    left: -10,
    position: "absolute",
    textShadowColor: "#111827",
    textShadowOffset: { height: 1, width: 1 },
    textShadowRadius: 0,
    width: 72,
  },
  dialogueBox: {
    backgroundColor: "rgba(8, 17, 31, 0.96)",
    borderColor: "#38bdf8",
    borderWidth: 3,
    minHeight: 78,
    padding: 14,
  },
  dialogueText: {
    color: "#f8fafc",
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 22,
  },
  controls: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
  },
  controlCluster: {
    flexDirection: "row",
    gap: 10,
  },
  controlButton: {
    alignItems: "center",
    backgroundColor: "#14b8a6",
    borderBottomColor: "#0f766e",
    borderBottomWidth: 5,
    minWidth: 70,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  controlText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "900",
  },
  hint: {
    color: "#93a4b8",
    fontSize: 13,
    lineHeight: 20,
  },
});
