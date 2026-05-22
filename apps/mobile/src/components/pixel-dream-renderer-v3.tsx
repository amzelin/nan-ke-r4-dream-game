import { memo, useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import type {
  PixelDreamV2CollectibleSpec,
  PixelDreamV2BackgroundSpec,
  PixelDreamV2EffectSpec,
  PixelDreamV2LevelSpec,
  PixelDreamV2ObjectSpec,
  PixelDreamV2Palette,
  PixelDreamV2TileLayerSpec,
  PixelDreamV2TileRectSpec,
  PixelDreamV2WalkableZoneSpec,
} from "../game/pixel-dream-v2-spec";
import type { DreamRendererExtension, DreamRendererHelpers } from "../game/dream-renderer-extension";
import type {
  PixelDreamV3GameSpec,
  PixelDreamV3EffectSpec,
  PixelDreamV3GeometryAnchorSpec,
  PixelDreamV3LevelSpec,
  PixelDreamV3OccludingFrameSpec,
  PixelDreamV3WalkableZoneSpec,
} from "../game/pixel-dream-v3-runtime-types";

const viewportWidth = 960;
const viewportHeight = 540;
const playerWidth = 34;
const playerHeight = 52;
const gravity = 0.82;
const moveSpeed = 5.4;
const jumpVelocity = -14.2;
const animationClockMs = 16;

interface PixelDreamRendererV3Props {
  spec: PixelDreamV3GameSpec;
  extension?: DreamRendererExtension;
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
  down: boolean;
}

interface KeyboardLikeEvent {
  key?: string;
  repeat?: boolean;
  preventDefault?: () => void;
}

const rendererHelpers: DreamRendererHelpers = {
  rect,
  clamp,
};

export function PixelDreamRendererV3({ spec, extension }: PixelDreamRendererV3Props) {
  const startLevelIndex = useMemo(() => {
    const foundIndex = spec.levels.findIndex((level) => level.id === spec.player.startLevelId);
    return foundIndex >= 0 ? foundIndex : 0;
  }, [spec.levels, spec.player.startLevelId]);
  const [levelIndex, setLevelIndex] = useState(startLevelIndex);
  const level = spec.levels[levelIndex] ?? spec.levels[0];
  const [stageWidth, setStageWidth] = useState(0);
  const scale = stageWidth > 0 ? stageWidth / viewportWidth : 1;
  const [player, setPlayer] = useState<PlayerState>(() => createPlayerState(level));
  const [activeFlags, setActiveFlags] = useState<Record<string, number>>({});
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const [dialogue, setDialogue] = useState(level.objective);
  const [endingId, setEndingId] = useState<string | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const [debugVisible, setDebugVisible] = useState(false);
  const controlsRef = useRef<ControlsState>({ down: false, left: false, right: false, jump: false });
  const playerRef = useRef(player);
  const levelRef = useRef(level);
  const activeFlagsRef = useRef(activeFlags);
  const collectedRef = useRef(collectedIds);
  const lastClockRef = useRef(0);
  const dropThroughUntilRef = useRef(0);

  useEffect(() => {
    playerRef.current = player;
  }, [player]);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  useEffect(() => {
    activeFlagsRef.current = activeFlags;
  }, [activeFlags]);

  useEffect(() => {
    collectedRef.current = collectedIds;
  }, [collectedIds]);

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
    const ending = collectedRef.current.length >= 2 ? "follow" : "release";
    setEndingId(ending);
    const endingText = spec.endings.find((item) => item.id === ending);
    setDialogue(endingText?.text ?? "梦在这里收束。");
  }, [spec.endings]);

  const interact = useCallback(() => {
    if (endingId) {
      return;
    }

    const currentLevel = levelRef.current;
    const currentPlayer = playerRef.current;
    const currentFlags = activeFlagsRef.current;
    const playerCenterX = currentPlayer.x + playerWidth / 2;
    const nearbyObjects = currentLevel.objects.filter((object) => isObjectVisible(object, currentFlags) && isNearObject(playerCenterX, currentPlayer.y, object));
    const exitEnabled = !currentLevel.exit.disabled;
    const isNearExit = exitEnabled && Math.abs(playerCenterX - currentLevel.exit.x) <= getExitReach(currentLevel);
    const exitRequirementMet = !currentLevel.exit.requiresFlag || currentFlags[currentLevel.exit.requiresFlag] !== undefined;
    const requiredObject = currentLevel.exit.requiresFlag
      ? nearbyObjects.find(
          (object) =>
            object.interaction?.triggerFlag === currentLevel.exit.requiresFlag &&
            currentFlags[currentLevel.exit.requiresFlag ?? ""] === undefined,
        )
      : undefined;

    if (requiredObject?.interaction) {
      triggerInteraction(requiredObject, currentFlags, setActiveFlags, activeFlagsRef, setDialogue, goToLevel);
      return;
    }

    if (isNearExit && exitRequirementMet) {
      setDialogue(currentLevel.exit.message);
      if (currentLevel.exit.nextLevelId) {
        windowSetTimeout(() => goToLevel(currentLevel.exit.nextLevelId ?? ""), currentLevel.exit.transitionDelayMs ?? 260);
      } else {
        windowSetTimeout(finishDream, 260);
      }
      return;
    }

    const freshInteraction = nearbyObjects.find((object) => object.interaction && currentFlags[object.interaction.triggerFlag] === undefined);
    if (freshInteraction?.interaction) {
      triggerInteraction(freshInteraction, currentFlags, setActiveFlags, activeFlagsRef, setDialogue, goToLevel);
      return;
    }

    if (isNearExit && !exitRequirementMet) {
      setDialogue(currentLevel.exit.requiresMessage ?? "这里还没准备好。");
      return;
    }

    const repeatedInteraction = nearbyObjects.find((object) => object.interaction && currentFlags[object.interaction.triggerFlag] !== undefined);
    if (repeatedInteraction?.interaction) {
      setDialogue(`${repeatedInteraction.label}：${repeatedInteraction.interaction.repeatMessage}`);
      return;
    }

    const nearbyObject = nearbyObjects[0];
    if (nearbyObject) {
      setDialogue(`${nearbyObject.label}：${nearbyObject.message}`);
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
      if (["s", "arrowdown"].includes(key)) {
        controlsRef.current.down = pressed;
        event.preventDefault?.();
      }
      if (key === "g" && pressed && !event.repeat) {
        setDebugVisible((visible) => !visible);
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

      const currentLevel = levelRef.current;
      const currentFlags = activeFlagsRef.current;
      const now = Date.now();
      const hasActiveEffects = extension?.needsContinuousClock === true || currentLevel.effects.some((effect) => {
        const activatedAt = currentFlags[effect.triggerFlag];
        if (activatedAt === undefined) {
          return false;
        }
        return effect.type === "pulse" || now - activatedAt < (effect.durationMs ?? 5000);
      });
      if (hasActiveEffects && now - lastClockRef.current >= animationClockMs) {
        lastClockRef.current = now;
        setClock(now);
      }

      const currentPlayer = playerRef.current;
      if (controlsRef.current.down && currentPlayer.grounded && isStandingOnDropThroughSurface(currentPlayer, currentLevel, currentFlags, now)) {
        dropThroughUntilRef.current = now + 360;
        controlsRef.current.down = false;
        setDialogue("你向下踩，身体从这层可走表面落了下去。");
      }

      const nextPlayer = stepPlayer(currentPlayer, currentLevel, controlsRef.current, currentFlags, now, dropThroughUntilRef.current);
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

      if (!arePlayersEqual(currentPlayer, nextPlayer)) {
        playerRef.current = nextPlayer;
        setPlayer(nextPlayer);
      }
    }, 16);

    return () => clearInterval(intervalId);
  }, [endingId]);

  const ending = endingId ? spec.endings.find((item) => item.id === endingId) : null;
  const cameraX = Math.min(Math.max(player.x - viewportWidth * 0.42, 0), Math.max(level.width - viewportWidth, 0));
  const actionLabel = getActionLabel(level, player, activeFlags, extension);

  return (
    <View style={styles.shell}>
      <View style={styles.topBar}>
        <View style={styles.titleBlock}>
          <Text style={styles.eyebrow}>PixelDream Renderer v3 lab</Text>
          <Text style={styles.title}>{spec.title}</Text>
          <Text style={styles.subtitle}>{spec.subtitle}</Text>
        </View>
        <View style={styles.inventory}>
          <Text style={styles.inventoryLabel}>碎片</Text>
          <Text style={styles.inventoryValue}>{collectedIds.length}/3</Text>
        </View>
      </View>

      <View style={styles.stage} onLayout={(event) => setStageWidth(event.nativeEvent.layout.width)}>
        <View style={[styles.skyTop, { backgroundColor: level.palette.skyTop }]} />
        <View style={[styles.skyBottom, { backgroundColor: level.palette.skyBottom }]} />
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
          <MemoV2Background level={level} scale={scale} />
          <MemoV2ObjectLayer layer="backdrop" level={level} scale={scale} activeFlags={activeFlags} now={clock} playerCenterX={0} extension={extension} />
          <MemoV2EffectLayer layer="backdrop" level={level} scale={scale} activeFlags={activeFlags} now={clock} extension={extension} />
          {level.tileLayers.map((tileLayer) => (
            <MemoV2TileLayer key={tileLayer.id} tileLayer={tileLayer} palette={level.palette} scale={scale} />
          ))}
          <MemoV2AmbientDetailLayer level={level} scale={scale} />
          <MemoV2ObjectLayer
            layer="world"
            level={level}
            scale={scale}
            activeFlags={activeFlags}
            now={clock}
            playerCenterX={level.id === "photo-door-room-v2" ? player.x + playerWidth / 2 : 0}
            extension={extension}
          />
          {level.collectibles.map((collectible) =>
            collectedIds.includes(collectible.id) ? null : <MemoV2Collectible key={collectible.id} collectible={collectible} scale={scale} palette={level.palette} />,
          )}
          <MemoV2ObjectLayer layer="foreground" level={level} scale={scale} activeFlags={activeFlags} now={clock} playerCenterX={0} extension={extension} />
          <V2Player player={player} scale={scale} palette={level.palette} label={spec.player.label} />
          <MemoV2EffectLayer layer="foreground" level={level} scale={scale} activeFlags={activeFlags} now={clock} extension={extension} />
          {debugVisible ? <V3DebugOverlay level={level} scale={scale} activeFlags={activeFlags} now={clock} /> : null}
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
          <HoldButton label="下" onHold={(pressed) => setControl("down", pressed, controlsRef)} />
          <Pressable style={styles.controlButton} onPress={interact}>
            <Text style={styles.controlText}>{actionLabel}</Text>
          </Pressable>
          <Pressable style={[styles.controlButton, debugVisible ? styles.controlButtonActive : null]} onPress={() => setDebugVisible((visible) => !visible)}>
            <Text style={styles.controlText}>调试</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.hint}>键盘：A/D 或方向键移动，空格跳跃，S/↓ 从可穿平台下落，E 互动，G 调试。</Text>
    </View>
  );
}

function triggerInteraction(
  object: PixelDreamV2ObjectSpec,
  currentFlags: Record<string, number>,
  setActiveFlags: (flags: Record<string, number>) => void,
  activeFlagsRef: MutableRefObject<Record<string, number>>,
  setDialogue: (dialogue: string) => void,
  goToLevel?: (nextLevelId: string) => void,
) {
  if (!object.interaction) {
    return;
  }

  if (object.interaction.requiresFlag && currentFlags[object.interaction.requiresFlag] === undefined) {
    setDialogue(object.interaction.requiresMessage ?? "这里还没有准备好。");
    return;
  }

  const nextFlags = {
    ...currentFlags,
    [object.interaction.triggerFlag]: Date.now(),
  };
  activeFlagsRef.current = nextFlags;
  setActiveFlags(nextFlags);
  setDialogue(`${object.label}：${object.interaction.message}`);

  if (object.interaction.nextLevelId && goToLevel) {
    const nextLevelId = object.interaction.nextLevelId;
    windowSetTimeout(() => goToLevel(nextLevelId), object.interaction.transitionDelayMs ?? 420);
  }
}

function createPlayerState(level: PixelDreamV2LevelSpec): PlayerState {
  return {
    x: level.startX,
    y: level.groundY - playerHeight,
    vy: 0,
    facing: "right",
    grounded: true,
  };
}

function arePlayersEqual(first: PlayerState, second: PlayerState) {
  return first.x === second.x && first.y === second.y && first.vy === second.vy && first.facing === second.facing && first.grounded === second.grounded;
}

