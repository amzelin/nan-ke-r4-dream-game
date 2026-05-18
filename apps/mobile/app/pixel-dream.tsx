import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { PixelDreamRendererV2 } from "../src/components/pixel-dream-renderer-v2";
import { PixelDreamSideScroller } from "../src/components/pixel-dream-side-scroller";
import {
  type PixelDreamGameSpec,
  samplePixelDreamGame,
  saturnHighwayPixelDreamGame,
  saturnHighwayPixelDreamGameLegacy,
} from "../src/game/pixel-dream-game-spec";
import {
  deepseaMallV2Game,
  paperOrchardV2Game,
  rainBusStopLoopV2Game,
  saturnHighwayV2Game,
  type PixelDreamV2GameSpec,
} from "../src/game/pixel-dream-v2-spec";
import type { DreamRendererExtension } from "../src/game/dream-renderer-extension";
import { lostPropertyStationManifest, midnightPhotoStudioManifest } from "../src/game/generated";

const deepseaMallVisualEntry = {
  id: deepseaMallV2Game.id,
  label: "深海商场 v2",
  renderer: "v2",
  spec: deepseaMallV2Game,
} as const;

const prototypeGameEntries = [
  {
    id: lostPropertyStationManifest.id,
    label: lostPropertyStationManifest.label,
    renderer: "v2",
    spec: lostPropertyStationManifest.spec,
    extension: lostPropertyStationManifest.extension,
  },
  deepseaMallVisualEntry,
  {
    id: paperOrchardV2Game.id,
    label: "纸果园 v2",
    renderer: "v2",
    spec: paperOrchardV2Game,
  },
  {
    id: rainBusStopLoopV2Game.id,
    label: "雨夜站牌 loop v2",
    renderer: "v2",
    spec: rainBusStopLoopV2Game,
  },
  {
    id: midnightPhotoStudioManifest.id,
    label: midnightPhotoStudioManifest.label,
    renderer: "v2",
    spec: midnightPhotoStudioManifest.spec,
    extension: midnightPhotoStudioManifest.extension,
  },
  {
    id: saturnHighwayV2Game.id,
    label: "公路土星 v2",
    renderer: "v2",
    spec: saturnHighwayV2Game,
  },
  {
    id: samplePixelDreamGame.id,
    label: "树叶变鸟 v1",
    renderer: "v1",
    spec: samplePixelDreamGame,
  },
  {
    id: saturnHighwayPixelDreamGame.id,
    label: "公路土星 v1",
    renderer: "v1",
    spec: saturnHighwayPixelDreamGame,
  },
  {
    id: saturnHighwayPixelDreamGameLegacy.id,
    label: "公路土星旧版",
    renderer: "v1",
    spec: saturnHighwayPixelDreamGameLegacy,
  },
] as const;

export default function PixelDreamPrototypeScreen() {
  const params = useLocalSearchParams<{ dream?: string; level?: string }>();
  const initialGameId = resolveInitialGameId(params.dream);
  const [selectedGameId, setSelectedGameId] = useState(initialGameId);
  const selectedEntry = prototypeGameEntries.find((entry) => entry.id === selectedGameId) ?? prototypeGameEntries[0];
  const selectedBaseGame = selectedEntry.spec;
  const selectedExtension = "extension" in selectedEntry ? selectedEntry.extension : undefined;
  const selectedGame =
    selectedBaseGame && params.level
      ? {
          ...selectedBaseGame,
          player: {
            ...selectedBaseGame.player,
            startLevelId: params.level,
          },
      }
    : selectedBaseGame;
  const isV2 = selectedEntry.renderer === "v2";
  const selectedGameKey = selectedGame ? `${selectedGame.id}-${params.level ?? "start"}` : selectedEntry.id;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.screen}>
      <View style={styles.container}>
        <View style={styles.switcher}>
          {prototypeGameEntries.map((entry) => {
            const isSelected = entry.id === selectedEntry.id;
            return (
              <Pressable
                key={entry.id}
                style={[styles.switchButton, isSelected ? styles.switchButtonActive : null]}
                onPress={() => setSelectedGameId(entry.id)}
              >
                <Text style={[styles.switchText, isSelected ? styles.switchTextActive : null]}>{entry.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {isV2 ? (
          <PixelDreamRendererV2 key={selectedGameKey} spec={selectedGame as PixelDreamV2GameSpec} extension={selectedExtension as DreamRendererExtension | undefined} />
        ) : (
          <PixelDreamSideScroller key={selectedGameKey} spec={selectedGame as PixelDreamGameSpec} />
        )}

        <View style={styles.specNote}>
          <Text style={styles.noteTitle}>{isV2 ? "PixelDream Renderer v2" : "GameSpec v0"}</Text>
          <Text style={styles.noteText}>
            {isV2
              ? "Renderer v2 负责稳定的移动、跳跃、互动、状态、场景切换和分层绘制；深海商场现在也走同一套试玩手感。"
              : "GameSpec v0 是早期固定播放器原型，只保留用来对比。"}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

function resolveInitialGameId(dreamParam?: string) {
  if (dreamParam === "deepsea" || dreamParam === "deepsea-mall") {
    return deepseaMallV2Game.id;
  }

  if (dreamParam === "lost-property" || dreamParam === "umbrella" || dreamParam === "lost") {
    return lostPropertyStationManifest.id;
  }

  if (dreamParam === "paper-orchard" || dreamParam === "paper") {
    return paperOrchardV2Game.id;
  }

  if (dreamParam === "rain-bus-stop" || dreamParam === "rain") {
    return rainBusStopLoopV2Game.id;
  }

  if (dreamParam === "photo") {
    return midnightPhotoStudioManifest.id;
  }

  if (dreamParam === "trees") {
    return samplePixelDreamGame.id;
  }

  if (dreamParam === "saturn-v1") {
    return saturnHighwayPixelDreamGame.id;
  }

  if (dreamParam === "saturn-legacy") {
    return saturnHighwayPixelDreamGameLegacy.id;
  }

  if (dreamParam === "saturn-v2") {
    return saturnHighwayV2Game.id;
  }

  return deepseaMallVisualEntry.id;
}

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: "#08111f",
  },
  screen: {
    minHeight: "100%",
    paddingHorizontal: 20,
    paddingBottom: 28,
    paddingTop: 22,
  },
  container: {
    alignSelf: "center",
    maxWidth: 1040,
    width: "100%",
  },
  switcher: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 18,
  },
  switchButton: {
    backgroundColor: "rgba(15, 23, 42, 0.72)",
    borderColor: "#38bdf8",
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  switchButtonActive: {
    backgroundColor: "#14b8a6",
    borderColor: "#99f6e4",
  },
  switchText: {
    color: "#bae6fd",
    fontWeight: "800",
  },
  switchTextActive: {
    color: "#06121f",
  },
  specNote: {
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    borderColor: "#1e3a5f",
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 18,
    padding: 14,
  },
  noteTitle: {
    color: "#e0f2fe",
    fontSize: 16,
    fontWeight: "800",
  },
  noteText: {
    color: "#94a3b8",
    lineHeight: 21,
    marginTop: 6,
  },
});
