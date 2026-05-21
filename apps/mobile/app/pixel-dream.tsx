import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { PixelDreamRendererV2 } from "../src/components/pixel-dream-renderer-v2";
import { PixelDreamRendererV3 } from "../src/components/pixel-dream-renderer-v3";
import { PixelDreamSideScroller } from "../src/components/pixel-dream-side-scroller";
import { allPixelDreamRegistryEntries, pixelDreamRegistryEntries, resolvePixelDreamEntryId } from "../src/game/dream-game-registry";
import type { PixelDreamGameSpec } from "../src/game/pixel-dream-game-spec";
import type { PixelDreamV2GameSpec } from "../src/game/pixel-dream-v2-spec";
import type { PixelDreamV3GameSpec } from "../src/game/pixel-dream-v3-runtime-types";

export default function PixelDreamPrototypeScreen() {
  const params = useLocalSearchParams<{ dream?: string; level?: string }>();
  const initialGameId = resolvePixelDreamEntryId(params.dream);
  const [selectedGameId, setSelectedGameId] = useState(initialGameId);
  const selectedEntry = allPixelDreamRegistryEntries.find((entry) => entry.id === selectedGameId) ?? pixelDreamRegistryEntries[0];
  const selectedBaseGame = selectedEntry.spec;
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
  const isV3 = selectedEntry.renderer === "v3";
  const selectedGameKey = selectedGame ? `${selectedGame.id}-${params.level ?? "start"}` : selectedEntry.id;
  const selectedDreamDescription = selectedEntry.description ?? "暂无梦境描述记录。";

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.screen}>
      <View style={styles.container}>
        <View style={styles.switcher}>
          {pixelDreamRegistryEntries.map((entry) => {
            const isSelected = entry.id === selectedEntry.id;
            return (
              <Pressable
                key={entry.id}
                style={[styles.switchButton, isSelected ? styles.switchButtonActive : null]}
                onPress={() => setSelectedGameId(entry.id)}
              >
                <Text style={[styles.switchText, isSelected ? styles.switchTextActive : null]}>{entry.label}</Text>
                {entry.quality === "excellent" ? <Text style={[styles.qualityBadge, isSelected ? styles.qualityBadgeActive : null]}>优</Text> : null}
              </Pressable>
            );
          })}
        </View>

        {isV3 ? (
          <PixelDreamRendererV3 key={selectedGameKey} spec={selectedGame as PixelDreamV3GameSpec} extension={selectedEntry.renderer === "v3" ? selectedEntry.extension : undefined} />
        ) : isV2 ? (
          <PixelDreamRendererV2 key={selectedGameKey} spec={selectedGame as PixelDreamV2GameSpec} extension={selectedEntry.renderer === "v2" ? selectedEntry.extension : undefined} />
        ) : (
          <PixelDreamSideScroller key={selectedGameKey} spec={selectedGame as PixelDreamGameSpec} />
        )}

        <View style={styles.descriptionBox}>
          <Text style={styles.descriptionTitle}>梦境描述</Text>
          <Text style={styles.descriptionText}>{selectedDreamDescription}</Text>
        </View>

        <View style={styles.specNote}>
          <Text style={styles.noteTitle}>{isV3 ? "PixelDream Renderer v3 lab" : isV2 ? "PixelDream Renderer v2" : "GameSpec v0"}</Text>
          <Text style={styles.noteText}>
            {isV3
              ? "Renderer v3 lab 当前用于验证 V2 导演纪律加 V3 底层能力：可走表面、遮挡 frame、连续动作、主体绑定特效、geometry anchors 和质量门。它仍是研发线，不替换 v2 稳定线。"
              : isV2
              ? "Renderer v2 负责稳定的移动、跳跃、互动、状态、场景切换和分层绘制；深海商场现在也走同一套试玩手感。"
              : "GameSpec v0 是早期固定播放器原型，只保留用来对比。"}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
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
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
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
  qualityBadge: {
    backgroundColor: "rgba(20, 184, 166, 0.16)",
    borderColor: "rgba(153, 246, 228, 0.55)",
    borderRadius: 4,
    borderWidth: 1,
    color: "#99f6e4",
    fontSize: 11,
    fontWeight: "900",
    lineHeight: 16,
    paddingHorizontal: 5,
  },
  qualityBadgeActive: {
    backgroundColor: "rgba(8, 18, 31, 0.18)",
    borderColor: "rgba(8, 18, 31, 0.22)",
    color: "#06121f",
  },
  descriptionBox: {
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    borderColor: "#1e3a5f",
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 18,
    padding: 14,
  },
  descriptionTitle: {
    color: "#e0f2fe",
    fontSize: 16,
    fontWeight: "800",
  },
  descriptionText: {
    color: "#cbd5e1",
    lineHeight: 22,
    marginTop: 8,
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