function stepPlayer(
  player: PlayerState,
  level: PixelDreamV2LevelSpec,
  controls: ControlsState,
  activeFlags: Record<string, number>,
  now: number,
  dropThroughUntil: number,
): PlayerState {
  let nextX = player.x;
  let nextVy = player.vy + gravity;
  let facing = player.facing;
  const speedMultiplier = getSoftObstacleSpeedMultiplier(player, level, activeFlags);

  if (controls.left) {
    nextX -= moveSpeed * speedMultiplier;
    facing = "left";
  }
  if (controls.right) {
    nextX += moveSpeed * speedMultiplier;
    facing = "right";
  }
  if (controls.jump && player.grounded) {
    nextVy = jumpVelocity;
  }

  nextX = clamp(nextX, 0, level.width - playerWidth);
  let nextY = player.y + nextVy;
  let grounded = false;
  const landingSurfaceY = getLandingSurfaceY(player, nextX, nextY, level, activeFlags, now, dropThroughUntil);

  if (landingSurfaceY !== undefined) {
    nextY = landingSurfaceY - playerHeight;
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

function getLandingSurfaceY(
  player: PlayerState,
  nextX: number,
  nextY: number,
  level: PixelDreamV2LevelSpec,
  activeFlags: Record<string, number>,
  now: number,
  dropThroughUntil: number,
) {
  const currentBottom = player.y + playerHeight;
  const nextBottom = nextY + playerHeight;
  const playerCenterX = nextX + playerWidth / 2;
  const snapTolerance = player.grounded ? 12 : 8;
  const walkableSurface = (level.walkableZones ?? [])
    .filter((zone) => isWalkableZoneEnabled(zone, activeFlags, now) && now >= dropThroughUntil && isPlayerOverWalkableZone(playerCenterX, zone))
    .map((zone) => getWalkableSurfaceY(zone, playerCenterX))
    .filter((surfaceY) => nextBottom >= surfaceY && currentBottom <= surfaceY + snapTolerance)
    .sort((first, second) => first - second)[0];

  if (walkableSurface !== undefined) {
    return walkableSurface;
  }
  if (nextBottom >= level.groundY) {
    return level.groundY;
  }
  return undefined;
}

function isWalkableZoneVisible(zone: PixelDreamV2WalkableZoneSpec, activeFlags: Record<string, number>) {
  if (zone.hiddenWhenFlag && activeFlags[zone.hiddenWhenFlag] !== undefined) {
    return false;
  }
  if (zone.visibleWhenFlag && activeFlags[zone.visibleWhenFlag] === undefined) {
    return false;
  }
  return true;
}

function isWalkableZoneEnabled(zone: PixelDreamV2WalkableZoneSpec, activeFlags: Record<string, number>, now: number) {
  if (!isWalkableZoneVisible(zone, activeFlags)) {
    return false;
  }

  const v3Zone = zone as PixelDreamV3WalkableZoneSpec;
  if (!v3Zone.visibleWhenFlag || !v3Zone.enableDelayMs) {
    return true;
  }

  const activatedAt = activeFlags[v3Zone.visibleWhenFlag];
  if (activatedAt === undefined) {
    return false;
  }

  return now - activatedAt >= v3Zone.enableDelayMs;
}

function isStandingOnDropThroughSurface(player: PlayerState, level: PixelDreamV2LevelSpec, activeFlags: Record<string, number>, now: number) {
  const playerCenterX = player.x + playerWidth / 2;
  const playerBottom = player.y + playerHeight;
  return (level.walkableZones ?? []).some((zone) => {
    const v3Zone = zone as PixelDreamV3WalkableZoneSpec;
    if (v3Zone.dropThrough === false || !isWalkableZoneEnabled(zone, activeFlags, now) || !isPlayerOverWalkableZone(playerCenterX, zone)) {
      return false;
    }

    const surfaceY = getWalkableSurfaceY(zone, playerCenterX);
    return Math.abs(playerBottom - surfaceY) <= 6;
  });
}

function isPlayerOverWalkableZone(playerCenterX: number, zone: PixelDreamV2WalkableZoneSpec) {
  return playerCenterX >= zone.x && playerCenterX <= zone.x + zone.width;
}

function getWalkableSurfaceY(zone: PixelDreamV2WalkableZoneSpec, playerCenterX: number) {
  if (zone.endY === undefined || zone.width <= 0) {
    return zone.y;
  }
  const progress = clamp((playerCenterX - zone.x) / zone.width, 0, 1);
  return zone.y + (zone.endY - zone.y) * progress;
}

function getSoftObstacleSpeedMultiplier(player: PlayerState, level: PixelDreamV2LevelSpec, activeFlags: Record<string, number>) {
  const playerCenterX = player.x + playerWidth / 2;
  const playerCenterY = player.y + playerHeight / 2;
  const softObstacle = level.objects.find(
    (object) =>
      object.softObstacle &&
      isObjectVisible(object, activeFlags) &&
      playerCenterX >= object.x &&
      playerCenterX <= object.x + object.width &&
      playerCenterY >= object.y &&
      playerCenterY <= object.y + object.height,
  );
  return softObstacle ? 0.48 : 1;
}

function isNearObject(playerCenterX: number, playerY: number, object: PixelDreamV2ObjectSpec) {
  const bounds = getInteractionDebugBounds(object);
  const playerCenterY = playerY + playerHeight / 2;
  return playerCenterX >= bounds.x && playerCenterX <= bounds.x + bounds.width && playerCenterY >= bounds.y && playerCenterY <= bounds.y + bounds.height;
}

function getObjectInteractionReach(object: PixelDreamV2ObjectSpec) {
  const objectCenterX = object.x + object.width / 2;
  const objectCenterY = object.y + object.height / 2;
  const isV3HighWallHotspot = object.sprite === "v3_empty_hotspot" && object.y + object.height < 360;
  const horizontalMargin =
    object.sprite === "classroom_notice" || object.sprite === "classroom_notice_bloom"
      ? 150
      : object.sprite === "deep_mall_escalator" || object.sprite === "deep_mall_escalator_awake"
        ? 132
      : object.sprite === "deep_mall_glow_fish" || object.sprite === "deep_mall_entrance"
        ? 128
      : object.sprite === "bus_window_scene"
        ? object.width / 2 + 24
        : object.sprite === "bus_stop" || object.sprite === "empty_station"
          ? 124
          : object.sprite === "bus"
            ? 150
            : object.sprite === "bus_door"
              ? 108
              : object.sprite === "v3_empty_hotspot"
                ? 18
                : object.interaction
                  ? 64
                  : 76;
  const verticalMargin =
    object.sprite === "classroom_notice" || object.sprite === "classroom_notice_bloom" || object.sprite === "bus_window_scene"
      ? 260
      : object.sprite === "deep_mall_escalator" || object.sprite === "deep_mall_escalator_awake"
        ? 230
        : isV3HighWallHotspot
          ? 130
        : object.sprite === "v3_empty_hotspot"
          ? 24
          : object.interaction
            ? 72
            : 82;
  return {
    centerX: objectCenterX,
    centerY: objectCenterY,
    horizontalReach: object.width / 2 + horizontalMargin,
    verticalReach: object.height / 2 + verticalMargin,
  };
}

function getExitReach(level: PixelDreamV2LevelSpec) {
  if (level.exit.disabled) {
    return 0;
  }
  return level.exit.range ?? 132;
}

function getActionLabel(level: PixelDreamV2LevelSpec, player: PlayerState, activeFlags: Record<string, number>, extension?: DreamRendererExtension) {
  const playerCenterX = player.x + playerWidth / 2;
  const nearbyObjects = level.objects.filter((object) => isObjectVisible(object, activeFlags) && isNearObject(playerCenterX, player.y, object));
  const isNearExit = !level.exit.disabled && Math.abs(playerCenterX - level.exit.x) <= getExitReach(level);
  const exitRequirementMet = !level.exit.requiresFlag || activeFlags[level.exit.requiresFlag] !== undefined;

  const requiredObject = !level.exit.disabled && level.exit.requiresFlag
    ? nearbyObjects.find((object) => object.interaction?.triggerFlag === level.exit.requiresFlag && activeFlags[level.exit.requiresFlag ?? ""] === undefined)
    : undefined;
  if (requiredObject) {
    return getObjectActionLabel(requiredObject, extension);
  }
  if (isNearExit && exitRequirementMet) {
    return level.exit.label;
  }

  const freshInteraction = nearbyObjects.find((object) => object.interaction && activeFlags[object.interaction.triggerFlag] === undefined);
  if (freshInteraction) {
    if (freshInteraction.interaction?.requiresFlag && activeFlags[freshInteraction.interaction.requiresFlag] === undefined) {
      return "互动";
    }
    return getObjectActionLabel(freshInteraction, extension);
  }

  if (isNearExit && !exitRequirementMet) {
    return "未就绪";
  }

  const repeatedInteraction = nearbyObjects.find((object) => object.interaction && activeFlags[object.interaction.triggerFlag] !== undefined);
  if (repeatedInteraction) {
    return getObjectActionLabel(repeatedInteraction, extension);
  }

  return "互动";
}

function getObjectActionLabel(object: PixelDreamV2ObjectSpec, extension?: DreamRendererExtension) {
  const extensionLabel = extension?.getActionLabel?.(object);
  if (extensionLabel) {
    return extensionLabel;
  }

  if (object.sprite === "bus_stop") {
    return "按站牌";
  }
  if (object.sprite === "bus_window_scene") {
    return "看窗";
  }
  if (object.sprite === "bus") {
    return "上车";
  }
  if (object.sprite === "bus_door") {
    return "下车";
  }
  if (object.sprite === "seat") {
    return "坐下";
  }
  if (object.sprite === "saturn_far") {
    return "回望";
  }
  if (object.sprite === "old_camera") {
    return "按快门";
  }
  if (object.sprite === "darkroom_door") {
    return "进暗房";
  }
  if (object.sprite === "developing_rope") {
    return "拉显影绳";
  }
  if (object.sprite === "developed_photo") {
    return "进照片";
  }
  if (object.sprite === "photo_door") {
    return "触摸照片";
  }
  if (object.sprite === "station_bell") {
    return "按铃";
  }
  if (object.sprite === "loop_puddle") {
    return "靠近水洼";
  }
  if (object.sprite === "stranger_raincoat") {
    return "查看雨衣";
  }
  if (object.sprite === "chalk_window_closed") {
    return "触摸窗台";
  }
  if (object.sprite === "chalk_window_open") {
    return "靠近窗光";
  }
  if (object.sprite === "paper_desks_sprout") {
    return "摸纸芽";
  }
  if (object.sprite === "paper_desks_bloom") {
    return "摸纸花";
  }
  if (object.sprite === "classroom_notice" || object.sprite === "classroom_notice_bloom") {
    return "看公告";
  }
  if (object.sprite === "named_umbrella") {
    return object.id.includes("forest") ? "开伞" : "拿伞";
  }
  if (object.sprite === "ownerless_umbrella_belt") {
    return "跟随";
  }
  if (object.sprite === "low_umbrella_rib") {
    return "触碰";
  }
  return "互动";
}

function V3DebugOverlay({
  level,
  scale,
  activeFlags,
  now,
}: {
  level: PixelDreamV2LevelSpec;
  scale: number;
  activeFlags: Record<string, number>;
  now: number;
}) {
  const v3Level = level as PixelDreamV3LevelSpec;
  const visibleAnchors = (v3Level.geometryAnchors ?? []).filter((anchor) => isV3AnchorVisible(anchor, activeFlags));
  const visibleWalkableZones = (level.walkableZones ?? []).filter((zone) => isWalkableZoneVisible(zone, activeFlags));
  const visibleFrames = ((v3Level.occludingFrames ?? []) as PixelDreamV3OccludingFrameSpec[]).filter((frame) => isV3FrameVisible(frame, activeFlags));
  const visibleInteractions = level.objects.filter((object) => object.interaction && isObjectVisible(object, activeFlags));
  const visibleEffects = (level.effects ?? []) as PixelDreamV3EffectSpec[];
  const exitReach = getExitReach(level);

  return (
    <View pointerEvents="none" style={[styles.v3DebugLayer, { height: viewportHeight * scale, width: level.width * scale }]}>
      {visibleAnchors.map((anchor) => (
        <V3AnchorDebug key={`${anchor.id}-anchor-debug`} anchor={anchor} scale={scale} />
      ))}
      {visibleWalkableZones.map((zone) => (
        <V3WalkableDebug key={zone.id} zone={zone as PixelDreamV3WalkableZoneSpec} scale={scale} activeFlags={activeFlags} now={now} />
      ))}
      {visibleFrames.map((frame) => (
        <View key={`${frame.id}-frame-debug`} style={[styles.v3FrameDebug, rect(frame.y, frame.x, frame.width, frame.height, scale)]}>
          <Text style={[styles.v3DebugText, { color: "#e9d5ff", fontSize: 10 * scale }]}>{frame.debugLabel ?? frame.id}</Text>
        </View>
      ))}
      {visibleEffects.map((effect) => {
        const active = effect.triggerFlag ? activeFlags[effect.triggerFlag] !== undefined : true;
        return (
          <View
            key={`${effect.id}-effect-debug`}
            style={[
              styles.v3EffectDebug,
              rect(effect.y, effect.x, effect.width, effect.height, scale),
              { borderColor: active ? "#f472b6" : "#9ca3af", opacity: active ? 1 : 0.56 },
            ]}
          >
            <Text style={[styles.v3DebugText, { color: active ? "#fbcfe8" : "#e5e7eb", fontSize: 10 * scale }]}>{`effect:${effect.type}`}</Text>
          </View>
        );
      })}
      {visibleInteractions.map((object) => {
        const bounds = getInteractionDebugBounds(object);
        return (
          <View key={`${object.id}-interaction-debug`} style={[styles.v3InteractionDebug, rect(bounds.y, bounds.x, bounds.width, bounds.height, scale)]}>
            <Text style={[styles.v3DebugText, { fontSize: 10 * scale }]}>{object.interaction?.triggerFlag}</Text>
          </View>
        );
      })}
      {!level.exit.disabled ? (
        <View style={[styles.v3ExitDebug, rect(level.groundY - 96, level.exit.x - exitReach, exitReach * 2, 96, scale)]}>
          <Text style={[styles.v3DebugText, { fontSize: 10 * scale }]}>{level.exit.requiresFlag ? `exit:${level.exit.requiresFlag}` : "exit"}</Text>
        </View>
      ) : null}
    </View>
  );
}

function isV3AnchorVisible(anchor: PixelDreamV3GeometryAnchorSpec, activeFlags: Record<string, number>) {
  if (anchor.hiddenWhenFlag && activeFlags[anchor.hiddenWhenFlag] !== undefined) {
    return false;
  }
  if (anchor.visibleWhenFlag && activeFlags[anchor.visibleWhenFlag] === undefined) {
    return false;
  }
  return true;
}

function isV3FrameVisible(frame: PixelDreamV3OccludingFrameSpec, activeFlags: Record<string, number>) {
  if (frame.hiddenWhenFlag && activeFlags[frame.hiddenWhenFlag] !== undefined) {
    return false;
  }
  if (frame.visibleWhenFlag && activeFlags[frame.visibleWhenFlag] === undefined) {
    return false;
  }
  return true;
}

function V3AnchorDebug({ anchor, scale }: { anchor: PixelDreamV3GeometryAnchorSpec; scale: number }) {
  const bounds = getAnchorDebugBounds(anchor);
  return (
    <View style={[styles.v3AnchorDebug, rect(bounds.y, bounds.x, bounds.width, bounds.height, scale)]}>
      <Text style={[styles.v3DebugText, { color: "#fecdd3", fontSize: 10 * scale }]}>{anchor.debugLabel ?? `${anchor.role}:${anchor.id}`}</Text>
    </View>
  );
}

function getAnchorDebugBounds(anchor: PixelDreamV3GeometryAnchorSpec) {
  if (anchor.endY === undefined) {
    return {
      height: anchor.height,
      width: anchor.width,
      x: anchor.x,
      y: anchor.y,
    };
  }

  const top = Math.min(anchor.y, anchor.endY);
  const height = Math.max(Math.abs(anchor.endY - anchor.y), anchor.height, 10);
  return {
    height,
    width: anchor.width,
    x: anchor.x,
    y: top,
  };
}

function V3WalkableDebug({
  zone,
  scale,
  activeFlags,
  now,
}: {
  zone: PixelDreamV3WalkableZoneSpec;
  scale: number;
  activeFlags: Record<string, number>;
  now: number;
}) {
  const endY = zone.endY ?? zone.y;
  const top = Math.min(zone.y, endY);
  const height = Math.max(Math.abs(endY - zone.y), zone.height ?? 10, 10);
  const enabled = isWalkableZoneEnabled(zone, activeFlags, now);
  const segments = zone.endY === undefined ? [] : Array.from({ length: 9 });

  return (
    <View style={[styles.v3WalkableDebug, rect(top, zone.x, zone.width, height, scale), { borderColor: enabled ? "#22c55e" : "#f97316" }]}>
      <Text style={[styles.v3DebugText, { color: enabled ? "#bbf7d0" : "#fed7aa", fontSize: 10 * scale }]}>{zone.debugLabel ?? zone.id}</Text>
      {segments.map((_, index) => {
        const progress = index / 8;
        const x = zone.width * progress;
        const y = zone.y + (endY - zone.y) * progress - top;
        return (
          <View
            key={`${zone.id}-segment-${index}`}
            style={[
              styles.v3WalkableSurfaceDot,
              {
                backgroundColor: enabled ? "#22c55e" : "#f97316",
                height: 5 * scale,
                left: x * scale,
                top: y * scale,
                width: 5 * scale,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

function getInteractionDebugBounds(object: PixelDreamV2ObjectSpec) {
  const reach = getObjectInteractionReach(object);
  const width = reach.horizontalReach * 2;
  const height = reach.verticalReach * 2;
  return {
    height,
    width,
    x: reach.centerX - reach.horizontalReach,
    y: reach.centerY - reach.verticalReach,
  };
}

function isObjectVisible(object: PixelDreamV2ObjectSpec, activeFlags: Record<string, number>) {
  if (object.hiddenWhenFlag && activeFlags[object.hiddenWhenFlag] !== undefined) {
    return false;
  }
  if (object.visibleWhenFlag && activeFlags[object.visibleWhenFlag] === undefined) {
    return false;
  }
  return true;
}

function setControl(key: keyof ControlsState, pressed: boolean, controlsRef: MutableRefObject<ControlsState>) {
  controlsRef.current[key] = pressed;
}

function windowSetTimeout(callback: () => void, ms: number) {
  const timer = setTimeout(callback, ms);
  return timer;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function seededUnit(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function easeOutBack(value: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const t = clamp(value, 0, 1) - 1;
  return 1 + c3 * t * t * t + c1 * t * t;
}

function rect(top: number, left: number, width: number, height: number, scale: number) {
  return {
    height: height * scale,
    left: left * scale,
    top: top * scale,
    width: width * scale,
  };
}

function V2Background({ level, scale }: { level: PixelDreamV2LevelSpec; scale: number }) {
  return (
    <>
      {Array.from({ length: level.background.stars }).map((_, index) => {
        const size = 2 + Math.floor(seededUnit(index + 13) * 3);
        return (
          <View
            key={`v2-star-${level.id}-${index}`}
            style={[
              styles.star,
              {
                backgroundColor: index % 5 === 0 ? level.palette.accent : "#dbeafe",
                height: size * scale,
                left: seededUnit(index + 1) * level.width * scale,
                opacity: 0.28 + seededUnit(index + 3) * 0.48,
                top: (28 + seededUnit(index + 2) * 230) * scale,
                width: size * scale,
              },
            ]}
          />
        );
      })}
      {level.background.parallax.map((item) => (
        <V2ParallaxItem key={item.id} item={item} scale={scale} />
      ))}
    </>
  );
}

function V2ParallaxItem({
  item,
  scale,
}: {
  item: PixelDreamV2BackgroundSpec["parallax"][number];
  scale: number;
}) {
  if (item.kind === "lights") {
    return (
      <View style={[styles.parallaxLayer, rect(item.y, item.x, item.width, item.height, scale)]}>
        {Array.from({ length: 10 }).map((_, index) => (
          <View
            key={`${item.id}-${index}`}
            style={[
              styles.horizonLight,
              {
                backgroundColor: item.color,
                height: (3 + (index % 2)) * scale,
                left: (index * 48 + 10) * scale,
                opacity: item.opacity ?? 0.4,
                top: (12 + (index % 4) * 14) * scale,
                width: (18 + (index % 3) * 10) * scale,
              },
            ]}
          />
        ))}
      </View>
    );
  }

  if (item.kind === "ridge") {
    return <V2Ridge item={item} scale={scale} />;
  }

  if (item.kind === "cloud") {
    return <V2PixelCloud item={item} scale={scale} />;
  }

  return (
    <View
      style={[
        styles.nebula,
        rect(item.y, item.x, item.width, item.height, scale),
        {
          backgroundColor: item.color,
          opacity: item.opacity ?? 1,
        },
      ]}
    />
  );
}

function V2Ridge({ item, scale }: { item: PixelDreamV2BackgroundSpec["parallax"][number]; scale: number }) {
  const blockCount = Math.max(6, Math.floor(item.width / 96));
  return (
    <View style={[styles.parallaxLayer, rect(item.y, item.x, item.width, item.height, scale), { opacity: item.opacity ?? 1 }]}>
      <View style={[styles.ridgeBase, { backgroundColor: item.color, height: item.height * 0.58 * scale, top: item.height * 0.42 * scale, width: item.width * scale }]} />
      {Array.from({ length: blockCount }).map((_, index) => {
        const seed = item.id.length * 31 + index * 17;
        const blockWidth = item.width / blockCount + seededUnit(seed) * 36;
        const blockHeight = item.height * (0.18 + seededUnit(seed + 2) * 0.36);
        return (
          <View
            key={`${item.id}-ridge-block-${index}`}
            style={[
              styles.ridgeBlock,
              {
                backgroundColor: index % 3 === 0 ? item.color : "rgba(248, 250, 252, 0.08)",
                height: blockHeight * scale,
                left: (index * (item.width / blockCount) - 8) * scale,
                top: (item.height * 0.42 - blockHeight * 0.55) * scale,
                width: blockWidth * scale,
              },
            ]}
          />
        );
      })}
      {Array.from({ length: Math.max(3, Math.floor(item.width / 180)) }).map((_, index) => (
        <View
          key={`${item.id}-ridge-glow-${index}`}
          style={[
            styles.ridgeGlow,
            {
              backgroundColor: "rgba(248, 250, 252, 0.12)",
              height: 4 * scale,
              left: (index * 168 + 42) * scale,
              top: (item.height * (0.45 + (index % 3) * 0.12)) * scale,
              width: (46 + (index % 2) * 30) * scale,
            },
          ]}
        />
      ))}
    </View>
  );
}

function V2PixelCloud({ item, scale }: { item: PixelDreamV2BackgroundSpec["parallax"][number]; scale: number }) {
  return (
    <View style={[styles.parallaxLayer, rect(item.y, item.x, item.width, item.height, scale), { opacity: item.opacity ?? 1 }]}>
      {[0.05, 0.18, 0.36, 0.56, 0.72].map((left, index) => (
        <View
          key={`${item.id}-cloud-${index}`}
          style={[
            styles.cloudBlock,
            {
              backgroundColor: item.color,
              height: item.height * (0.42 + (index % 2) * 0.22) * scale,
              left: item.width * left * scale,
              top: item.height * (index % 2 === 0 ? 0.24 : 0.08) * scale,
              width: item.width * (0.18 + (index % 3) * 0.04) * scale,
            },
          ]}
        />
      ))}
      <View style={[styles.cloudBlock, { backgroundColor: "rgba(248, 250, 252, 0.08)", height: 5 * scale, left: item.width * 0.18 * scale, top: item.height * 0.64 * scale, width: item.width * 0.56 * scale }]} />
    </View>
  );
}

function V2TileLayer({
  tileLayer,
  palette,
  scale,
}: {
  tileLayer: PixelDreamV2TileLayerSpec;
  palette: PixelDreamV2Palette;
  scale: number;
}) {
  return (
    <>
      {tileLayer.tiles.map((tileRect) => (
        <V2TileRect key={tileRect.id} tileRect={tileRect} tileSize={tileLayer.tileSize} palette={palette} scale={scale} />
      ))}
    </>
  );
}

function V2TileRect({
  tileRect,
  tileSize,
  palette,
  scale,
}: {
  tileRect: PixelDreamV2TileRectSpec;
  tileSize: number;
  palette: PixelDreamV2Palette;
  scale: number;
}) {
  return (
    <View style={[styles.tileRect, rect(tileRect.y, tileRect.x, tileRect.columns * tileSize, tileRect.rows * tileSize, scale)]}>
      {Array.from({ length: tileRect.rows }).flatMap((_, row) =>
        Array.from({ length: tileRect.columns }).map((__, column) => {
          const seed = row * 137 + column * 19 + tileRect.id.length;
          const isTop = row === 0;
          const color = getTileColor(tileRect.tile, row, column, palette, seed);
          const opacity = getTileOpacity(tileRect.tile, row, column, seed);
          return (
            <View
              key={`${tileRect.id}-${row}-${column}`}
              style={[
                styles.tile,
                {
                  backgroundColor: color,
                  height: tileSize * scale,
                  left: column * tileSize * scale,
                  opacity,
                  top: row * tileSize * scale,
                  width: tileSize * scale,
                },
              ]}
            />
          );
        }),
      )}
    </View>
  );
}

function getTileColor(tile: PixelDreamV2TileRectSpec["tile"], row: number, column: number, palette: PixelDreamV2Palette, seed: number) {
  if (tile === "cabin_floor") {
    if (row === 0) {
      return seededUnit(seed) > 0.72 ? "#49445f" : "#343148";
    }
    return seededUnit(seed) > 0.66 ? "#332f46" : "#27263a";
  }
  if (tile === "wilderness") {
    if (row === 0) {
      return seededUnit(seed) > 0.76 ? "#43506a" : "#2b3148";
    }
    return seededUnit(seed) > 0.82 ? "#39445d" : "#202437";
  }
  if (tile === "wood_floor") {
    if (row === 0) {
      return column % 5 === 0 ? "#8a5a4c" : "#5a342f";
    }
    return seededUnit(seed) > 0.72 ? "#4a2b2d" : "#2c1c22";
  }
  if (tile === "wet_tile") {
    if (row === 0) {
      return seededUnit(seed) > 0.64 ? "#682737" : "#3b121e";
    }
    return seededUnit(seed) > 0.72 ? "#3d1721" : "#1c0b10";
  }
  if (tile === "photo_floor") {
    if (row === 0) {
      return column % 6 === 0 ? "#776b62" : "#352832";
    }
    return seededUnit(seed) > 0.8 ? "#2e2430" : "#161219";
  }
  if (tile === "platform") {
    return row === 0 ? "#8a83a7" : "#5c5877";
  }
  if (row === 0) {
    return column % 14 === 0 ? "#665f80" : "#37364f";
  }
  return seededUnit(seed) > 0.78 ? "#3d3a56" : "#28283d";
}

function getTileOpacity(tile: PixelDreamV2TileRectSpec["tile"], row: number, column: number, seed: number) {
  if (tile === "platform") {
    return 1;
  }
  return 1;
}

function V2AmbientDetailLayer({ level, scale }: { level: PixelDreamV2LevelSpec; scale: number }) {
  const isCabin = level.id.includes("bus-interior");
  const isWilderness = level.id.includes("wilderness");
  const count = isWilderness ? Math.max(22, Math.floor(level.width / 48)) : Math.max(14, Math.floor(level.width / 76));

  return (
    <View pointerEvents="none" style={[styles.ambientLayer, { height: viewportHeight * scale, width: level.width * scale }]}>
      {Array.from({ length: count }).map((_, index) => {
        const seed = index * 41 + level.id.length;
        const x = seededUnit(seed) * level.width;
        const y = level.groundY - 42 + seededUnit(seed + 1) * 36;
        const width = 5 + Math.floor(seededUnit(seed + 2) * 18);
        const height = 3 + Math.floor(seededUnit(seed + 3) * 8);
        return (
          <View
            key={`${level.id}-ground-detail-${index}`}
            style={[
              styles.groundDetail,
              {
                backgroundColor: isWilderness ? "#8fd3ff" : index % 3 === 0 ? "#6f6a91" : "#4c4a68",
                height: Math.max(2, height * 0.62) * scale,
                left: x * scale,
                opacity: isCabin ? 0.1 : isWilderness ? 0.26 : 0.16,
                top: y * scale,
                width: Math.max(8, width * 0.82) * scale,
              },
            ]}
          />
        );
      })}
      {isWilderness
        ? Array.from({ length: 18 }).map((_, index) => {
            const seed = index * 73 + 11;
            const x = seededUnit(seed) * level.width;
            const tuftHeight = 12 + seededUnit(seed + 2) * 22;
            return (
              <View key={`${level.id}-tuft-${index}`} style={[styles.grassTuft, { left: x * scale, top: (level.groundY - tuftHeight) * scale }]}>
                <View style={[styles.grassBlade, { backgroundColor: level.palette.accent, height: tuftHeight * scale, left: 0, width: 4 * scale }]} />
                <View style={[styles.grassBlade, { backgroundColor: level.palette.glow, height: tuftHeight * 0.72 * scale, left: 7 * scale, top: tuftHeight * 0.28 * scale, width: 4 * scale }]} />
              </View>
            );
          })
        : null}
      {isCabin
        ? Array.from({ length: 16 }).map((_, index) => (
            <View
              key={`${level.id}-rivet-${index}`}
              style={[
                styles.cabinRivet,
                {
                  backgroundColor: index % 2 === 0 ? level.palette.accent : "#dbeafe",
                  height: 5 * scale,
                  left: (80 + index * 58) * scale,
                  opacity: 0.46,
                  top: (360 + (index % 3) * 28) * scale,
                  width: 5 * scale,
                },
              ]}
            />
          ))
        : null}
    </View>
  );
}

function V2ObjectLayer({
  layer,
  level,
  scale,
  activeFlags,
  now,
  playerCenterX,
  extension,
}: {
  layer: PixelDreamV2ObjectSpec["layer"];
  level: PixelDreamV2LevelSpec;
  scale: number;
  activeFlags: Record<string, number>;
  now: number;
  playerCenterX: number;
  extension?: DreamRendererExtension;
}) {
  return (
    <>
      {level.objects
        .filter((object) => object.layer === layer && isObjectVisible(object, activeFlags))
        .map((object) => (
          <V2Sprite key={object.id} object={object} level={level} scale={scale} activeFlags={activeFlags} now={now} playerCenterX={playerCenterX} extension={extension} />
        ))}
    </>
  );
}

function V2Sprite({
  object,
  level,
  scale,
  activeFlags,
  now,
  playerCenterX,
  extension,
}: {
  object: PixelDreamV2ObjectSpec;
  level: PixelDreamV2LevelSpec;
  scale: number;
  activeFlags: Record<string, number>;
  now: number;
  playerCenterX: number;
  extension?: DreamRendererExtension;
}) {
  const palette = level.palette;
  const extensionSprite = extension?.objectSprites?.[object.sprite]?.({
    object,
    level,
    scale,
    palette,
    activeFlags,
    now,
    playerCenterX,
    helpers: rendererHelpers,
  });
  if (extensionSprite !== undefined) {
    return <>{extensionSprite}</>;
  }

  if (object.sprite === "saturn_near" || object.sprite === "saturn_far") {
    return (
      <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
        <SaturnV2 width={object.width} height={object.height} scale={scale} palette={palette} far={object.sprite === "saturn_far"} />
      </View>
    );
  }

  if (object.sprite === "bus_window_scene") {
    const recededAt = activeFlags[object.interaction?.triggerFlag ?? ""];
    const recedeProgress = recededAt === undefined ? 0 : clamp((now - recededAt) / 5200, 0, 1);
    const saturnWidth = object.width * (0.98 - recedeProgress * 0.82);
    const saturnHeight = object.height * (1.14 - recedeProgress * 0.88);
    const saturnX = -86 + recedeProgress * object.width * 0.78;
    const saturnY = -24 + recedeProgress * 76;
    return (
      <View style={[styles.sprite, styles.windowScene, rect(object.y, object.x, object.width, object.height, scale)]}>
        <View style={[styles.windowSky, { backgroundColor: palette.skyBottom, height: object.height * scale, width: object.width * scale }]} />
        <SaturnV2 width={saturnWidth} height={saturnHeight} scale={scale} palette={palette} far={recedeProgress > 0.56} x={saturnX} y={saturnY} />
        {Array.from({ length: 18 }).map((_, index) => (
          <View
            key={`${object.id}-window-pixel-${index}`}
            style={[
              styles.windowPixel,
              {
                backgroundColor: index % 4 === 0 ? palette.accent : "#dbeafe",
                height: (2 + (index % 2) * 2) * scale,
                left: (54 + index * 42) * scale,
                opacity: 0.16 + (index % 5) * 0.06,
                top: (44 + (index % 5) * 26) * scale,
                width: (10 + (index % 3) * 10) * scale,
              },
            ]}
          />
        ))}
        <RoadLines width={object.width} height={object.height} scale={scale} palette={palette} top={object.height * 0.62} />
      </View>
    );
  }

  if (object.sprite === "bus_cabin") {
    return <BusCabinV2 object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "bus_door") {
    return (
      <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
        <View style={[styles.busDoorFrame, { borderColor: palette.accent, height: object.height * scale, width: object.width * scale }]} />
        <View style={[styles.busDoorGlass, { backgroundColor: "rgba(186, 230, 253, 0.28)", height: object.height * 0.62 * scale, left: object.width * 0.18 * scale, top: object.height * 0.12 * scale, width: object.width * 0.64 * scale }]} />
        <View style={[styles.busDoorSplit, { backgroundColor: palette.shadow, height: object.height * scale, left: object.width * 0.48 * scale, width: 4 * scale }]} />
        <View style={[styles.busDoorGlow, { backgroundColor: palette.glow, height: object.height * 0.82 * scale, left: object.width * 0.83 * scale, opacity: 0.32, top: object.height * 0.08 * scale, width: 6 * scale }]} />
      </View>
    );
  }

  if (object.sprite === "horizon_mask") {
    return (
      <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
        <View style={[styles.horizonMaskBase, { backgroundColor: "#18214f", height: object.height * 0.52 * scale, top: 0, width: object.width * scale }]} />
        <View style={[styles.horizonMaskLine, { backgroundColor: "#9eb5ef", height: 5 * scale, top: 0, width: object.width * scale }]} />
        <View style={[styles.horizonMaskNear, { backgroundColor: "#2a315b", height: object.height * 0.58 * scale, top: object.height * 0.32 * scale, width: object.width * scale }]} />
        <View style={[styles.horizonMaskGround, { backgroundColor: "#222338", height: object.height * 0.46 * scale, top: object.height * 0.58 * scale, width: object.width * scale }]} />
        {Array.from({ length: 10 }).map((_, index) => (
          <View
            key={`${object.id}-block-${index}`}
            style={[
              styles.horizonMaskBlock,
              {
                backgroundColor: index % 2 === 0 ? "#252f63" : "#363f70",
                height: (30 + (index % 4) * 12) * scale,
                left: (index * 116 - 28) * scale,
                top: (4 + (index % 3) * 14) * scale,
                width: (150 + (index % 3) * 42) * scale,
              },
            ]}
          />
        ))}
      </View>
    );
  }

  if (object.sprite === "bus_stop" || object.sprite === "empty_station") {
    return (
      <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
        <View style={[styles.stationPole, { backgroundColor: palette.accent, height: object.height * 0.82 * scale, left: object.width * 0.48 * scale, top: object.height * 0.16 * scale, width: 10 * scale }]} />
        <View style={[styles.stationBoard, { backgroundColor: object.sprite === "empty_station" ? palette.shadow : "#111827", borderColor: object.sprite === "empty_station" ? palette.glow : palette.accent, height: object.height * 0.32 * scale, width: object.width * 0.96 * scale }]} />
        <View style={[styles.stationGlyph, { backgroundColor: object.sprite === "empty_station" ? "#64748b" : palette.accent, height: 8 * scale, left: object.width * 0.22 * scale, top: object.height * 0.12 * scale, width: object.width * 0.52 * scale }]} />
      </View>
    );
  }

  if (object.sprite === "bus") {
    return <BusSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "crowd") {
    const people = [
      { left: 0, top: 18, coat: palette.accent },
      { left: 22, top: 8, coat: "#dbeafe" },
      { left: 44, top: 16, coat: "#c4b5fd" },
      { left: 68, top: 4, coat: "#f6c96b" },
      { left: 94, top: 14, coat: "#bae6fd" },
      { left: 120, top: 10, coat: "#f8fafc" },
    ];
    return (
      <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
        <View style={[styles.crowdQueueShadow, { backgroundColor: "rgba(7, 11, 28, 0.42)", height: 8 * scale, left: 0, top: 66 * scale, width: 150 * scale }]} />
        {people.map((person, index) => {
          const heightOffset = index % 2 === 0 ? 0 : -4;
          return (
            <View
              key={`${object.id}-${index}`}
              style={[
                styles.crowdPerson,
                {
                  height: 62 * scale,
                  left: person.left * scale,
                  top: (person.top + heightOffset) * scale,
                  width: 24 * scale,
                },
              ]}
            >
              <View style={[styles.crowdHead, { backgroundColor: "#f2c9a5", height: 11 * scale, left: 6 * scale, width: 11 * scale }]} />
              <View style={[styles.crowdHair, { backgroundColor: index % 3 === 0 ? "#111827" : "#3b2a3d", height: 5 * scale, left: 5 * scale, width: 13 * scale }]} />
              <View style={[styles.crowdBody, { backgroundColor: person.coat, height: 25 * scale, left: 4 * scale, top: 13 * scale, width: 16 * scale }]} />
              <View style={[styles.crowdArm, { backgroundColor: "#101827", height: 18 * scale, left: 1 * scale, top: 17 * scale, width: 4 * scale }]} />
              <View style={[styles.crowdArm, { backgroundColor: "#101827", height: 18 * scale, left: 19 * scale, top: 17 * scale, width: 4 * scale }]} />
              <View style={[styles.crowdLeg, { backgroundColor: "#101827", height: 14 * scale, left: 5 * scale, top: 38 * scale, width: 5 * scale }]} />
              <View style={[styles.crowdLeg, { backgroundColor: "#101827", height: 14 * scale, left: 14 * scale, top: 38 * scale, width: 5 * scale }]} />
            </View>
          );
        })}
      </View>
    );
  }

  if (object.sprite === "road_lines") {
    return (
      <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
        <RoadLines width={object.width} height={object.height} scale={scale} palette={palette} top={8} />
      </View>
    );
  }

  if (object.sprite === "seat") {
    return (
      <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
        <View style={[styles.seatBack, { backgroundColor: palette.tileLight, height: object.height * 0.66 * scale, width: object.width * scale }]} />
        <View style={[styles.seatBase, { backgroundColor: palette.accent, height: object.height * 0.25 * scale, top: object.height * 0.61 * scale, width: object.width * 0.84 * scale }]} />
      </View>
    );
  }

  if (object.sprite === "dust_lamp") {
    return (
      <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
        <View style={[styles.dustLampGlow, { backgroundColor: palette.accent, height: 18 * scale, left: 12 * scale, width: 18 * scale }]} />
        <View style={[styles.dustLampPole, { backgroundColor: palette.glow, height: object.height * 0.78 * scale, left: 19 * scale, top: 12 * scale, width: 6 * scale }]} />
      </View>
    );
  }

  if (object.sprite === "rain_window") {
    return <RainWindowSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "photo_wall" || object.sprite === "photo_wall_awake") {
    return <PhotoWallSprite object={object} scale={scale} palette={palette} awake={object.sprite === "photo_wall_awake"} />;
  }

  if (object.sprite === "studio_counter") {
    return <StudioCounterSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "old_camera") {
    return <OldCameraSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "darkroom_door") {
    return <DarkroomDoorSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "darkroom_backdrop") {
    return <DarkroomBackdropSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "chemical_trays") {
    return <ChemicalTraysSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "hanging_photo_strips") {
    return <HangingPhotoStripsSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "developing_rope") {
    return <DevelopingRopeSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "blank_photo" || object.sprite === "developed_photo") {
    return <DevelopedPhotoSprite object={object} scale={scale} palette={palette} developed={object.sprite === "developed_photo"} />;
  }

  if (object.sprite === "photo_door") {
    const objectCenterX = object.x + object.width / 2;
    const proximity = clamp(1 - Math.abs(playerCenterX - objectCenterX) / 260, 0, 1);
    const opened = activeFlags[object.interaction?.triggerFlag ?? ""] !== undefined;
    return <PhotoDoorSprite object={object} scale={scale} palette={palette} proximity={proximity} opened={opened} />;
  }

  if (object.sprite === "film_edges") {
    return <FilmEdgesSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "rain_bus_shelter") {
    return <RainBusShelterSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "rain_station_sign" || object.sprite === "rain_station_sign_drip") {
    return <RainStationSignSprite object={object} scale={scale} palette={palette} dripping={object.sprite === "rain_station_sign_drip"} />;
  }

  if (object.sprite === "station_bell") {
    return <StationBellSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "fish_bus_reflection") {
    return <FishBusReflectionSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "loop_puddle") {
    const enabled = !object.interaction?.requiresFlag || activeFlags[object.interaction.requiresFlag] !== undefined;
    const looped = activeFlags[object.interaction?.triggerFlag ?? ""] !== undefined;
    return <LoopPuddleSprite object={object} scale={scale} palette={palette} enabled={enabled} looped={looped} />;
  }

  if (object.sprite === "stranger_raincoat") {
    return <StrangerRaincoatSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "rain_curtain") {
    return <RainCurtainSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "classroom_blackboard" || object.sprite === "classroom_blackboard_bloom") {
    return <ClassroomBlackboardSprite object={object} scale={scale} palette={palette} bloomed={object.sprite === "classroom_blackboard_bloom"} />;
  }

  if (object.sprite === "chalk_window_closed" || object.sprite === "chalk_window_open") {
    const opened = object.sprite === "chalk_window_open" || activeFlags[object.interaction?.triggerFlag ?? ""] !== undefined;
    const proximity = object.sprite === "chalk_window_open" ? clamp(1 - Math.abs(playerCenterX - (object.x + object.width / 2)) / 230, 0, 1) : 0;
    return <ChalkWindowSprite object={object} scale={scale} palette={palette} opened={opened} proximity={proximity} />;
  }

  if (object.sprite === "paper_desks_sprout" || object.sprite === "paper_desks_bloom") {
    return <PaperDesksSprite object={object} scale={scale} palette={palette} bloomed={object.sprite === "paper_desks_bloom"} />;
  }

  if (object.sprite === "tree_shadow_floor") {
    return <TreeShadowFloorSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "paper_orchard_canopy") {
    return <PaperOrchardCanopySprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "paper_orchard_floor") {
    return <PaperOrchardFloorSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "paper_strip_foreground" || object.sprite === "paper_strip_bloom") {
    return <PaperStripForegroundSprite object={object} scale={scale} palette={palette} bloomed={object.sprite === "paper_strip_bloom"} />;
  }

  if (object.sprite === "classroom_notice" || object.sprite === "classroom_notice_bloom") {
    return <ClassroomNoticeSprite object={object} scale={scale} palette={palette} bloomed={object.sprite === "classroom_notice_bloom"} />;
  }

  if (object.sprite === "deep_mall_arch" || object.sprite === "deep_mall_arch_awake") {
    return <DeepMallArchSprite object={object} scale={scale} palette={palette} awake={object.sprite === "deep_mall_arch_awake"} />;
  }

  if (object.sprite === "deep_mall_entrance") {
    return <DeepMallEntranceSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "deep_mall_shops" || object.sprite === "deep_mall_shops_awake") {
    return <DeepMallShopsSprite object={object} scale={scale} palette={palette} awake={object.sprite === "deep_mall_shops_awake"} />;
  }

  if (object.sprite === "deep_mall_escalator" || object.sprite === "deep_mall_escalator_awake") {
    return <DeepMallEscalatorSprite object={object} scale={scale} palette={palette} awake={object.sprite === "deep_mall_escalator_awake"} />;
  }

  if (object.sprite === "deep_mall_exit_sign") {
    return <DeepMallExitSignSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "deep_mall_glow_fish") {
    return <DeepMallGlowFishSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "deep_mall_foreground" || object.sprite === "deep_mall_foreground_awake") {
    return <DeepMallForegroundSprite object={object} scale={scale} palette={palette} awake={object.sprite === "deep_mall_foreground_awake"} />;
  }

  if (object.sprite === "lost_found_office" || object.sprite === "lost_found_office_gate") {
    return <LostFoundOfficeSprite object={object} scale={scale} palette={palette} rewritten={object.sprite === "lost_found_office_gate"} />;
  }

  if (object.sprite === "named_umbrella") {
    const opened = activeFlags[object.interaction?.triggerFlag ?? ""] !== undefined;
    return <NamedUmbrellaSprite object={object} scale={scale} palette={palette} opened={opened} />;
  }

  if (object.sprite === "empty_umbrella_spot") {
    return <EmptyUmbrellaSpotSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "ticket_gate_belt") {
    return <TicketGateBeltSprite object={object} scale={scale} palette={palette} />;
  }

  if (object.sprite === "ownerless_umbrella_belt" || object.sprite === "umbrella_path") {
    return <OwnerlessUmbrellaBeltSprite object={object} scale={scale} palette={palette} aligned={object.sprite === "umbrella_path"} />;
  }

  if (object.sprite === "umbrella_forest" || object.sprite === "umbrella_forest_ticket_light") {
    return <UmbrellaForestSprite object={object} scale={scale} palette={palette} lit={object.sprite === "umbrella_forest_ticket_light"} />;
  }

  if (object.sprite === "low_umbrella_rib") {
    return <LowUmbrellaRibSprite object={object} scale={scale} palette={palette} />;
  }

  return null;
}

function RainWindowSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.photoWindowFrame, { borderColor: palette.tileLight, height: object.height * scale, width: object.width * scale }]} />
      <View style={[styles.photoWindowGlass, { backgroundColor: "rgba(137, 215, 255, 0.16)", height: object.height * 0.82 * scale, left: object.width * 0.08 * scale, top: object.height * 0.08 * scale, width: object.width * 0.84 * scale }]} />
      {Array.from({ length: 13 }).map((_, index) => (
        <View
          key={`${object.id}-rain-${index}`}
          style={[
            styles.photoRainLine,
            {
              backgroundColor: index % 3 === 0 ? "#f8fafc" : "#89d7ff",
              height: (34 + (index % 4) * 16) * scale,
              left: (20 + index * 13) * scale,
              opacity: 0.24 + (index % 4) * 0.08,
              top: (18 + (index % 5) * 28) * scale,
              width: 3 * scale,
            },
          ]}
        />
      ))}
      <View style={[styles.photoWindowCross, { backgroundColor: palette.tileLight, height: object.height * 0.82 * scale, left: object.width * 0.49 * scale, top: object.height * 0.08 * scale, width: 5 * scale }]} />
      <View style={[styles.photoWindowCross, { backgroundColor: palette.tileLight, height: 5 * scale, left: object.width * 0.08 * scale, top: object.height * 0.48 * scale, width: object.width * 0.84 * scale }]} />
    </View>
  );
}

function PhotoWallSprite({
  object,
  scale,
  palette,
  awake,
}: {
  object: PixelDreamV2ObjectSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  awake: boolean;
}) {
  const columns = 5;
  const rows = 3;
  const frameWidth = object.width / columns;
  const frameHeight = object.height / rows;
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      {Array.from({ length: columns * rows }).map((_, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const left = column * frameWidth + 8;
        const top = row * frameHeight + 8;
        return (
          <View
            key={`${object.id}-frame-${index}`}
            style={[
              styles.photoFrame,
              {
                backgroundColor: awake ? "rgba(248, 250, 252, 0.88)" : "rgba(226, 232, 240, 0.72)",
                borderColor: awake ? palette.accent : "#5a4b52",
                height: (frameHeight - 14) * scale,
                left: left * scale,
                top: top * scale,
                width: (frameWidth - 16) * scale,
              },
            ]}
          >
            <View style={[styles.photoPortraitBody, { backgroundColor: awake ? "#3b2530" : "#4b5563", height: (frameHeight * 0.32) * scale, left: (frameWidth * 0.25) * scale, top: (frameHeight * 0.42) * scale, width: (frameWidth * 0.38) * scale }]} />
            <View style={[styles.photoPortraitHead, { backgroundColor: awake ? "#f3d2b8" : "#9ca3af", height: 15 * scale, left: (frameWidth * 0.36) * scale, top: (awake ? frameHeight * 0.23 : frameHeight * 0.3) * scale, width: 15 * scale }]} />
            {awake ? (
              <>
                <View style={[styles.photoPortraitEye, { backgroundColor: palette.shadow, height: 3 * scale, left: (frameWidth * 0.4) * scale, top: (frameHeight * 0.29) * scale, width: 3 * scale }]} />
                <View style={[styles.photoPortraitEye, { backgroundColor: palette.shadow, height: 3 * scale, left: (frameWidth * 0.49) * scale, top: (frameHeight * 0.29) * scale, width: 3 * scale }]} />
              </>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function StudioCounterSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.counterTop, { backgroundColor: palette.tileLight, height: 14 * scale, width: object.width * scale }]} />
      <View style={[styles.counterBody, { backgroundColor: palette.tileMid, height: object.height * 0.82 * scale, top: 12 * scale, width: object.width * scale }]} />
      {[0.14, 0.4, 0.66].map((left, index) => (
        <View
          key={`${object.id}-drawer-${index}`}
          style={[
            styles.counterDrawer,
            {
              borderColor: palette.shadow,
              height: 42 * scale,
              left: object.width * left * scale,
              top: 32 * scale,
              width: object.width * 0.19 * scale,
            },
          ]}
        />
      ))}
    </View>
  );
}

function OldCameraSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.cameraTripod, { backgroundColor: palette.shadow, height: 32 * scale, left: 48 * scale, top: 52 * scale, width: 8 * scale }]} />
      <View style={[styles.cameraBody, { backgroundColor: "#1d1519", borderColor: palette.accent, height: 46 * scale, left: 8 * scale, top: 16 * scale, width: 82 * scale }]} />
      <View style={[styles.cameraBellows, { backgroundColor: palette.tileMid, height: 28 * scale, left: 48 * scale, top: 24 * scale, width: 34 * scale }]} />
      <View style={[styles.cameraLens, { backgroundColor: "#111827", borderColor: palette.glow, height: 38 * scale, left: 62 * scale, top: 19 * scale, width: 38 * scale }]} />
      <View style={[styles.cameraLensCore, { backgroundColor: palette.glow, height: 14 * scale, left: 74 * scale, top: 31 * scale, width: 14 * scale }]} />
      <View style={[styles.cameraFlashBulb, { backgroundColor: palette.accent, height: 12 * scale, left: 18 * scale, top: 4 * scale, width: 22 * scale }]} />
    </View>
  );
}

function DarkroomDoorSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.darkroomDoorFrame, { borderColor: palette.tileLight, height: object.height * scale, width: object.width * scale }]} />
      <View style={[styles.darkroomDoorPanel, { backgroundColor: "#130a10", height: object.height * 0.88 * scale, left: object.width * 0.12 * scale, top: object.height * 0.08 * scale, width: object.width * 0.76 * scale }]} />
      <View style={[styles.darkroomDoorCrack, { backgroundColor: palette.glow, height: object.height * 0.8 * scale, left: object.width * 0.72 * scale, top: object.height * 0.12 * scale, width: 7 * scale }]} />
      <View style={[styles.darkroomDoorHandle, { backgroundColor: palette.accent, height: 9 * scale, left: object.width * 0.22 * scale, top: object.height * 0.52 * scale, width: 9 * scale }]} />
    </View>
  );
}

function DarkroomBackdropSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.darkroomBack, { backgroundColor: "rgba(22, 4, 10, 0.72)", height: object.height * scale, width: object.width * scale }]} />
      {[0.16, 0.32, 0.48, 0.64, 0.8].map((left, index) => (
        <View
          key={`${object.id}-beam-${index}`}
          style={[
            styles.darkroomBeam,
            {
              backgroundColor: index % 2 === 0 ? "rgba(255, 64, 90, 0.18)" : "rgba(255, 241, 242, 0.08)",
              height: object.height * 0.94 * scale,
              left: object.width * left * scale,
              top: 0,
              width: (4 + index) * scale,
            },
          ]}
        />
      ))}
      <View style={[styles.darkroomRedLamp, { backgroundColor: palette.glow, height: 28 * scale, left: object.width * 0.12 * scale, top: 20 * scale, width: 68 * scale }]} />
    </View>
  );
}

function ChemicalTraysSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      {[0.04, 0.36, 0.68].map((left, index) => (
        <View
          key={`${object.id}-tray-${index}`}
          style={[
            styles.chemicalTray,
            {
              backgroundColor: index === 1 ? "rgba(255, 64, 90, 0.42)" : "rgba(137, 215, 255, 0.22)",
              borderColor: palette.tileLight,
              height: object.height * 0.52 * scale,
              left: object.width * left * scale,
              top: object.height * 0.18 * scale,
              width: object.width * 0.24 * scale,
            },
          ]}
        />
      ))}
      <View style={[styles.chemicalTable, { backgroundColor: palette.shadow, height: 10 * scale, top: object.height * 0.72 * scale, width: object.width * scale }]} />
    </View>
  );
}

function HangingPhotoStripsSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]} pointerEvents="none">
      <View style={[styles.photoLineCord, { backgroundColor: palette.tileLight, height: 4 * scale, top: 0, width: object.width * scale }]} />
      {Array.from({ length: 9 }).map((_, index) => (
        <View
          key={`${object.id}-strip-${index}`}
          style={[
            styles.photoStrip,
            {
              backgroundColor: index % 2 === 0 ? "rgba(255, 241, 242, 0.72)" : "rgba(255, 220, 224, 0.58)",
              height: (150 + (index % 3) * 44) * scale,
              left: (18 + index * 46) * scale,
              opacity: 0.54,
              top: (12 + (index % 2) * 20) * scale,
              width: 28 * scale,
            },
          ]}
        >
          <View style={[styles.photoStripMark, { backgroundColor: palette.glow, height: 18 * scale, left: 5 * scale, top: 22 * scale, width: 18 * scale }]} />
          <View style={[styles.photoStripMark, { backgroundColor: palette.shadow, height: 18 * scale, left: 5 * scale, top: 60 * scale, width: 18 * scale }]} />
        </View>
      ))}
    </View>
  );
}

function DevelopingRopeSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.developingRopeLine, { backgroundColor: palette.tileLight, height: object.height * 0.74 * scale, left: object.width * 0.5 * scale, width: 5 * scale }]} />
      <View style={[styles.developingRopeHandle, { backgroundColor: palette.accent, height: 28 * scale, left: object.width * 0.22 * scale, top: object.height * 0.68 * scale, width: 34 * scale }]} />
    </View>
  );
}

function DevelopedPhotoSprite({
  object,
  scale,
  palette,
  developed,
}: {
  object: PixelDreamV2ObjectSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  developed: boolean;
}) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.developedPhotoPaper, { backgroundColor: developed ? "#fff7ed" : "rgba(248, 250, 252, 0.68)", borderColor: palette.tileLight, height: object.height * scale, width: object.width * scale }]} />
      <View style={[styles.developedPhotoImage, { backgroundColor: developed ? "rgba(23, 16, 26, 0.88)" : "rgba(255, 255, 255, 0.42)", height: object.height * 0.72 * scale, left: object.width * 0.14 * scale, top: object.height * 0.12 * scale, width: object.width * 0.72 * scale }]} />
      {developed ? (
        <>
          <View style={[styles.developedPhotoDoor, { borderColor: palette.glow, height: object.height * 0.5 * scale, left: object.width * 0.32 * scale, top: object.height * 0.23 * scale, width: object.width * 0.36 * scale }]} />
          <View style={[styles.developedPhotoDoorCrack, { backgroundColor: "#fff7d6", height: object.height * 0.45 * scale, left: object.width * 0.5 * scale, top: object.height * 0.26 * scale, width: 4 * scale }]} />
        </>
      ) : null}
    </View>
  );
}

function PhotoDoorSprite({
  object,
  scale,
  palette,
  proximity,
  opened,
}: {
  object: PixelDreamV2ObjectSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  proximity: number;
  opened: boolean;
}) {
  const silhouetteOpacity = opened ? 0.94 : 0.16 + proximity * 0.64;
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.photoDoorPaper, { backgroundColor: "#fbf0dc", borderColor: palette.accent, height: object.height * scale, width: object.width * scale }]} />
      <View style={[styles.photoDoorImage, { backgroundColor: "#150f17", height: object.height * 0.78 * scale, left: object.width * 0.1 * scale, top: object.height * 0.1 * scale, width: object.width * 0.8 * scale }]} />
      <View style={[styles.photoDoorSilhouetteBody, { backgroundColor: "#f8fafc", height: object.height * 0.38 * scale, left: object.width * 0.39 * scale, opacity: silhouetteOpacity, top: object.height * 0.42 * scale, width: object.width * 0.22 * scale }]} />
      <View style={[styles.photoDoorSilhouetteHead, { backgroundColor: "#f8fafc", height: object.width * 0.13 * scale, left: object.width * 0.435 * scale, opacity: silhouetteOpacity, top: object.height * 0.3 * scale, width: object.width * 0.13 * scale }]} />
      <View style={[styles.photoDoorCrack, { backgroundColor: opened ? "#fff7d6" : "rgba(255, 247, 214, 0.38)", height: object.height * 0.78 * scale, left: object.width * 0.5 * scale, top: object.height * 0.1 * scale, width: (opened ? 10 : 4) * scale }]} />
      {opened ? <View style={[styles.photoDoorOpenGlow, { backgroundColor: "#fff7d6", height: object.height * 0.74 * scale, left: object.width * 0.5 * scale, opacity: 0.36, top: object.height * 0.12 * scale, width: object.width * 0.26 * scale }]} /> : null}
    </View>
  );
}

function FilmEdgesSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]} pointerEvents="none">
      {["left", "right"].map((side) => (
        <View
          key={`${object.id}-${side}`}
          style={[
            styles.filmEdge,
            {
              backgroundColor: "rgba(9, 7, 13, 0.72)",
              height: object.height * scale,
              left: side === "left" ? 0 : (object.width - 42) * scale,
              width: 42 * scale,
            },
          ]}
        >
          {Array.from({ length: 10 }).map((_, index) => (
            <View
              key={`${object.id}-${side}-hole-${index}`}
              style={[
                styles.filmHole,
                {
                  backgroundColor: palette.glow,
                  height: 16 * scale,
                  left: 12 * scale,
                  opacity: 0.26,
                  top: (20 + index * 50) * scale,
                  width: 18 * scale,
                },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

function RainBusShelterSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.rainShelterRoof, { backgroundColor: palette.shadow, height: 18 * scale, width: object.width * scale }]} />
      <View style={[styles.rainShelterBackGlass, { backgroundColor: "rgba(128, 231, 255, 0.12)", height: object.height * 0.72 * scale, left: object.width * 0.08 * scale, top: 28 * scale, width: object.width * 0.84 * scale }]} />
      {[0.12, 0.44, 0.76].map((left, index) => (
        <View
          key={`${object.id}-post-${index}`}
          style={[
            styles.rainShelterPost,
            {
              backgroundColor: index === 1 ? palette.tileLight : palette.tileMid,
              height: object.height * 0.86 * scale,
              left: object.width * left * scale,
              top: 16 * scale,
              width: 8 * scale,
            },
          ]}
        />
      ))}
      <View style={[styles.rainShelterBench, { backgroundColor: palette.tileMid, height: 16 * scale, left: object.width * 0.2 * scale, top: object.height * 0.64 * scale, width: object.width * 0.48 * scale }]} />
    </View>
  );
}

function RainStationSignSprite({
  object,
  scale,
  palette,
  dripping,
}: {
  object: PixelDreamV2ObjectSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  dripping: boolean;
}) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.rainSignPole, { backgroundColor: palette.tileLight, height: object.height * 0.86 * scale, left: object.width * 0.48 * scale, top: object.height * 0.12 * scale, width: 8 * scale }]} />
      <View style={[styles.rainSignBoard, { backgroundColor: dripping ? "#0f1d2d" : "#172536", borderColor: dripping ? palette.glow : palette.accent, height: object.height * 0.38 * scale, width: object.width * scale }]} />
      <View style={[styles.rainSignRoute, { backgroundColor: dripping ? palette.glow : "rgba(248, 250, 252, 0.54)", height: 7 * scale, left: object.width * 0.18 * scale, top: object.height * 0.12 * scale, width: object.width * 0.64 * scale }]} />
      <View style={[styles.rainSignRoute, { backgroundColor: dripping ? palette.accent : "rgba(248, 250, 252, 0.32)", height: 6 * scale, left: object.width * 0.24 * scale, top: object.height * 0.23 * scale, width: object.width * 0.46 * scale }]} />
      {dripping
        ? [0.22, 0.42, 0.64].map((left, index) => (
            <View
              key={`${object.id}-drip-${index}`}
              style={[
                styles.rainSignDrip,
                {
                  backgroundColor: index % 2 === 0 ? palette.glow : palette.accent,
                  height: (28 + index * 8) * scale,
                  left: object.width * left * scale,
                  top: object.height * 0.36 * scale,
                  width: 4 * scale,
                },
              ]}
            />
          ))
        : null}
    </View>
  );
}

function StationBellSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.stationBellCord, { backgroundColor: palette.tileLight, height: object.height * 0.6 * scale, left: object.width * 0.5 * scale, width: 4 * scale }]} />
      <View style={[styles.stationBellBody, { backgroundColor: palette.accent, borderColor: palette.shadow, height: 24 * scale, left: 10 * scale, top: object.height * 0.52 * scale, width: 32 * scale }]} />
      <View style={[styles.stationBellClapper, { backgroundColor: palette.glow, height: 6 * scale, left: 23 * scale, top: object.height * 0.82 * scale, width: 8 * scale }]} />
    </View>
  );
}

function FishBusReflectionSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.fishBusBody, { backgroundColor: "rgba(128, 231, 255, 0.22)", borderColor: palette.glow, height: object.height * 0.56 * scale, left: object.width * 0.08 * scale, top: object.height * 0.22 * scale, width: object.width * 0.68 * scale }]} />
      <View style={[styles.fishBusTail, { borderLeftColor: palette.glow, borderLeftWidth: 34 * scale, borderTopWidth: 22 * scale, borderBottomWidth: 22 * scale, left: object.width * 0.72 * scale, top: object.height * 0.28 * scale }]} />
      {[0.18, 0.3, 0.42, 0.54].map((left, index) => (
        <View
          key={`${object.id}-window-${index}`}
          style={[
            styles.fishBusWindow,
            {
              backgroundColor: index % 2 === 0 ? palette.accent : "#f8fafc",
              height: 14 * scale,
              left: object.width * left * scale,
              top: object.height * 0.4 * scale,
              width: 20 * scale,
            },
          ]}
        />
      ))}
      <View style={[styles.fishBusRipple, { borderColor: "rgba(128, 231, 255, 0.34)", height: object.height * 0.42 * scale, left: 0, top: object.height * 0.46 * scale, width: object.width * 0.9 * scale }]} />
    </View>
  );
}

function LoopPuddleSprite({
  object,
  scale,
  palette,
  enabled,
  looped,
}: {
  object: PixelDreamV2ObjectSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  enabled: boolean;
  looped: boolean;
}) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.loopPuddleBase, { backgroundColor: enabled ? "rgba(128, 231, 255, 0.28)" : "rgba(95, 127, 150, 0.22)", borderColor: enabled ? palette.glow : palette.tileLight, height: object.height * scale, width: object.width * scale }]} />
      {enabled
        ? [0.18, 0.36, 0.54, 0.72].map((left, index) => (
            <View
              key={`${object.id}-glow-${index}`}
              style={[
                styles.loopPuddleWindow,
                {
                  backgroundColor: index % 2 === 0 ? palette.accent : "#f8fafc",
                  height: 8 * scale,
                  left: object.width * left * scale,
                  opacity: looped ? 0.34 : 0.72,
                  top: object.height * 0.38 * scale,
                  width: 22 * scale,
                },
              ]}
            />
          ))
        : null}
    </View>
  );
}

function StrangerRaincoatSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.raincoatHook, { backgroundColor: palette.tileLight, height: 16 * scale, left: object.width * 0.45 * scale, width: 16 * scale }]} />
      <View style={[styles.raincoatHood, { backgroundColor: palette.accent, height: 32 * scale, left: object.width * 0.25 * scale, top: 10 * scale, width: object.width * 0.5 * scale }]} />
      <View style={[styles.raincoatBody, { backgroundColor: palette.accent, borderColor: palette.shadow, height: object.height * 0.62 * scale, left: object.width * 0.14 * scale, top: 38 * scale, width: object.width * 0.72 * scale }]} />
      <View style={[styles.raincoatSplit, { backgroundColor: palette.shadow, height: object.height * 0.46 * scale, left: object.width * 0.49 * scale, top: 48 * scale, width: 4 * scale }]} />
      <View style={[styles.raincoatDrop, { backgroundColor: palette.glow, height: 18 * scale, left: object.width * 0.18 * scale, top: object.height * 0.82 * scale, width: 4 * scale }]} />
    </View>
  );
}

function RainCurtainSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]} pointerEvents="none">
      {Array.from({ length: 18 }).map((_, index) => (
        <View
          key={`${object.id}-line-${index}`}
          style={[
            styles.rainCurtainLine,
            {
              backgroundColor: index % 4 === 0 ? "#f8fafc" : palette.glow,
              height: (120 + (index % 5) * 36) * scale,
              left: (index * 16 + 8) * scale,
              opacity: 0.16 + (index % 4) * 0.05,
              top: ((index % 4) * 22) * scale,
              width: (2 + (index % 2)) * scale,
            },
          ]}
        />
      ))}
    </View>
  );
}

function ClassroomBlackboardSprite({
  object,
  scale,
  palette,
  bloomed,
}: {
  object: PixelDreamV2ObjectSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  bloomed: boolean;
}) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.classroomBlackboard, { backgroundColor: bloomed ? "#244a35" : "#17372f", borderColor: bloomed ? palette.glow : palette.tileLight, height: object.height * scale, width: object.width * scale }]} />
      <View style={[styles.blackboardTray, { backgroundColor: bloomed ? palette.glow : palette.tileLight, height: 9 * scale, left: object.width * 0.04 * scale, top: object.height * 0.88 * scale, width: object.width * 0.92 * scale }]} />
      {bloomed
        ? [0.08, 0.2, 0.34, 0.52, 0.7].map((left, index) => (
            <View
              key={`${object.id}-board-branch-${index}`}
              style={[
                styles.blackboardBranch,
                {
                  backgroundColor: index % 2 === 0 ? "rgba(183, 240, 177, 0.36)" : "rgba(245, 241, 216, 0.2)",
                  height: (7 + (index % 3) * 2) * scale,
                  left: object.width * left * scale,
                  top: object.height * (0.22 + (index % 3) * 0.18) * scale,
                  width: object.width * (0.22 - index * 0.015) * scale,
                },
              ]}
            />
          ))
        : [0.15, 0.36, 0.58].map((left, index) => (
        <View
          key={`${object.id}-chalk-smudge-${index}`}
          style={[
            styles.chalkSmudge,
            {
              backgroundColor: index === 1 ? "rgba(245, 241, 216, 0.16)" : "rgba(245, 241, 216, 0.08)",
              height: (12 + index * 3) * scale,
              left: object.width * left * scale,
              top: object.height * (0.18 + index * 0.14) * scale,
              width: object.width * 0.18 * scale,
            },
          ]}
        />
      ))}
      {bloomed
        ? [0.2, 0.42, 0.62, 0.78].map((left, index) => (
            <View
              key={`${object.id}-board-flower-${index}`}
              style={[
                styles.blackboardPaperFlower,
                {
                  backgroundColor: index % 2 === 0 ? "#f8fafc" : palette.accent,
                  height: 16 * scale,
                  left: object.width * left * scale,
                  top: object.height * (0.28 + (index % 2) * 0.24) * scale,
                  width: 22 * scale,
                },
              ]}
            />
          ))
        : null}
    </View>
  );
}

function ChalkWindowSprite({
  object,
  scale,
  palette,
  opened,
  proximity,
}: {
  object: PixelDreamV2ObjectSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  opened: boolean;
  proximity: number;
}) {
  const glowOpacity = opened ? 0.18 + proximity * 0.32 : 0;
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      {opened ? <View style={[styles.chalkWindowGlow, { backgroundColor: palette.glow, height: object.height * 0.84 * scale, left: object.width * 0.08 * scale, opacity: glowOpacity, top: object.height * 0.06 * scale, width: object.width * 0.84 * scale }]} /> : null}
      <View style={[styles.chalkWindowFrame, { borderColor: palette.accent, height: object.height * 0.74 * scale, left: object.width * 0.12 * scale, top: object.height * 0.08 * scale, width: object.width * 0.76 * scale }]} />
      <View style={[styles.chalkWindowSill, { backgroundColor: palette.accent, height: 8 * scale, left: object.width * 0.04 * scale, top: object.height * 0.78 * scale, width: object.width * 0.92 * scale }]} />
      <View style={[styles.chalkWindowCross, { backgroundColor: palette.accent, height: object.height * 0.68 * scale, left: object.width * 0.49 * scale, top: object.height * 0.1 * scale, width: 4 * scale }]} />
      <View style={[styles.chalkWindowCross, { backgroundColor: palette.accent, height: 4 * scale, left: object.width * 0.13 * scale, top: object.height * 0.43 * scale, width: object.width * 0.74 * scale }]} />
      {opened ? (
        <>
          <View style={[styles.chalkWindowOpenPanel, { backgroundColor: "rgba(245, 241, 216, 0.28)", height: object.height * 0.68 * scale, left: object.width * 0.57 * scale, top: object.height * 0.1 * scale, width: object.width * 0.25 * scale }]} />
          <View style={[styles.chalkWindowSilhouetteBody, { backgroundColor: "#f8fafc", height: object.height * 0.22 * scale, left: object.width * 0.43 * scale, opacity: proximity * 0.72, top: object.height * 0.45 * scale, width: object.width * 0.14 * scale }]} />
          <View style={[styles.chalkWindowSilhouetteHead, { backgroundColor: "#f8fafc", height: object.width * 0.08 * scale, left: object.width * 0.46 * scale, opacity: proximity * 0.74, top: object.height * 0.34 * scale, width: object.width * 0.08 * scale }]} />
        </>
      ) : null}
    </View>
  );
}

function PaperDesksSprite({
  object,
  scale,
  palette,
  bloomed,
}: {
  object: PixelDreamV2ObjectSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  bloomed: boolean;
}) {
  const desks = [0, 1, 2, 3];
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      {desks.map((index) => {
        const left = 18 + index * 96;
        const top = index % 2 === 0 ? 30 : 8;
        return (
          <View key={`${object.id}-desk-${index}`} style={[styles.paperDesk, { backgroundColor: palette.tileMid, borderColor: palette.shadow, height: 42 * scale, left: left * scale, top: (top + 44) * scale, width: 78 * scale }]}>
            <View style={[styles.paperDeskLeg, { backgroundColor: palette.shadow, height: 26 * scale, left: 10 * scale, top: 38 * scale, width: 6 * scale }]} />
            <View style={[styles.paperDeskLeg, { backgroundColor: palette.shadow, height: 26 * scale, left: 60 * scale, top: 38 * scale, width: 6 * scale }]} />
            {bloomed ? (
              <>
                <View style={[styles.paperFlowerStem, { backgroundColor: palette.glow, height: 42 * scale, left: 36 * scale, top: -36 * scale, width: 5 * scale }]} />
                {[0, 1, 2, 3].map((petal) => (
                  <View
                    key={`${object.id}-flower-${index}-${petal}`}
                    style={[
                      styles.paperFlowerPetal,
                      {
                        backgroundColor: "#f8fafc",
                        height: 18 * scale,
                        left: (24 + (petal % 2) * 18) * scale,
                        top: (-48 + Math.floor(petal / 2) * 16) * scale,
                        width: 24 * scale,
                      },
                    ]}
                  />
                ))}
              </>
            ) : (
              <>
                <View style={[styles.paperSproutCurl, { borderColor: palette.accent, height: 28 * scale, left: 28 * scale, top: -22 * scale, width: 22 * scale }]} />
                <View style={[styles.paperSproutLeaf, { backgroundColor: "#f8fafc", height: 12 * scale, left: 48 * scale, top: -12 * scale, width: 18 * scale }]} />
              </>
            )}
          </View>
        );
      })}
    </View>
  );
}

function TreeShadowFloorSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]} pointerEvents="none">
      {[0.08, 0.22, 0.38, 0.54, 0.7].map((left, index) => (
        <View
          key={`${object.id}-shadow-${index}`}
          style={[
            styles.treeShadowBranch,
            {
              backgroundColor: index % 2 === 0 ? "rgba(183, 240, 177, 0.28)" : "rgba(245, 241, 216, 0.14)",
              height: (7 + index) * scale,
              left: object.width * left * scale,
              top: (20 + index * 14) * scale,
              width: object.width * (0.22 - index * 0.015) * scale,
            },
          ]}
        />
      ))}
      <View style={[styles.treeShadowWash, { backgroundColor: palette.glow, height: object.height * 0.34 * scale, opacity: 0.12, top: object.height * 0.58 * scale, width: object.width * scale }]} />
    </View>
  );
}

function PaperOrchardCanopySprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]} pointerEvents="none">
      {[0.02, 0.16, 0.3, 0.46, 0.62, 0.78].map((left, index) => (
        <View
          key={`${object.id}-crown-${index}`}
          style={[
            styles.paperCanopyMass,
            {
              backgroundColor: index % 2 === 0 ? "rgba(183, 240, 177, 0.2)" : "rgba(245, 241, 216, 0.14)",
              height: (70 + (index % 3) * 28) * scale,
              left: object.width * left * scale,
              top: (18 + (index % 2) * 30) * scale,
              width: object.width * 0.22 * scale,
            },
          ]}
        />
      ))}
      {[0.14, 0.34, 0.54, 0.72].map((left, index) => (
        <View
          key={`${object.id}-branch-${index}`}
          style={[
            styles.paperCanopyBranch,
            {
              backgroundColor: "rgba(245, 241, 216, 0.32)",
              height: 7 * scale,
              left: object.width * left * scale,
              top: (110 + (index % 2) * 42) * scale,
              width: object.width * 0.18 * scale,
            },
          ]}
        />
      ))}
    </View>
  );
}

function PaperOrchardFloorSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]} pointerEvents="none">
      <View style={[styles.paperOrchardFloorWash, { backgroundColor: palette.glow, height: object.height * scale, opacity: 0.14, width: object.width * scale }]} />
      {Array.from({ length: 34 }).map((_, index) => (
        <View
          key={`${object.id}-grass-${index}`}
          style={[
            styles.paperGrassBlade,
            {
              backgroundColor: index % 3 === 0 ? "#f8fafc" : palette.glow,
              height: (10 + (index % 5) * 5) * scale,
              left: (index * 35 + (index % 2) * 12) * scale,
              opacity: 0.46,
              top: (object.height - 16 - (index % 4) * 4) * scale,
              width: (5 + (index % 2) * 3) * scale,
            },
          ]}
        />
      ))}
    </View>
  );
}

function PaperStripForegroundSprite({
  object,
  scale,
  palette,
  bloomed,
}: {
  object: PixelDreamV2ObjectSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  bloomed: boolean;
}) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]} pointerEvents="none">
      {Array.from({ length: 12 }).map((_, index) => (
        <View
          key={`${object.id}-strip-${index}`}
          style={[
            styles.paperForegroundStrip,
            {
              backgroundColor: bloomed ? (index % 3 === 0 ? "rgba(183, 240, 177, 0.36)" : "rgba(248, 250, 252, 0.3)") : index % 3 === 0 ? "rgba(248, 250, 252, 0.34)" : "rgba(245, 241, 216, 0.22)",
              height: (bloomed ? 118 : 80 + (index % 5) * 22) * scale,
              left: (index * 96 + 18) * scale,
              opacity: bloomed ? 0.56 : 0.46,
              top: ((index % 3) * 18) * scale,
              width: (bloomed ? 26 : 18 + (index % 2) * 8) * scale,
            },
          ]}
        >
          {bloomed ? <View style={[styles.paperStripFlower, { backgroundColor: index % 2 === 0 ? "#f8fafc" : palette.accent, height: 18 * scale, left: 3 * scale, top: (22 + (index % 4) * 16) * scale, width: 22 * scale }]} /> : null}
        </View>
      ))}
    </View>
  );
}

function ClassroomNoticeSprite({
  object,
  scale,
  palette,
  bloomed,
}: {
  object: PixelDreamV2ObjectSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  bloomed: boolean;
}) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.classroomNoticeBoard, { backgroundColor: bloomed ? "rgba(183, 240, 177, 0.16)" : "rgba(245, 241, 216, 0.18)", borderColor: bloomed ? palette.glow : palette.tileLight, height: object.height * scale, width: object.width * scale }]} />
      {[0.14, 0.42, 0.68].map((left, index) => (
        <View key={`${object.id}-paper-${index}`} style={[styles.classroomNoticePaper, { backgroundColor: bloomed ? "rgba(183, 240, 177, 0.32)" : index === 1 ? "rgba(248, 250, 252, 0.38)" : "rgba(248, 250, 252, 0.24)", height: 34 * scale, left: object.width * left * scale, top: (20 + index * 18) * scale, width: 38 * scale }]} />
      ))}
      {bloomed
        ? [0.2, 0.36, 0.58, 0.74].map((left, index) => (
            <View
              key={`${object.id}-leaf-${index}`}
              style={[
                styles.classroomNoticeLeaf,
                {
                  backgroundColor: index % 2 === 0 ? palette.glow : palette.accent,
                  height: 10 * scale,
                  left: object.width * left * scale,
                  opacity: 0.72,
                  top: (26 + (index % 2) * 36) * scale,
                  width: 22 * scale,
                },
              ]}
            />
          ))
        : null}
    </View>
  );
}

function DeepMallArchSprite({ object, scale, palette, awake }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette; awake: boolean }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.deepMallCeiling, { backgroundColor: awake ? "#050b13" : "#0f121b", height: 66 * scale, width: object.width * scale }]} />
      <View style={[styles.deepMallBackWall, { backgroundColor: awake ? "#082f3d" : "#282934", height: 272 * scale, top: 102 * scale, width: object.width * scale }]} />
      {Array.from({ length: 8 }).map((_, index) => (
        <View
          key={`${object.id}-light-${index}`}
          style={[
            styles.deepMallLight,
            {
              backgroundColor: awake ? "#2c9eb2" : "#cfd7d8",
              height: 8 * scale,
              left: (42 + index * 132) * scale,
              opacity: awake ? 0.36 : 0.48,
              top: 34 * scale,
              width: 78 * scale,
            },
          ]}
        />
      ))}
      {Array.from({ length: 10 }).map((_, index) => (
        <View
          key={`${object.id}-pillar-${index}`}
          style={[
            styles.deepMallPillar,
            {
              backgroundColor: awake ? "#05232d" : "#181923",
              height: 322 * scale,
              left: (-20 + index * 126) * scale,
              opacity: 0.82,
              top: 92 * scale,
              width: 7 * scale,
            },
          ]}
        />
      ))}
      {Array.from({ length: 9 }).map((_, index) => (
        <View
          key={`${object.id}-wall-line-${index}`}
          style={[
            styles.deepMallWallLine,
            {
              backgroundColor: awake ? "#135269" : "#383944",
              height: 1 * scale,
              opacity: 0.76,
              top: (118 + index * 32) * scale,
              width: object.width * scale,
            },
          ]}
        />
      ))}
      {awake
        ? Array.from({ length: 18 }).map((_, index) => (
            <View
              key={`${object.id}-bubble-${index}`}
              style={[
                styles.deepMallBubble,
                {
                  backgroundColor: palette.glow,
                  height: (4 + (index % 4) * 4) * scale,
                  left: ((index * 71) % object.width) * scale,
                  opacity: 0.12 + (index % 3) * 0.04,
                  top: (78 + ((index * 29) % 270)) * scale,
                  width: (2 + (index % 3)) * scale,
                },
              ]}
            />
          ))
        : null}
    </View>
  );
}

function DeepMallEntranceSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.deepMallShopSign, { backgroundColor: "#10485a", height: 22 * scale, left: 0, top: 0, width: object.width * scale }]} />
      <View style={[styles.deepMallEntranceGlow, { backgroundColor: palette.glow, height: 10 * scale, left: 8 * scale, opacity: 0.44, top: 6 * scale, width: 42 * scale }]} />
      <Text style={[styles.deepMallEntranceText, { color: "#d9ffff", fontSize: 12 * scale, left: 68 * scale, top: 5 * scale }]}>B1</Text>
      <Text style={[styles.deepMallEntranceText, { color: "#9ffaff", fontSize: 10 * scale, left: 96 * scale, top: 6 * scale }]}>ENTRANCE</Text>
      <View style={[styles.deepMallEntranceDoor, { backgroundColor: "#061f2a", height: 214 * scale, left: 16 * scale, top: 36 * scale, width: 66 * scale }]} />
      <View style={[styles.deepMallEntranceBeam, { backgroundColor: palette.glow, height: 220 * scale, left: 56 * scale, opacity: 0.15, top: 26 * scale, width: 3 * scale }]} />
    </View>
  );
}

function DeepMallShopsSprite({ object, scale, palette, awake }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette; awake: boolean }) {
  const shopXs = [0, 206, 412, 618, 824];
  const shopWidths = [156, 152, 150, 152, 142];
  const labels = ["B12", "A07", "C19", "D04", "E22"];
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      {shopXs.map((shopX, index) => {
        const shopWidth = shopWidths[index] ?? 150;
        const aquariumY = awake ? (index % 3) * 14 : 118;
        return (
          <View key={`${object.id}-shop-${index}`} style={[styles.deepMallShop, { height: 228 * scale, left: shopX * scale, top: (awake ? 64 : 20) * scale, width: shopWidth * scale }]}>
            <View style={[styles.deepMallShopSign, { backgroundColor: awake ? "#0d4556" : "#2b2d38", height: 22 * scale, left: -6 * scale, top: 0, width: (shopWidth + 12) * scale }]} />
            <Text style={[styles.deepMallShopLabel, { color: awake ? "#d3ffff" : "#eef1f1", fontSize: 11 * scale, left: 20 * scale, top: 5 * scale }]}>{labels[index]}</Text>
            <View style={[styles.deepMallShutter, { backgroundColor: awake ? "#0c3544" : "#353743", height: 110 * scale, left: 8 * scale, top: 38 * scale, width: (shopWidth - 16) * scale }]}>
              {Array.from({ length: 14 }).map((_, lineIndex) => (
                <View
                  key={`${object.id}-shutter-${index}-${lineIndex}`}
                  style={[
                    styles.deepMallShutterLine,
                    {
                      backgroundColor: awake ? "#2b8aa0" : "#595b66",
                      height: 3 * scale,
                      left: 2 * scale,
                      opacity: 0.75,
                      top: (4 + lineIndex * 8) * scale,
                      width: (shopWidth - 20) * scale,
                    },
                  ]}
                />
              ))}
            </View>
            <DeepMallAquarium x={22} y={aquariumY + 64} width={shopWidth - 44} height={52} scale={scale} awake={awake} index={index} />
          </View>
        );
      })}
    </View>
  );
}

function DeepMallAquarium({ x, y, width, height, scale, awake, index }: { x: number; y: number; width: number; height: number; scale: number; awake: boolean; index: number }) {
  return (
    <View style={[styles.deepMallAquarium, { backgroundColor: awake ? "#1f7787" : "#52616b", height: (height + 10) * scale, left: (x - 5) * scale, top: (y - 5) * scale, width: (width + 10) * scale }]}>
      <View style={[styles.deepMallAquariumWater, { backgroundColor: awake ? "#0c6f81" : "#173640", height: height * scale, left: 5 * scale, opacity: awake ? 0.9 : 0.64, top: 5 * scale, width: width * scale }]} />
      <View style={[styles.deepMallAquariumShine, { backgroundColor: "#aaffff", height: 8 * scale, left: 9 * scale, opacity: awake ? 0.38 : 0.18, top: 9 * scale, width: (width - 8) * scale }]} />
      {Array.from({ length: 7 }).map((_, fishIndex) => (
        <View
          key={`deep-fish-${index}-${fishIndex}`}
          style={[
            styles.deepMallTinyFish,
            {
              backgroundColor: awake ? "#dcffff" : "#7d98a3",
              height: 4 * scale,
              left: (16 + ((fishIndex * 19 + index * 13) % Math.max(20, width - 30))) * scale,
              opacity: awake ? 0.86 : 0.36,
              top: (20 + ((fishIndex * 11 + index * 7) % Math.max(18, height - 24))) * scale,
              width: (10 + (fishIndex % 2) * 2) * scale,
            },
          ]}
        />
      ))}
    </View>
  );
}

function DeepMallEscalatorSprite({ object, scale, palette, awake }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette; awake: boolean }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.deepMallEscalatorShadow, { backgroundColor: awake ? "#04131b" : "#101119", height: object.height * scale, opacity: 0.78, width: object.width * scale }]} />
      <View style={[styles.deepMallEscalatorBody, { backgroundColor: awake ? "#052b39" : "#20212b", height: (object.height - 20) * scale, left: 40 * scale, top: 0, width: (object.width - 80) * scale }]} />
      {Array.from({ length: 24 }).map((_, index) => (
        <View
          key={`${object.id}-step-${index}`}
          style={[
            styles.deepMallEscalatorStep,
            {
              backgroundColor: awake ? "#0a4454" : "#343641",
              height: 7 * scale,
              left: (52 - index * 2) * scale,
              top: (12 + index * 13) * scale,
              width: (object.width - 104 + index * 4) * scale,
            },
          ]}
        >
          {awake
            ? Array.from({ length: 8 }).map((__, scaleIndex) => (
                <View
                  key={`${object.id}-scale-${index}-${scaleIndex}`}
                  style={[
                    styles.deepMallScale,
                    {
                      backgroundColor: scaleIndex % 2 ? "#0e5d70" : "#1c9db1",
                      height: 5 * scale,
                      left: (24 + scaleIndex * 34 + (index % 2) * 7) * scale,
                      opacity: 0.86,
                      top: 1 * scale,
                      width: 16 * scale,
                    },
                  ]}
                />
              ))
            : null}
        </View>
      ))}
      <View style={[styles.deepMallRail, { backgroundColor: awake ? palette.glow : "#d7dcdf", height: 8 * scale, left: 34 * scale, opacity: awake ? 0.9 : 0.78, top: 0, width: (object.width - 68) * scale }]} />
      <View style={[styles.deepMallRailSide, { backgroundColor: awake ? palette.glow : "#d7dcdf", height: object.height * 0.92 * scale, left: 28 * scale, opacity: awake ? 0.9 : 0.78, top: 0, width: 8 * scale }]} />
      <View style={[styles.deepMallRailSide, { backgroundColor: awake ? palette.glow : "#d7dcdf", height: object.height * 0.92 * scale, left: (object.width - 36) * scale, opacity: awake ? 0.9 : 0.78, top: 0, width: 8 * scale }]} />
    </View>
  );
}

function DeepMallExitSignSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.deepMallExitSign, { backgroundColor: "#124e59", height: object.height * scale, width: object.width * scale }]} />
      <View style={[styles.deepMallExitFace, { backgroundColor: "#dff6ee", height: (object.height - 12) * scale, left: 6 * scale, opacity: 0.82, top: 6 * scale, width: (object.width - 12) * scale }]} />
      <Text style={[styles.deepMallExitText, { color: "#0e3035", fontSize: 18 * scale, left: object.width * 0.25 * scale, top: object.height * 0.3 * scale }]}>EXIT</Text>
    </View>
  );
}

function DeepMallGlowFishSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      {Array.from({ length: 5 }).map((_, index) => (
        <View
          key={`${object.id}-trail-${index}`}
          style={[
            styles.deepMallFishTrail,
            {
              backgroundColor: palette.glow,
              height: 5 * scale,
              left: (4 + index * 24) * scale,
              opacity: 0.2 - index * 0.02,
              top: (40 + (index % 2) * 10) * scale,
              width: (40 - index * 3) * scale,
            },
          ]}
        />
      ))}
      <View style={[styles.deepMallFishBodyOuter, { backgroundColor: "#e8ffff", height: 38 * scale, left: 70 * scale, top: 28 * scale, width: 108 * scale }]} />
      <View style={[styles.deepMallFishBodyInner, { backgroundColor: "#54e7ff", height: 26 * scale, left: 82 * scale, top: 34 * scale, width: 84 * scale }]} />
      <View style={[styles.deepMallFishTail, { borderLeftColor: "#90ffff", borderLeftWidth: 38 * scale, borderTopWidth: 25 * scale, borderBottomWidth: 25 * scale, left: 150 * scale, top: 22 * scale }]} />
      <View style={[styles.deepMallFishEye, { backgroundColor: "#02202b", height: 8 * scale, left: 94 * scale, top: 40 * scale, width: 8 * scale }]} />
    </View>
  );
}

function DeepMallForegroundSprite({ object, scale, palette, awake }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette; awake: boolean }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.deepMallForegroundBottom, { backgroundColor: "#010509", height: 72 * scale, opacity: awake ? 0.78 : 0.72, top: 468 * scale, width: object.width * scale }]} />
      {Array.from({ length: 10 }).map((_, index) => (
        <View
          key={`${object.id}-front-${index}`}
          style={[
            styles.deepMallForegroundPillar,
            {
              backgroundColor: awake ? "#021d25" : "#0e0f17",
              height: object.height * scale,
              left: (58 + index * 128) * scale,
              opacity: awake ? 0.55 : 0.46,
              width: 4 * scale,
            },
          ]}
        />
      ))}
      {awake ? <View style={[styles.deepMallWaterWash, { backgroundColor: "#00b8d4", height: object.height * scale, opacity: 0.035, width: object.width * scale }]} /> : null}
    </View>
  );
}

function LostFoundOfficeSprite({ object, scale, palette, rewritten }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette; rewritten: boolean }) {
  const tagCount = 42;
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={{ backgroundColor: rewritten ? "#1a1d28" : "#242433", height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: "rgba(244, 211, 139, 0.09)", height: 74 * scale, left: 110 * scale, position: "absolute", top: 36 * scale, width: 720 * scale }} />
      {Array.from({ length: tagCount }).map((_, index) => {
        const column = index % 14;
        const row = Math.floor(index / 14);
        const flipped = rewritten || index % 5 === 0;
        return (
          <View
            key={`${object.id}-tag-${index}`}
            style={{
              backgroundColor: flipped ? "#f8fafc" : index % 3 === 0 ? "#c4b5a7" : "#8f8176",
              borderColor: flipped ? "#f4d38b" : "#2b211d",
              borderWidth: 1 * scale,
              height: 20 * scale,
              left: (336 + column * 52 + (row % 2) * 6) * scale,
              opacity: rewritten ? 0.9 : 0.74,
              position: "absolute",
              top: (92 + row * 48) * scale,
              width: 34 * scale,
            }}
          >
            <View
              style={{
                backgroundColor: flipped ? "#d8dde8" : "#241f23",
                height: 2 * scale,
                left: 5 * scale,
                opacity: 0.78,
                position: "absolute",
                top: 8 * scale,
                width: 22 * scale,
              }}
            />
          </View>
        );
      })}
      <View
        style={{
          backgroundColor: rewritten ? "#201c22" : "#30262b",
          borderColor: rewritten ? palette.glow : palette.accent,
          borderWidth: 4 * scale,
          height: 104 * scale,
          left: 340 * scale,
          position: "absolute",
          top: 302 * scale,
          width: 500 * scale,
        }}
      />
      {rewritten ? (
        <>
          <View style={{ backgroundColor: "#f8fafc", height: 8 * scale, left: 384 * scale, position: "absolute", top: 288 * scale, width: 420 * scale }} />
          <View style={{ backgroundColor: "#0d1017", borderColor: "#f8fafc", borderWidth: 3 * scale, height: 116 * scale, left: 526 * scale, position: "absolute", top: 290 * scale, width: 128 * scale }} />
          <View style={{ backgroundColor: "#f4d38b", height: 14 * scale, left: 556 * scale, position: "absolute", top: 324 * scale, width: 68 * scale }} />
          <View style={{ backgroundColor: "#f8fafc", height: 4 * scale, left: 486 * scale, position: "absolute", top: 352 * scale, width: 216 * scale }} />
        </>
      ) : (
        <>
          <View style={{ backgroundColor: "#5b4435", height: 12 * scale, left: 370 * scale, position: "absolute", top: 286 * scale, width: 438 * scale }} />
          {Array.from({ length: 5 }).map((_, index) => (
            <View key={`${object.id}-drawer-${index}`} style={{ backgroundColor: "#201820", borderColor: "#4b3940", borderWidth: 2 * scale, height: 28 * scale, left: (382 + index * 82) * scale, position: "absolute", top: 338 * scale, width: 64 * scale }} />
          ))}
        </>
      )}
      <View style={{ backgroundColor: "rgba(248, 250, 252, 0.08)", height: 3 * scale, left: 168 * scale, position: "absolute", top: 420 * scale, width: 840 * scale }} />
    </View>
  );
}

function NamedUmbrellaSprite({ object, scale, palette, opened }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette; opened: boolean }) {
  const isForest = object.id.includes("forest");
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      {opened || isForest ? (
        <View
          style={{
            backgroundColor: opened ? "#f8fafc" : "#31404a",
            borderColor: opened ? palette.accent : "#111827",
            borderTopLeftRadius: object.width * 0.48 * scale,
            borderTopRightRadius: object.width * 0.48 * scale,
            borderWidth: 3 * scale,
            height: object.height * 0.34 * scale,
            left: object.width * 0.08 * scale,
            opacity: opened ? 0.88 : 0.72,
            position: "absolute",
            top: 16 * scale,
            width: object.width * 0.84 * scale,
          }}
        />
      ) : (
        <View
          style={{
            backgroundColor: "#31404a",
            borderColor: "#111827",
            borderTopLeftRadius: 22 * scale,
            borderTopRightRadius: 22 * scale,
            borderWidth: 3 * scale,
            height: 66 * scale,
            left: 38 * scale,
            position: "absolute",
            top: 10 * scale,
            transform: [{ rotate: "-18deg" }],
            width: 46 * scale,
          }}
        />
      )}
      <View style={{ backgroundColor: "#141820", height: object.height * 0.66 * scale, left: object.width * 0.5 * scale, position: "absolute", top: object.height * 0.28 * scale, width: 6 * scale }} />
      <View style={{ backgroundColor: palette.accent, borderColor: "#111827", borderWidth: 1 * scale, height: 20 * scale, left: object.width * 0.43 * scale, position: "absolute", top: object.height * 0.6 * scale, width: 56 * scale }}>
        <View style={{ backgroundColor: "#111827", height: 3 * scale, left: 7 * scale, position: "absolute", top: 8 * scale, width: 36 * scale }} />
      </View>
      {Array.from({ length: 4 }).map((_, index) => (
        <View key={`${object.id}-drop-${index}`} style={{ backgroundColor: palette.glow, height: (6 + index * 2) * scale, left: (28 + index * 16) * scale, opacity: 0.28, position: "absolute", top: (object.height * 0.74 + index * 9) * scale, width: 3 * scale }} />
      ))}
    </View>
  );
}

function EmptyUmbrellaSpotSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={{ backgroundColor: "rgba(248, 250, 252, 0.15)", borderRadius: 999, height: 16 * scale, left: 14 * scale, position: "absolute", top: 96 * scale, width: 90 * scale }} />
      <View style={{ backgroundColor: palette.accent, height: 4 * scale, left: 28 * scale, opacity: 0.62, position: "absolute", top: 104 * scale, width: 62 * scale }} />
      <View style={{ backgroundColor: "rgba(248, 250, 252, 0.34)", height: 20 * scale, left: 46 * scale, opacity: 0.35, position: "absolute", top: 70 * scale, width: 4 * scale }} />
    </View>
  );
}

function TicketGateBeltSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={{ backgroundColor: "#0d1017", height: object.height * scale, position: "absolute", width: object.width * scale }} />
      <View style={{ backgroundColor: "rgba(200, 215, 255, 0.08)", height: 82 * scale, left: 160 * scale, position: "absolute", top: 58 * scale, width: 740 * scale }} />
      <View style={{ backgroundColor: "#151922", borderColor: "#c8d7ff", borderWidth: 4 * scale, height: 168 * scale, left: 96 * scale, position: "absolute", top: 226 * scale, width: 158 * scale }} />
      <View style={{ backgroundColor: palette.accent, height: 12 * scale, left: 124 * scale, position: "absolute", top: 276 * scale, width: 92 * scale }} />
      <View style={{ backgroundColor: "#111827", height: 96 * scale, left: 300 * scale, position: "absolute", top: 306 * scale, transform: [{ skewX: "-18deg" }], width: 760 * scale }} />
      {Array.from({ length: 15 }).map((_, index) => (
        <View key={`${object.id}-belt-${index}`} style={{ backgroundColor: index % 2 === 0 ? "#2b3444" : "#1f2632", height: 6 * scale, left: (330 + index * 48) * scale, opacity: 0.72, position: "absolute", top: (332 + (index % 3) * 18) * scale, transform: [{ skewX: "-18deg" }], width: 32 * scale }} />
      ))}
      <View style={{ backgroundColor: "rgba(248, 250, 252, 0.12)", height: 4 * scale, left: 334 * scale, position: "absolute", top: 306 * scale, transform: [{ skewX: "-18deg" }], width: 700 * scale }} />
    </View>
  );
}

function OwnerlessUmbrellaBeltSprite({ object, scale, palette, aligned }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette; aligned: boolean }) {
  const count = aligned ? 7 : 6;
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      {Array.from({ length: count }).map((_, index) => {
        const left = aligned ? 18 + index * 72 : 10 + index * 64;
        const top = aligned ? 76 - index * 4 : 70 + (index % 3) * 14;
        const rotate = aligned ? "-8deg" : `${-24 + (index % 4) * 14}deg`;
        return (
          <View key={`${object.id}-umbrella-${index}`} style={{ height: 58 * scale, left: left * scale, position: "absolute", top: top * scale, transform: [{ rotate }], width: 64 * scale }}>
            <View style={{ backgroundColor: aligned ? "#f8fafc" : index % 2 === 0 ? "#394554" : "#29323d", borderColor: "#111827", borderTopLeftRadius: 30 * scale, borderTopRightRadius: 30 * scale, borderWidth: 2 * scale, height: 28 * scale, opacity: aligned ? 0.84 : 0.7, position: "absolute", width: 58 * scale }} />
            <View style={{ backgroundColor: "#111827", height: 42 * scale, left: 28 * scale, position: "absolute", top: 22 * scale, width: 4 * scale }} />
            <View style={{ backgroundColor: aligned ? palette.accent : "#d6dae4", height: 8 * scale, left: 34 * scale, position: "absolute", top: 38 * scale, width: 20 * scale }} />
          </View>
        );
      })}
      {aligned ? <View style={{ backgroundColor: "rgba(248, 250, 252, 0.28)", height: 5 * scale, left: 28 * scale, position: "absolute", top: 124 * scale, width: 486 * scale }} /> : null}
    </View>
  );
}

function UmbrellaForestSprite({ object, scale, palette, lit }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette; lit: boolean }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={{ backgroundColor: lit ? "#10252a" : "#17333b", height: object.height * scale, position: "absolute", width: object.width * scale }} />
      {Array.from({ length: 20 }).map((_, index) => {
        const row = Math.floor(index / 5);
        const col = index % 5;
        const left = col * 230 + (row % 2) * 58 - 46;
        const top = 46 + row * 72;
        return (
          <View key={`${object.id}-canopy-${index}`} style={{ height: 110 * scale, left: left * scale, position: "absolute", top: top * scale, width: 210 * scale }}>
            <View style={{ backgroundColor: lit ? "#2f6b70" : "#274b4c", borderColor: lit ? "#f8fafc" : "#111827", borderTopLeftRadius: 100 * scale, borderTopRightRadius: 100 * scale, borderWidth: 2 * scale, height: 64 * scale, opacity: lit ? 0.92 : 0.8, position: "absolute", width: 190 * scale }} />
            <View style={{ backgroundColor: "#102026", height: 120 * scale, left: 92 * scale, position: "absolute", top: 52 * scale, width: 5 * scale }} />
            {lit && [0, 1, 2].map((ticket) => (
              <View key={`${object.id}-ticket-${index}-${ticket}`} style={{ backgroundColor: "#f8fafc", height: 28 * scale, left: (48 + ticket * 38) * scale, opacity: 0.88, position: "absolute", top: (54 + ticket * 8) * scale, transform: [{ rotate: ticket % 2 === 0 ? "-8deg" : "7deg" }], width: 14 * scale }} />
            ))}
          </View>
        );
      })}
      {lit ? <View style={{ backgroundColor: "rgba(248, 250, 252, 0.08)", height: object.height * scale, position: "absolute", width: object.width * scale }} /> : null}
    </View>
  );
}

function LowUmbrellaRibSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={{ backgroundColor: palette.accent, height: 5 * scale, left: 18 * scale, position: "absolute", top: 58 * scale, transform: [{ rotate: "-16deg" }], width: 136 * scale }} />
      {[0, 1, 2, 3].map((index) => (
        <View key={`${object.id}-ticket-${index}`} style={{ backgroundColor: "#f8fafc", height: 30 * scale, left: (36 + index * 28) * scale, position: "absolute", top: (62 + index * 6) * scale, transform: [{ rotate: index % 2 === 0 ? "-8deg" : "10deg" }], width: 14 * scale }} />
      ))}
    </View>
  );
}

function SaturnV2({
  width,
  height,
  scale,
  palette,
  far,
  x = 0,
  y = 0,
}: {
  width: number;
  height: number;
  scale: number;
  palette: PixelDreamV2Palette;
  far: boolean;
  x?: number;
  y?: number;
}) {
  const bodyWidth = width * (far ? 0.54 : 0.5);
  const bodyHeight = height * (far ? 0.68 : 0.64);
  const bodyLeft = x + width * 0.25;
  const bodyTop = y + height * 0.18;
  const ringLeft = x + width * 0.02;
  const ringTop = y + height * 0.43;
  const ringWidth = width * 0.96;
  const ringHeight = height * (far ? 0.2 : 0.18);
  const ringBorder = Math.max(3, height * (far ? 0.018 : 0.014) * scale);
  const ringColor = far ? "#8fd3ff" : palette.accent;
  const isHugeNear = !far && width > 900;
  return (
    <>
      <View
        style={[
          styles.saturnRingBack,
          {
            borderColor: ringColor,
            borderWidth: ringBorder,
            height: ringHeight * scale,
            left: ringLeft * scale,
            opacity: far ? 0.72 : 0.82,
            top: ringTop * scale,
            width: ringWidth * scale,
          },
        ]}
      />
      <View
        style={[
          styles.saturnRingBackGlow,
          {
            borderColor: far ? "rgba(143, 211, 255, 0.28)" : "rgba(246, 201, 107, 0.24)",
            borderWidth: Math.max(2, ringBorder * 0.72),
            height: ringHeight * 1.42 * scale,
            left: (ringLeft - width * 0.035) * scale,
            top: (ringTop - ringHeight * 0.2) * scale,
            width: ringWidth * 1.07 * scale,
          },
        ]}
      />
      <View
        style={[
          styles.saturnBody,
          {
            backgroundColor: far ? "#cbb8ff" : palette.glow,
            height: bodyHeight * scale,
            left: bodyLeft * scale,
            top: bodyTop * scale,
            width: bodyWidth * scale,
          },
        ]}
      >
        {[0.2, 0.38, 0.56, 0.72].map((top, index) => (
          <View
            key={`band-${index}`}
            style={[
              styles.saturnBand,
              {
                backgroundColor: index === 2 ? "rgba(246, 201, 107, 0.62)" : index % 2 === 0 ? "rgba(248, 250, 252, 0.42)" : "rgba(126, 87, 194, 0.38)",
                height: Math.max(4, bodyHeight * (far ? 0.075 : 0.055) * scale),
                opacity: far ? 0.78 : 0.62,
                top: bodyHeight * top * scale,
                width: bodyWidth * scale,
              },
            ]}
          />
        ))}
        {Array.from({ length: far ? 4 : 3 }).map((_, index) => {
          const seed = index * 29 + Math.floor(width);
          return (
            <View
              key={`saturn-pixel-${index}`}
              style={[
                styles.saturnPixel,
                {
                  backgroundColor: index % 2 === 0 ? "rgba(248, 250, 252, 0.3)" : "rgba(246, 201, 107, 0.28)",
                  height: Math.max(3, bodyHeight * (far ? 0.045 : 0.022) * scale),
                  left: bodyWidth * (0.18 + seededUnit(seed) * 0.5) * scale,
                  opacity: far ? 0.34 : 0.2,
                  top: bodyHeight * (0.18 + index * 0.19) * scale,
                  width: Math.max(8, bodyWidth * (far ? 0.08 : 0.035) * scale),
                },
              ]}
            />
          );
        })}
        <View style={[styles.saturnShadow, { backgroundColor: palette.shadow, height: bodyHeight * scale, left: bodyWidth * 0.68 * scale, opacity: far ? 0.24 : 0.18, width: bodyWidth * 0.34 * scale }]} />
        <View style={[styles.saturnHighlight, { backgroundColor: "#f8fafc", height: bodyHeight * 0.16 * scale, left: bodyWidth * 0.18 * scale, opacity: far ? 0.42 : 0.3, top: bodyHeight * 0.16 * scale, width: bodyWidth * 0.18 * scale }]} />
      </View>
      {isHugeNear ? null : (
        <View
          style={[
            styles.saturnRingFrontMask,
            {
              height: ringHeight * 0.58 * scale,
              left: ringLeft * scale,
              top: (ringTop + ringHeight * 0.36) * scale,
              width: ringWidth * scale,
            },
          ]}
        >
          <View
            style={[
              styles.saturnRingFront,
              {
                borderColor: ringColor,
                borderWidth: ringBorder,
                height: ringHeight * scale,
                left: 0,
                top: -ringHeight * 0.44 * scale,
                width: ringWidth * scale,
              },
            ]}
          />
          <View
            style={[
              styles.saturnRingFrontLight,
              {
                backgroundColor: far ? "#dbeafe" : "#fff3b0",
                height: Math.max(2, ringBorder * 0.48),
                left: ringWidth * 0.18 * scale,
                opacity: far ? 0.46 : 0.62,
                top: ringHeight * 0.18 * scale,
                width: ringWidth * 0.5 * scale,
              },
            ]}
          />
        </View>
      )}
    </>
  );
}

function BusSprite({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]}>
      <View style={[styles.busBody, { backgroundColor: palette.accent, height: object.height * 0.62 * scale, top: object.height * 0.16 * scale, width: object.width * scale }]} />
      {[0.14, 0.31, 0.48].map((left, index) => (
        <View
          key={`bus-window-${object.id}-${index}`}
          style={[
            styles.busWindow,
            {
              backgroundColor: index === 1 ? "#bae6fd" : "#e0f2fe",
              height: object.height * 0.2 * scale,
              left: object.width * left * scale,
              top: object.height * 0.28 * scale,
              width: object.width * 0.13 * scale,
            },
          ]}
        />
      ))}
      <View style={[styles.busDoor, { backgroundColor: palette.tileLight, height: object.height * 0.48 * scale, left: object.width * 0.74 * scale, top: object.height * 0.24 * scale, width: object.width * 0.16 * scale }]} />
      <View style={[styles.busPanelLine, { backgroundColor: palette.shadow, height: 3 * scale, left: object.width * 0.08 * scale, top: object.height * 0.56 * scale, width: object.width * 0.8 * scale }]} />
      <View style={[styles.busHeadlight, { backgroundColor: "#f8fafc", height: object.height * 0.1 * scale, left: object.width * 0.92 * scale, top: object.height * 0.52 * scale, width: object.width * 0.06 * scale }]} />
      <View style={[styles.busTailLight, { backgroundColor: "#fb7185", height: object.height * 0.08 * scale, left: object.width * 0.04 * scale, top: object.height * 0.54 * scale, width: object.width * 0.04 * scale }]} />
      <View style={[styles.busWheel, { backgroundColor: palette.shadow, height: object.height * 0.18 * scale, left: object.width * 0.16 * scale, top: object.height * 0.7 * scale, width: object.height * 0.18 * scale }]} />
      <View style={[styles.busWheel, { backgroundColor: palette.shadow, height: object.height * 0.18 * scale, left: object.width * 0.76 * scale, top: object.height * 0.7 * scale, width: object.height * 0.18 * scale }]} />
    </View>
  );
}

function BusCabinV2({ object, scale, palette }: { object: PixelDreamV2ObjectSpec; scale: number; palette: PixelDreamV2Palette }) {
  return (
    <View style={[styles.sprite, rect(object.y, object.x, object.width, object.height, scale)]} pointerEvents="none">
      <View style={[styles.cabinCeiling, { backgroundColor: palette.shadow, height: object.height * 0.18 * scale, width: object.width * scale }]} />
      <View style={[styles.cabinLeftMask, { backgroundColor: "rgba(8, 13, 33, 0.86)", height: object.height * 0.56 * scale, top: object.height * 0.15 * scale, width: object.width * 0.1 * scale }]} />
      <View style={[styles.cabinRightMask, { backgroundColor: "rgba(8, 13, 33, 0.86)", height: object.height * 0.56 * scale, left: object.width * 0.9 * scale, top: object.height * 0.15 * scale, width: object.width * 0.1 * scale }]} />
      <View style={[styles.cabinWall, { backgroundColor: "rgba(36, 34, 54, 0.95)", height: object.height * 0.26 * scale, top: object.height * 0.72 * scale, width: object.width * scale }]} />
      <View style={[styles.cabinWindowShelf, { backgroundColor: "rgba(248, 250, 252, 0.2)", height: 4 * scale, left: object.width * 0.1 * scale, top: object.height * 0.14 * scale, width: object.width * 0.8 * scale }]} />
      <View style={[styles.cabinWindowShelf, { backgroundColor: "rgba(248, 250, 252, 0.14)", height: 4 * scale, left: object.width * 0.1 * scale, top: object.height * 0.69 * scale, width: object.width * 0.8 * scale }]} />
      <View style={[styles.cabinRail, { backgroundColor: palette.accent, height: 5 * scale, left: object.width * 0.2 * scale, top: object.height * 0.14 * scale, width: object.width * 0.64 * scale }]} />
      {[0.26, 0.48, 0.7].map((left, index) => (
        <View
          key={`cabin-light-${index}`}
          style={[
            styles.cabinLight,
            {
              backgroundColor: index === 1 ? "#fef3c7" : "#bae6fd",
              height: 5 * scale,
              left: object.width * left * scale,
              opacity: 0.76,
              top: object.height * 0.06 * scale,
              width: object.width * 0.08 * scale,
            },
          ]}
        />
      ))}
      {[0.32, 0.5, 0.68].map((left, index) => (
        <View
          key={`cabin-post-${index}`}
          style={[
            styles.cabinPost,
            {
              backgroundColor: index === 1 ? palette.shadow : "#dbeafe",
              height: object.height * 0.68 * scale,
              left: object.width * left * scale,
              top: object.height * 0.15 * scale,
              width: 8 * scale,
            },
          ]}
        />
      ))}
      {[0.25, 0.4, 0.61, 0.78].map((left, index) => (
        <View
          key={`cabin-handle-${index}`}
          style={[
            styles.cabinHandle,
            {
              borderColor: "#c7d2fe",
              height: 24 * scale,
              left: object.width * left * scale,
              top: object.height * 0.16 * scale,
              width: 18 * scale,
            },
          ]}
        />
      ))}
    </View>
  );
}

function RoadLines({
  width,
  height,
  scale,
  palette,
  top,
}: {
  width: number;
  height: number;
  scale: number;
  palette: PixelDreamV2Palette;
  top: number;
}) {
  return (
    <>
      {Array.from({ length: 7 }).map((_, index) => (
        <View
          key={`road-line-${index}`}
          style={[
            styles.roadLine,
            {
              backgroundColor: index % 3 === 0 ? palette.accent : palette.tileLight,
              height: 4 * scale,
              left: (index * width * 0.15) * scale,
              opacity: index % 3 === 0 ? 0.64 : 0.38,
              top: (top + (index % 2) * height * 0.16) * scale,
              width: width * 0.1 * scale,
            },
          ]}
        />
      ))}
    </>
  );
}

function V2EffectLayer({
  layer,
  level,
  scale,
  activeFlags,
  now,
  extension,
}: {
  layer: PixelDreamV2EffectSpec["layer"];
  level: PixelDreamV2LevelSpec;
  scale: number;
  activeFlags: Record<string, number>;
  now: number;
  extension?: DreamRendererExtension;
}) {
  return (
    <>
      {level.effects
        .filter((effect) => effect.layer === layer)
        .map((effect) => (
          <V2Effect key={effect.id} effect={effect} level={level} scale={scale} activeFlags={activeFlags} activatedAt={activeFlags[effect.triggerFlag]} now={now} palette={level.palette} extension={extension} />
        ))}
    </>
  );
}

function V2Effect({
  effect,
  level,
  scale,
  activeFlags,
  activatedAt,
  now,
  palette,
  extension,
}: {
  effect: PixelDreamV2EffectSpec;
  level: PixelDreamV2LevelSpec;
  scale: number;
  activeFlags: Record<string, number>;
  activatedAt?: number;
  now: number;
  palette: PixelDreamV2Palette;
  extension?: DreamRendererExtension;
}) {
  if (activatedAt === undefined) {
    return null;
  }

  const duration = effect.durationMs ?? 5000;
  const elapsed = Math.max(0, now - activatedAt);
  const progress = Math.min(elapsed / duration, 1);
  if (progress >= 1 && effect.type !== "pulse") {
    return null;
  }

  const extensionEffect = extension?.effectTypes?.[effect.type]?.({
    effect,
    level,
    scale,
    palette,
    activeFlags,
    activatedAt,
    now,
    elapsed,
    duration,
    progress,
    helpers: rendererHelpers,
  });
  if (extensionEffect !== undefined) {
    return <>{extensionEffect}</>;
  }

  if (effect.type === "saturn_recede") {
    const width = Math.max(72, effect.width * 0.46 - progress * effect.width * 0.3);
    const height = Math.max(46, effect.height * 0.78 - progress * effect.height * 0.45);
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        <View style={[styles.recedingWrap, { left: (24 + progress * effect.width * 0.62) * scale, opacity: Math.max(0.25, 1 - progress * 0.62), top: (16 + progress * 34) * scale }]}>
          <SaturnV2 width={width} height={height} scale={scale} palette={palette} far={progress > 0.44} />
        </View>
      </View>
    );
  }

  if (effect.type === "window_streaks" || effect.type === "bus_arrival") {
    const count = effect.count ?? 8;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        {Array.from({ length: count }).map((_, index) => (
          <View
            key={`${effect.id}-${index}`}
            style={[
              styles.speedLine,
              {
                backgroundColor: index % 2 === 0 ? effect.color ?? palette.accent : effect.secondaryColor ?? "#f8fafc",
                height: 4 * scale,
                left: (effect.width * (0.08 + progress * 0.72) - index * 42) * scale,
                opacity: Math.max(0, 0.82 - progress * 0.54),
                top: (12 + index * 11) * scale,
                width: (80 + index * 11) * scale,
              },
            ]}
          />
        ))}
      </View>
    );
  }

  if (effect.type === "camera_flash") {
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        <View
          style={[
            styles.cameraFlashEffect,
            {
              backgroundColor: effect.color ?? "#fff7d6",
              height: effect.height * scale,
              opacity: Math.max(0, 0.74 - progress * 0.74),
              width: effect.width * scale,
            },
          ]}
        />
      </View>
    );
  }

  if (effect.type === "photo_rain") {
    const count = effect.count ?? 18;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        {Array.from({ length: count }).map((_, index) => {
          const loopTop = (index * 29 + progress * 220) % effect.height;
          return (
            <View
              key={`${effect.id}-${index}`}
              style={[
                styles.photoRainEffectLine,
                {
                  backgroundColor: index % 3 === 0 ? effect.secondaryColor ?? "#f8fafc" : effect.color ?? palette.glow,
                  height: (26 + (index % 4) * 18) * scale,
                  left: (12 + ((index * 37) % Math.max(40, effect.width - 24))) * scale,
                  opacity: Math.max(0.12, 0.58 - progress * 0.16),
                  top: loopTop * scale,
                  width: (2 + (index % 2)) * scale,
                },
              ]}
            />
          );
        })}
        <View style={[styles.photoPuddleEffect, { backgroundColor: effect.color ?? palette.glow, height: 9 * scale, opacity: 0.2 + progress * 0.28, top: (effect.height - 24) * scale, width: effect.width * scale }]} />
      </View>
    );
  }

  if (effect.type === "develop_reveal") {
    const count = effect.count ?? 12;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        <View style={[styles.developRevealWash, { backgroundColor: effect.color ?? palette.glow, height: effect.height * progress * scale, opacity: 0.18, top: 0, width: effect.width * scale }]} />
        {Array.from({ length: count }).map((_, index) => (
          <View
            key={`${effect.id}-${index}`}
            style={[
              styles.developRevealDrop,
              {
                backgroundColor: index % 2 === 0 ? effect.color ?? palette.glow : effect.secondaryColor ?? "#fff1f2",
                height: (12 + (index % 3) * 18 + progress * 28) * scale,
                left: (18 + index * 13) * scale,
                opacity: Math.max(0, 0.72 - progress * 0.38),
                top: (progress * effect.height * 0.72 + (index % 4) * 9) * scale,
                width: 4 * scale,
              },
            ]}
          />
        ))}
      </View>
    );
  }

  if (effect.type === "silhouette_reveal") {
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        <View style={[styles.silhouetteWhiteout, { backgroundColor: effect.color ?? "#fff7d6", height: effect.height * scale, opacity: Math.max(0, progress - 0.38) * 0.72, width: effect.width * scale }]} />
        <View style={[styles.silhouetteRevealBody, { backgroundColor: effect.secondaryColor ?? "#f8fafc", height: 118 * scale, left: effect.width * 0.62 * scale, opacity: Math.min(0.72, progress * 0.9), top: effect.height * 0.54 * scale, width: 54 * scale }]} />
        <View style={[styles.silhouetteRevealHead, { backgroundColor: effect.secondaryColor ?? "#f8fafc", height: 38 * scale, left: effect.width * 0.63 * scale, opacity: Math.min(0.74, progress * 0.92), top: effect.height * 0.45 * scale, width: 38 * scale }]} />
      </View>
    );
  }

  if (effect.type === "paper_bloom") {
    const count = effect.count ?? 4;
    const bloomProgress = easeOutBack(clamp(progress * 1.28, 0, 1));
    const fade = progress > 0.78 ? Math.max(0, 1 - (progress - 0.78) / 0.22) : 1;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        {Array.from({ length: count }).map((_, index) => {
          const centerX = 34 + index * (effect.width / Math.max(1, count));
          const baseY = effect.height * (0.74 - (index % 2) * 0.1);
          const stagger = clamp((progress - index * 0.07) / 0.62, 0, 1);
          const petalProgress = easeOutBack(stagger);
          const petalOpacity = Math.min(1, stagger * 1.6) * fade;
          const stemHeight = (34 + petalProgress * 38) * scale;
          return (
            <View key={`${effect.id}-bloom-${index}`} style={[styles.paperBloomFlower, { left: centerX * scale, top: (baseY - 74) * scale }]}>
              <View style={[styles.paperBloomStem, { backgroundColor: effect.secondaryColor ?? palette.glow, height: stemHeight, top: (74 * scale - stemHeight), width: 5 * scale }]} />
              {[0, 1, 2, 3, 4].map((petal) => {
                const angle = -48 + petal * 24;
                const offsetX = Math.cos((angle * Math.PI) / 180) * 24 * petalProgress;
                const offsetY = Math.sin((angle * Math.PI) / 180) * 18 * petalProgress;
                const petalWidth = (12 + petalProgress * 18) * scale;
                const petalHeight = (9 + petalProgress * 14) * scale;
                return (
                  <View
                    key={`${effect.id}-bloom-${index}-petal-${petal}`}
                    style={[
                      styles.paperBloomPetal,
                      {
                        backgroundColor: petal === 2 ? effect.color ?? "#f8fafc" : petal % 2 === 0 ? "#f8fafc" : effect.color ?? palette.accent,
                        height: petalHeight,
                        left: (offsetX + 2) * scale,
                        opacity: petalOpacity,
                        top: (22 + offsetY) * scale,
                        transform: [{ rotate: `${angle}deg` }, { scale: 0.22 + petalProgress * 0.78 }],
                        width: petalWidth,
                      },
                    ]}
                  />
                );
              })}
              <View style={[styles.paperBloomCore, { backgroundColor: effect.secondaryColor ?? palette.glow, height: (8 + bloomProgress * 8) * scale, left: -2 * scale, opacity: petalOpacity, top: 42 * scale, width: (8 + bloomProgress * 8) * scale }]} />
            </View>
          );
        })}
      </View>
    );
  }

  if (effect.type === "deepsea_shift") {
    const count = effect.count ?? 24;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        <View style={[styles.deepMallWaterWash, { backgroundColor: effect.color ?? palette.glow, height: effect.height * scale, opacity: 0.03 + progress * 0.05, width: effect.width * scale }]} />
        {Array.from({ length: count }).map((_, index) => (
          <View
            key={`${effect.id}-bubble-${index}`}
            style={[
              styles.deepMallBubble,
              {
                backgroundColor: effect.color ?? palette.glow,
                height: (4 + (index % 4) * 4) * scale,
                left: ((index * 71) % Math.max(80, effect.width)) * scale,
                opacity: Math.min(0.24, progress * (0.08 + (index % 3) * 0.04)),
                top: (78 + ((index * 29) % Math.max(120, effect.height - 120))) * scale,
                width: (2 + (index % 3)) * scale,
              },
            ]}
          />
        ))}
      </View>
    );
  }

  if (effect.type === "name_tag_wave") {
    const count = effect.count ?? 18;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        {Array.from({ length: count }).map((_, index) => {
          const wave = clamp((progress * 1.35 - index / Math.max(1, count)) * 2.2, 0, 1);
          return (
            <View
              key={`${effect.id}-tag-${index}`}
              style={{
                backgroundColor: index % 2 === 0 ? effect.color ?? "#f8fafc" : effect.secondaryColor ?? palette.accent,
                borderColor: "rgba(17, 24, 39, 0.38)",
                borderWidth: 1 * scale,
                height: (16 + wave * 12) * scale,
                left: (18 + ((index * 47) % Math.max(80, effect.width - 40))) * scale,
                opacity: Math.max(0, (0.15 + wave * 0.75) * (1 - Math.max(0, progress - 0.82) / 0.18)),
                position: "absolute",
                top: (18 + ((index * 31) % Math.max(60, effect.height - 36))) * scale,
                transform: [{ rotate: `${-16 + wave * 34}deg` }],
                width: (24 + wave * 14) * scale,
              }}
            />
          );
        })}
      </View>
    );
  }

  if (effect.type === "ticket_light") {
    const count = effect.count ?? 28;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        <View style={{ backgroundColor: effect.color ?? "#f8fafc", height: effect.height * scale, opacity: Math.min(0.12, progress * 0.16), position: "absolute", width: effect.width * scale }} />
        {Array.from({ length: count }).map((_, index) => {
          const drift = Math.sin(progress * Math.PI * 2 + index) * 8;
          return (
            <View
              key={`${effect.id}-ticket-${index}`}
              style={{
                backgroundColor: index % 3 === 0 ? effect.secondaryColor ?? palette.accent : effect.color ?? "#f8fafc",
                height: (24 + (index % 3) * 9) * scale,
                left: (24 + ((index * 61) % Math.max(120, effect.width - 64))) * scale,
                opacity: Math.min(0.9, progress * 1.5) * (0.42 + (index % 4) * 0.11),
                position: "absolute",
                top: (70 + ((index * 37) % Math.max(140, effect.height - 150)) + drift) * scale,
                transform: [{ rotate: `${-10 + (index % 5) * 5}deg` }],
                width: (9 + (index % 2) * 5) * scale,
              }}
            />
          );
        })}
      </View>
    );
  }

  if (effect.type === "sparkles") {
    const count = effect.count ?? 8;
    return (
      <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
        {Array.from({ length: count }).map((_, index) => {
          const pulse = Math.abs(Math.sin(progress * Math.PI * 6 + index));
          return (
            <View
              key={`${effect.id}-${index}`}
              style={[
                styles.sparkle,
                {
                  backgroundColor: index % 2 === 0 ? effect.color ?? palette.accent : effect.secondaryColor ?? "#f8fafc",
                  height: (8 + pulse * 12) * scale,
                  left: (16 + index * 24) * scale,
                  opacity: Math.max(0, 1 - progress * 0.45),
                  top: ((index % 3) * 34 + pulse * 18) * scale,
                  width: (8 + pulse * 12) * scale,
                },
              ]}
            />
          );
        })}
      </View>
    );
  }

  const pulse = 0.42 + Math.abs(Math.sin(elapsed / 360)) * 0.36;
  return (
    <View style={[styles.effectLayer, rect(effect.y, effect.x, effect.width, effect.height, scale)]}>
      <View style={[styles.pulseRing, { borderColor: effect.secondaryColor ?? "#f8fafc", height: effect.height * scale, opacity: pulse, width: effect.width * scale }]} />
      <View style={[styles.pulseRingInner, { borderColor: effect.color ?? palette.accent, height: effect.height * 0.68 * scale, left: effect.width * 0.16 * scale, opacity: pulse, top: effect.height * 0.16 * scale, width: effect.width * 0.68 * scale }]} />
    </View>
  );
}

function V2Collectible({
  collectible,
  scale,
  palette,
}: {
  collectible: PixelDreamV2CollectibleSpec;
  scale: number;
  palette: PixelDreamV2Palette;
}) {
  return (
    <View style={[styles.collectible, rect(collectible.y - 14, collectible.x - 14, 28, 28, scale)]}>
      <View style={[styles.collectibleCore, { backgroundColor: palette.accent, height: 18 * scale, width: 18 * scale }]} />
    </View>
  );
}

function V2InteractionMarker({
  object,
  scale,
  palette,
  activeFlags,
}: {
  object: PixelDreamV2ObjectSpec;
  scale: number;
  palette: PixelDreamV2Palette;
  activeFlags: Record<string, number>;
}) {
  if (!object.interaction || !isObjectVisible(object, activeFlags)) {
    return null;
  }

  const markerSize = 28;
  const isTriggered = activeFlags[object.interaction.triggerFlag] !== undefined;
  return (
    <View
      style={[
        styles.interactionMarker,
        rect(Math.max(18, object.y - markerSize - 10), object.x + object.width / 2 - markerSize / 2, markerSize, markerSize, scale),
        {
          backgroundColor: isTriggered ? "rgba(15, 23, 42, 0.82)" : palette.accent,
          borderColor: isTriggered ? palette.accent : "#f8fafc",
          opacity: isTriggered ? 0.6 : 0.96,
        },
      ]}
    >
      <Text style={[styles.interactionMarkerText, { color: isTriggered ? "#f8fafc" : palette.shadow, fontSize: 12 * scale, lineHeight: markerSize * scale }]}>E</Text>
    </View>
  );
}

function V2ExitMarker({
  level,
  scale,
  activeFlags,
}: {
  level: PixelDreamV2LevelSpec;
  scale: number;
  activeFlags: Record<string, number>;
}) {
  const enabled = !level.exit.requiresFlag || activeFlags[level.exit.requiresFlag] !== undefined;
  return (
    <View style={[styles.exitMarker, rect(level.groundY - 72, level.exit.x - 18, 36, 72, scale), { opacity: enabled ? 0.9 : 0.34 }]}>
      <View style={[styles.exitMarkerTop, { backgroundColor: enabled ? level.palette.accent : level.palette.tileLight, height: 14 * scale, width: 36 * scale }]} />
      <View style={[styles.exitMarkerBody, { borderColor: enabled ? level.palette.accent : level.palette.tileLight, height: 58 * scale, width: 22 * scale }]} />
    </View>
  );
}

function V2Player({
  player,
  scale,
  palette,
  label,
}: {
  player: PlayerState;
  scale: number;
  palette: PixelDreamV2Palette;
  label: string;
}) {
  return (
    <View style={[styles.playerWrap, rect(player.y, player.x, playerWidth, playerHeight, scale)]}>
      <View style={[styles.playerShadow, { backgroundColor: "rgba(0, 0, 0, 0.3)", height: 6 * scale, left: 3 * scale, top: 48 * scale, width: 30 * scale }]} />
      <View style={[styles.playerHead, { backgroundColor: "#f8d6bc", height: 14 * scale, left: 10 * scale, width: 14 * scale }]} />
      <View style={[styles.playerBody, { backgroundColor: palette.accent, height: 24 * scale, left: 6 * scale, top: 15 * scale, width: 22 * scale }]} />
      <View style={[styles.playerLeg, { backgroundColor: palette.shadow, height: 13 * scale, left: 7 * scale, top: 39 * scale, width: 8 * scale }]} />
      <View style={[styles.playerLeg, { backgroundColor: palette.shadow, height: 13 * scale, left: 20 * scale, top: 39 * scale, width: 8 * scale }]} />
      <View style={[styles.playerEye, { backgroundColor: palette.shadow, height: 3 * scale, left: player.facing === "right" ? 20 * scale : 11 * scale, top: 5 * scale, width: 3 * scale }]} />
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

const MemoV2Background = memo(V2Background);
const MemoV2TileLayer = memo(V2TileLayer);
const MemoV2AmbientDetailLayer = memo(V2AmbientDetailLayer);
const MemoV2ObjectLayer = memo(V2ObjectLayer);
const MemoV2EffectLayer = memo(V2EffectLayer);
const MemoV2Collectible = memo(V2Collectible);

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
    position: "relative",
    width: "100%",
  },
  skyTop: {
    height: "56%",
    left: 0,
    position: "absolute",
    top: 0,
    width: "100%",
  },
  skyBottom: {
    bottom: 0,
    height: "52%",
    left: 0,
    position: "absolute",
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
  star: {
    position: "absolute",
  },
  parallaxLayer: {
    position: "absolute",
  },
  horizonLight: {
    position: "absolute",
  },
  ridgeBase: {
    position: "absolute",
  },
  ridgeBlock: {
    position: "absolute",
  },
  ridgeGlow: {
    position: "absolute",
  },
  cloudBlock: {
    position: "absolute",
  },
  cloud: {
    position: "absolute",
  },
  nebula: {
    position: "absolute",
  },
  ridge: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    position: "absolute",
  },
  tileRect: {
    overflow: "hidden",
    position: "absolute",
  },
  tile: {
    borderColor: "rgba(248, 250, 252, 0.025)",
    borderWidth: 1,
    position: "absolute",
  },
  ambientLayer: {
    left: 0,
    position: "absolute",
    top: 0,
  },
  groundDetail: {
    position: "absolute",
  },
  grassTuft: {
    position: "absolute",
  },
  grassBlade: {
    position: "absolute",
  },
  cabinRivet: {
    position: "absolute",
  },
  sprite: {
    position: "absolute",
  },
  windowScene: {
    backgroundColor: "rgba(20, 30, 64, 0.72)",
    overflow: "hidden",
  },
  windowSky: {
    position: "absolute",
  },
  saturnRingBack: {
    borderRadius: 999,
    position: "absolute",
    transform: [{ rotate: "-7deg" }, { skewX: "-14deg" }],
  },
  saturnRingBackGlow: {
    borderRadius: 999,
    position: "absolute",
    transform: [{ rotate: "-7deg" }, { skewX: "-14deg" }],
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
  saturnPixel: {
    position: "absolute",
  },
  saturnShadow: {
    opacity: 0.24,
    position: "absolute",
    top: 0,
  },
  saturnHighlight: {
    opacity: 0.52,
    position: "absolute",
  },
  saturnRingFront: {
    borderRadius: 999,
    position: "absolute",
    transform: [{ rotate: "-7deg" }, { skewX: "-14deg" }],
  },
  saturnRingFrontMask: {
    overflow: "hidden",
    position: "absolute",
  },
  saturnRingFrontLight: {
    position: "absolute",
    transform: [{ rotate: "-7deg" }],
  },
  horizonMaskBase: {
    position: "absolute",
  },
  horizonMaskNear: {
    position: "absolute",
  },
  horizonMaskGround: {
    position: "absolute",
  },
  horizonMaskLine: {
    position: "absolute",
  },
  horizonMaskBlock: {
    position: "absolute",
  },
  stationPole: {
    position: "absolute",
  },
  stationBoard: {
    borderWidth: 3,
    position: "absolute",
  },
  stationGlyph: {
    position: "absolute",
  },
  busBody: {
    borderColor: "#111827",
    borderWidth: 3,
    position: "absolute",
  },
  busWindow: {
    borderColor: "#111827",
    borderWidth: 2,
    position: "absolute",
  },
  busDoor: {
    borderColor: "#111827",
    borderWidth: 2,
    position: "absolute",
  },
  busDoorFrame: {
    backgroundColor: "rgba(15, 23, 42, 0.42)",
    borderWidth: 3,
    position: "absolute",
  },
  busDoorGlass: {
    borderColor: "rgba(248, 250, 252, 0.28)",
    borderWidth: 2,
    position: "absolute",
  },
  busDoorSplit: {
    position: "absolute",
  },
  busDoorGlow: {
    position: "absolute",
  },
  busWheel: {
    position: "absolute",
  },
  busPanelLine: {
    position: "absolute",
  },
  busHeadlight: {
    borderColor: "#111827",
    borderWidth: 1,
    position: "absolute",
  },
  busTailLight: {
    borderColor: "#111827",
    borderWidth: 1,
    position: "absolute",
  },
  crowdPerson: {
    position: "absolute",
  },
  crowdQueueShadow: {
    position: "absolute",
  },
  crowdHead: {
    borderColor: "#111827",
    borderWidth: 2,
    position: "absolute",
  },
  crowdHair: {
    position: "absolute",
  },
  crowdBody: {
    borderColor: "#111827",
    borderWidth: 2,
    position: "absolute",
  },
  crowdArm: {
    position: "absolute",
  },
  crowdLeg: {
    position: "absolute",
  },
  roadLine: {
    position: "absolute",
  },
  cabinCeiling: {
    borderBottomColor: "rgba(186, 230, 253, 0.22)",
    borderBottomWidth: 4,
    position: "absolute",
  },
  cabinLeftMask: {
    position: "absolute",
  },
  cabinRightMask: {
    position: "absolute",
  },
  cabinWall: {
    borderTopColor: "rgba(248, 250, 252, 0.12)",
    borderTopWidth: 4,
    position: "absolute",
  },
  cabinRail: {
    opacity: 0.72,
    position: "absolute",
  },
  cabinWindowShelf: {
    position: "absolute",
  },
  cabinLight: {
    position: "absolute",
  },
  cabinPost: {
    position: "absolute",
  },
  cabinHandle: {
    borderWidth: 3,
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
  dustLampGlow: {
    position: "absolute",
  },
  dustLampPole: {
    position: "absolute",
  },
  photoWindowFrame: {
    backgroundColor: "rgba(5, 8, 15, 0.44)",
    borderWidth: 5,
    position: "absolute",
  },
  photoWindowGlass: {
    borderColor: "rgba(248, 250, 252, 0.18)",
    borderWidth: 2,
    position: "absolute",
  },
  photoRainLine: {
    position: "absolute",
  },
  photoWindowCross: {
    position: "absolute",
  },
  photoFrame: {
    borderWidth: 3,
    overflow: "hidden",
    position: "absolute",
  },
  photoPortraitBody: {
    position: "absolute",
  },
  photoPortraitHead: {
    borderRadius: 999,
    position: "absolute",
  },
  photoPortraitEye: {
    position: "absolute",
  },
  counterTop: {
    borderColor: "#111827",
    borderWidth: 2,
    position: "absolute",
  },
  counterBody: {
    borderColor: "#111827",
    borderWidth: 3,
    position: "absolute",
  },
  counterDrawer: {
    backgroundColor: "rgba(248, 250, 252, 0.08)",
    borderWidth: 2,
    position: "absolute",
  },
  cameraTripod: {
    position: "absolute",
  },
  cameraBody: {
    borderWidth: 3,
    position: "absolute",
  },
  cameraBellows: {
    borderColor: "#111827",
    borderWidth: 2,
    position: "absolute",
  },
  cameraLens: {
    borderRadius: 999,
    borderWidth: 3,
    position: "absolute",
  },
  cameraLensCore: {
    borderRadius: 999,
    position: "absolute",
  },
  cameraFlashBulb: {
    borderColor: "#111827",
    borderWidth: 2,
    position: "absolute",
  },
  darkroomDoorFrame: {
    backgroundColor: "rgba(9, 7, 13, 0.94)",
    borderWidth: 4,
    position: "absolute",
  },
  darkroomDoorPanel: {
    borderColor: "rgba(248, 250, 252, 0.08)",
    borderWidth: 2,
    position: "absolute",
  },
  darkroomDoorCrack: {
    position: "absolute",
  },
  darkroomDoorHandle: {
    borderRadius: 999,
    position: "absolute",
  },
  darkroomBack: {
    position: "absolute",
  },
  darkroomBeam: {
    position: "absolute",
  },
  darkroomRedLamp: {
    borderColor: "#111827",
    borderWidth: 2,
    position: "absolute",
  },
  chemicalTray: {
    borderWidth: 3,
    position: "absolute",
  },
  chemicalTable: {
    position: "absolute",
  },
  photoLineCord: {
    position: "absolute",
  },
  photoStrip: {
    borderColor: "rgba(17, 24, 39, 0.34)",
    borderWidth: 2,
    position: "absolute",
  },
  photoStripMark: {
    position: "absolute",
  },
  developingRopeLine: {
    position: "absolute",
  },
  developingRopeHandle: {
    borderColor: "#111827",
    borderWidth: 2,
    position: "absolute",
  },
  developedPhotoPaper: {
    borderWidth: 4,
    position: "absolute",
  },
  developedPhotoImage: {
    position: "absolute",
  },
  developedPhotoDoor: {
    backgroundColor: "rgba(255, 247, 214, 0.08)",
    borderWidth: 3,
    position: "absolute",
  },
  developedPhotoDoorCrack: {
    position: "absolute",
  },
  photoDoorPaper: {
    borderWidth: 5,
    position: "absolute",
  },
  photoDoorImage: {
    position: "absolute",
  },
  photoDoorSilhouetteBody: {
    position: "absolute",
  },
  photoDoorSilhouetteHead: {
    borderRadius: 999,
    position: "absolute",
  },
  photoDoorCrack: {
    position: "absolute",
  },
  photoDoorOpenGlow: {
    position: "absolute",
  },
  filmEdge: {
    position: "absolute",
  },
  filmHole: {
    position: "absolute",
  },
  rainShelterRoof: {
    borderColor: "#050914",
    borderWidth: 2,
    position: "absolute",
  },
  rainShelterBackGlass: {
    borderColor: "rgba(248, 250, 252, 0.12)",
    borderWidth: 2,
    position: "absolute",
  },
  rainShelterPost: {
    position: "absolute",
  },
  rainShelterBench: {
    borderColor: "#050914",
    borderWidth: 2,
    position: "absolute",
  },
  rainSignPole: {
    position: "absolute",
  },
  rainSignBoard: {
    borderWidth: 3,
    position: "absolute",
  },
  rainSignRoute: {
    position: "absolute",
  },
  rainSignDrip: {
    position: "absolute",
  },
  stationBellCord: {
    position: "absolute",
  },
  stationBellBody: {
    borderRadius: 999,
    borderWidth: 2,
    position: "absolute",
  },
  stationBellClapper: {
    position: "absolute",
  },
  fishBusBody: {
    borderRadius: 999,
    borderWidth: 3,
    position: "absolute",
  },
  fishBusTail: {
    borderBottomColor: "transparent",
    borderTopColor: "transparent",
    height: 0,
    position: "absolute",
    width: 0,
  },
  fishBusWindow: {
    position: "absolute",
  },
  fishBusRipple: {
    borderRadius: 999,
    borderWidth: 3,
    position: "absolute",
  },
  loopPuddleBase: {
    borderRadius: 999,
    borderWidth: 2,
    position: "absolute",
  },
  loopPuddleWindow: {
    position: "absolute",
  },
  raincoatHook: {
    borderTopLeftRadius: 999,
    borderTopRightRadius: 999,
    position: "absolute",
  },
  raincoatHood: {
    borderTopLeftRadius: 999,
    borderTopRightRadius: 999,
    position: "absolute",
  },
  raincoatBody: {
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 3,
    position: "absolute",
  },
  raincoatSplit: {
    position: "absolute",
  },
  raincoatDrop: {
    position: "absolute",
  },
  rainCurtainLine: {
    position: "absolute",
  },
  classroomBlackboard: {
    borderWidth: 5,
    position: "absolute",
  },
  blackboardTray: {
    position: "absolute",
  },
  chalkSmudge: {
    position: "absolute",
  },
  blackboardBranch: {
    position: "absolute",
    transform: [{ rotate: "-12deg" }],
  },
  blackboardPaperFlower: {
    borderColor: "rgba(7, 11, 8, 0.22)",
    borderRadius: 999,
    borderWidth: 1,
    position: "absolute",
  },
  chalkWindowGlow: {
    position: "absolute",
  },
  chalkWindowFrame: {
    borderWidth: 5,
    position: "absolute",
  },
  chalkWindowSill: {
    position: "absolute",
  },
  chalkWindowCross: {
    position: "absolute",
  },
  chalkWindowOpenPanel: {
    borderColor: "rgba(248, 250, 252, 0.3)",
    borderWidth: 2,
    position: "absolute",
  },
  chalkWindowSilhouetteBody: {
    position: "absolute",
  },
  chalkWindowSilhouetteHead: {
    borderRadius: 999,
    position: "absolute",
  },
  paperDesk: {
    borderWidth: 3,
    position: "absolute",
  },
  paperDeskLeg: {
    position: "absolute",
  },
  paperSproutCurl: {
    borderRadius: 999,
    borderWidth: 4,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    position: "absolute",
  },
  paperSproutLeaf: {
    position: "absolute",
  },
  paperFlowerStem: {
    position: "absolute",
  },
  paperFlowerPetal: {
    borderColor: "rgba(7, 11, 8, 0.3)",
    borderWidth: 1,
    position: "absolute",
  },
  treeShadowBranch: {
    position: "absolute",
    transform: [{ rotate: "-9deg" }],
  },
  treeShadowWash: {
    position: "absolute",
  },
  paperCanopyMass: {
    borderRadius: 999,
    position: "absolute",
  },
  paperCanopyBranch: {
    position: "absolute",
    transform: [{ rotate: "-8deg" }],
  },
  paperOrchardFloorWash: {
    position: "absolute",
  },
  paperGrassBlade: {
    position: "absolute",
  },
  paperForegroundStrip: {
    position: "absolute",
  },
  paperStripFlower: {
    borderColor: "rgba(7, 11, 8, 0.2)",
    borderRadius: 999,
    borderWidth: 1,
    position: "absolute",
  },
  classroomNoticeBoard: {
    borderWidth: 3,
    position: "absolute",
  },
  classroomNoticePaper: {
    borderColor: "rgba(7, 11, 8, 0.22)",
    borderWidth: 1,
    position: "absolute",
  },
  classroomNoticeLeaf: {
    borderRadius: 999,
    position: "absolute",
    transform: [{ rotate: "-12deg" }],
  },
  effectLayer: {
    position: "absolute",
  },
  cameraFlashEffect: {
    position: "absolute",
  },
  photoRainEffectLine: {
    position: "absolute",
  },
  photoPuddleEffect: {
    position: "absolute",
  },
  developRevealWash: {
    position: "absolute",
  },
  developRevealDrop: {
    position: "absolute",
  },
  silhouetteWhiteout: {
    position: "absolute",
  },
  silhouetteRevealBody: {
    position: "absolute",
  },
  silhouetteRevealHead: {
    borderRadius: 999,
    position: "absolute",
  },
  paperBloomFlower: {
    position: "absolute",
  },
  paperBloomStem: {
    position: "absolute",
  },
  paperBloomPetal: {
    borderColor: "rgba(7, 11, 8, 0.2)",
    borderRadius: 999,
    borderWidth: 1,
    position: "absolute",
  },
  paperBloomCore: {
    borderRadius: 999,
    position: "absolute",
  },
  deepMallCeiling: {
    position: "absolute",
  },
  deepMallBackWall: {
    position: "absolute",
  },
  deepMallLight: {
    position: "absolute",
  },
  deepMallPillar: {
    position: "absolute",
  },
  deepMallWallLine: {
    position: "absolute",
  },
  deepMallBubble: {
    borderRadius: 999,
    position: "absolute",
  },
  deepMallShopSign: {
    position: "absolute",
  },
  deepMallEntranceGlow: {
    position: "absolute",
  },
  deepMallEntranceText: {
    fontWeight: "900",
    position: "absolute",
  },
  deepMallEntranceDoor: {
    position: "absolute",
  },
  deepMallEntranceBeam: {
    position: "absolute",
  },
  deepMallShop: {
    position: "absolute",
  },
  deepMallShopLabel: {
    fontWeight: "900",
    position: "absolute",
  },
  deepMallShutter: {
    overflow: "hidden",
    position: "absolute",
  },
  deepMallShutterLine: {
    position: "absolute",
  },
  deepMallAquarium: {
    position: "absolute",
  },
  deepMallAquariumWater: {
    position: "absolute",
  },
  deepMallAquariumShine: {
    position: "absolute",
  },
  deepMallTinyFish: {
    borderRadius: 999,
    position: "absolute",
  },
  deepMallEscalatorShadow: {
    position: "absolute",
    transform: [{ skewX: "-8deg" }],
  },
  deepMallEscalatorBody: {
    overflow: "hidden",
    position: "absolute",
    transform: [{ skewX: "-8deg" }],
  },
  deepMallEscalatorStep: {
    position: "absolute",
  },
  deepMallScale: {
    borderRadius: 999,
    position: "absolute",
  },
  deepMallRail: {
    position: "absolute",
  },
  deepMallRailSide: {
    position: "absolute",
    transform: [{ skewX: "-9deg" }],
  },
  deepMallExitSign: {
    position: "absolute",
  },
  deepMallExitFace: {
    position: "absolute",
  },
  deepMallExitText: {
    fontWeight: "900",
    position: "absolute",
  },
  deepMallFishTrail: {
    borderRadius: 999,
    position: "absolute",
  },
  deepMallFishBodyOuter: {
    borderRadius: 999,
    position: "absolute",
  },
  deepMallFishBodyInner: {
    borderRadius: 999,
    position: "absolute",
  },
  deepMallFishTail: {
    borderBottomColor: "transparent",
    borderTopColor: "transparent",
    height: 0,
    position: "absolute",
    width: 0,
  },
  deepMallFishEye: {
    borderRadius: 999,
    position: "absolute",
  },
  deepMallForegroundBottom: {
    position: "absolute",
  },
  deepMallForegroundPillar: {
    position: "absolute",
  },
  deepMallWaterWash: {
    position: "absolute",
  },
  windowPixel: {
    position: "absolute",
  },
  recedingWrap: {
    position: "absolute",
  },
  speedLine: {
    position: "absolute",
  },
  sparkle: {
    position: "absolute",
  },
  pulseRing: {
    borderWidth: 4,
    position: "absolute",
  },
  pulseRingInner: {
    borderWidth: 3,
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
  exitMarker: {
    alignItems: "center",
    position: "absolute",
  },
  exitMarkerTop: {},
  exitMarkerBody: {
    backgroundColor: "rgba(248, 250, 252, 0.18)",
    borderWidth: 3,
  },
  playerWrap: {
    position: "absolute",
  },
  playerShadow: {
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
  controlButtonActive: {
    backgroundColor: "#f59e0b",
    borderBottomColor: "#92400e",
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
  v3DebugLayer: {
    position: "absolute",
  },
  v3AnchorDebug: {
    backgroundColor: "rgba(244, 63, 94, 0.06)",
    borderColor: "#fb7185",
    borderStyle: "dotted",
    borderWidth: 2,
    position: "absolute",
  },
  v3WalkableDebug: {
    backgroundColor: "rgba(34, 197, 94, 0.08)",
    borderStyle: "dashed",
    borderWidth: 2,
    position: "absolute",
  },
  v3WalkableSurfaceDot: {
    borderRadius: 999,
    position: "absolute",
  },
  v3InteractionDebug: {
    backgroundColor: "rgba(56, 189, 248, 0.08)",
    borderColor: "#38bdf8",
    borderStyle: "dashed",
    borderWidth: 2,
    position: "absolute",
  },
  v3ExitDebug: {
    backgroundColor: "rgba(250, 204, 21, 0.08)",
    borderColor: "#facc15",
    borderStyle: "dashed",
    borderWidth: 2,
    position: "absolute",
  },
  v3FrameDebug: {
    backgroundColor: "rgba(168, 85, 247, 0.08)",
    borderColor: "#a855f7",
    borderStyle: "dashed",
    borderWidth: 2,
    position: "absolute",
  },
  v3EffectDebug: {
    backgroundColor: "rgba(244, 114, 182, 0.07)",
    borderStyle: "dotted",
    borderWidth: 2,
    position: "absolute",
  },
  v3DebugText: {
    color: "#e0f2fe",
    fontWeight: "900",
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
});
