import { Link, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { DreamKeyframeListResponse, DreamVideoSummary } from "../../../../packages/shared/src/index";
import {
  completeQuickDreamFlow,
  getKeyframes,
  getLatestVideo,
  regenerateKeyframe,
  requestKeyframes,
  requestVideo,
  selectKeyframe,
} from "../../src/api/client";
import { AiStatusCard } from "../../src/components/ai-status-card";
import { VideoResultCard } from "../../src/components/video-result-card";

export default function KeyframeReviewScreen() {
  const { dreamId } = useLocalSearchParams<{ dreamId: string }>();
  const [keyframes, setKeyframes] = useState<DreamKeyframeListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [isCompletingFlow, setIsCompletingFlow] = useState(false);
  const [selectingFrameId, setSelectingFrameId] = useState<string | null>(null);
  const [regeneratingFrameType, setRegeneratingFrameType] = useState<string | null>(null);
  const [latestVideo, setLatestVideo] = useState<DreamVideoSummary | null>(null);

  const loadKeyframes = useCallback(async () => {
    if (!dreamId) {
      return;
    }

    setError(null);
    try {
      const [loadedKeyframes, loadedVideo] = await Promise.all([getKeyframes(dreamId), getLatestVideo(dreamId)]);
      setKeyframes(loadedKeyframes);
      setLatestVideo(loadedVideo.video);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "加载关键帧失败。");
    }
  }, [dreamId]);

  useEffect(() => {
    void loadKeyframes();
  }, [loadKeyframes]);

  async function generateFrames() {
    if (!dreamId || isGenerating) {
      return;
    }

    setIsGenerating(true);
    setError(null);
    try {
      await requestKeyframes(dreamId);
      await loadKeyframes();
    } catch (generateError) {
      setError(generateError instanceof Error ? generateError.message : "生成关键帧失败。");
    } finally {
      setIsGenerating(false);
    }
  }

  async function generateVideo() {
    if (!dreamId || isGeneratingVideo || !keyframes?.canGenerateVideo) {
      return;
    }

    const confirmed = await confirmStandardVideoGeneration();
    if (!confirmed) {
      return;
    }

    setIsGeneratingVideo(true);
    setError(null);
    try {
      const result = await requestVideo(dreamId);
      setLatestVideo(result.video);
      await loadKeyframes();
    } catch (videoError) {
      setError(videoError instanceof Error ? videoError.message : "标准生成视频失败。");
    } finally {
      setIsGeneratingVideo(false);
    }
  }

  async function completeFlow() {
    if (!dreamId || isCompletingFlow) {
      return;
    }

    setIsCompletingFlow(true);
    setError(null);
    try {
      const result = await completeQuickDreamFlow(dreamId);
      setKeyframes({
        groups: result.groups,
        canGenerateVideo: result.canGenerateVideo,
        aiStatus: result.aiStatus,
      });
      setLatestVideo(result.latestVideo);
    } catch (flowError) {
      setError(flowError instanceof Error ? flowError.message : "一键完成演示失败。");
    } finally {
      setIsCompletingFlow(false);
    }
  }

  async function confirmFrame(keyframeId: string) {
    if (!dreamId || selectingFrameId) {
      return;
    }

    setSelectingFrameId(keyframeId);
    setError(null);
    try {
      setKeyframes(await selectKeyframe(dreamId, keyframeId));
    } catch (selectError) {
      setError(selectError instanceof Error ? selectError.message : "确认关键帧失败。");
    } finally {
      setSelectingFrameId(null);
    }
  }

  async function regenerateFrame(frameType: string) {
    if (!dreamId || regeneratingFrameType) {
      return;
    }

    setRegeneratingFrameType(frameType);
    setError(null);
    try {
      setKeyframes(await regenerateKeyframe(dreamId, frameType));
    } catch (regenerateError) {
      setError(regenerateError instanceof Error ? regenerateError.message : "重生成关键帧失败。");
    } finally {
      setRegeneratingFrameType(null);
    }
  }

  const groups = keyframes?.groups ?? [];

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.eyebrow}>梦境三幕分镜</Text>
      <Text style={styles.title}>确认开场、转折和结尾</Text>
      <Text style={styles.body}>
        先确认故事如何被拆成开场、转折、结尾三张关键帧。图片可能来自真实模型或本地占位图，但下面的画面说明和提示词会作为后续出图、重生成和视频生成的基础。
      </Text>
      {latestVideo ? (
        <Text style={styles.readyBanner}>占位视频已生成。这是当前演示的本地结果。</Text>
      ) : keyframes?.canGenerateVideo ? (
        <Text style={styles.readyBanner}>三张关键帧已确认。下一步可以生成占位视频结果。</Text>
      ) : (
        <Text style={styles.pendingBanner}>请确认开场、转折和结尾三张关键帧，解锁下一步。</Text>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <AiStatusCard aiStatus={keyframes?.aiStatus} />

      <View style={styles.actions}>
        <Pressable
          disabled={isCompletingFlow}
          style={[styles.primaryButton, isCompletingFlow ? styles.buttonDisabled : null]}
          onPress={completeFlow}
        >
          <Text style={styles.primaryText}>{isCompletingFlow ? "处理中..." : "一键完成演示"}</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => void loadKeyframes()}>
          <Text style={styles.secondaryText}>刷新</Text>
        </Pressable>
        <Link href={`/dreams/${dreamId}`} asChild>
          <Pressable style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>返回梦境</Text>
          </Pressable>
        </Link>
        <Pressable
          disabled={isGenerating}
          style={[styles.secondaryButton, isGenerating ? styles.buttonDisabled : null]}
          onPress={generateFrames}
        >
          <Text style={styles.secondaryText}>{isGenerating ? "生成中..." : "生成关键帧"}</Text>
        </Pressable>
        {keyframes?.canGenerateVideo ? (
          <Pressable
            disabled={isGeneratingVideo}
            style={[styles.warningButton, isGeneratingVideo ? styles.buttonDisabled : null]}
            onPress={generateVideo}
          >
            <Text style={styles.warningText}>{isGeneratingVideo ? "创建视频中..." : "标准生成视频"}</Text>
          </Pressable>
        ) : null}
      </View>

      {latestVideo ? (
        <View style={styles.videoCard}>
          <VideoResultCard
            video={latestVideo}
            title={latestVideo.videoUrl ? "最新真实视频" : "最新占位视频"}
            note={latestVideo.videoUrl ? "真实 Veo 结果已保存到本地，并通过 API 提供播放。" : undefined}
          />
          <Text style={styles.cardLabel}>最新占位视频</Text>
          {latestVideo.thumbnailUrl ? <Image source={{ uri: latestVideo.thumbnailUrl }} style={styles.image} /> : null}
          <Text style={styles.caption}>
            状态：{toVideoStatusLabel(latestVideo.status)}
            {latestVideo.durationSeconds ? ` · ${latestVideo.durationSeconds} 秒` : ""}
            {latestVideo.provider ? ` · ${formatProvider(latestVideo.provider)}` : ""}
          </Text>
          <Text style={styles.note}>
            这个占位结果说明视频步骤已经解锁并写入本地记录。真实视频播放后续再接入。
          </Text>
        </View>
      ) : null}

      {groups.length ? (
        groups.map((group) => (
          <View key={group.frameType} style={styles.card}>
            <View style={styles.groupHeader}>
              <View style={styles.groupTitleBlock}>
                <Text style={styles.cardLabel}>{toFrameLabel(group.frameType)}</Text>
                <Text style={styles.storylineBadge}>{toFrameRole(group.frameType)}</Text>
              </View>
              <Pressable
                disabled={regeneratingFrameType === group.frameType}
                style={styles.regenerateButton}
                onPress={() => void regenerateFrame(group.frameType)}
              >
                <Text style={styles.regenerateText}>
                  {regeneratingFrameType === group.frameType ? "重生成中..." : "重生成这一帧"}
                </Text>
              </Pressable>
            </View>

            {group.frames.map((frame) => (
              <View key={frame.id} style={styles.frameVersionCard}>
                <Text style={styles.versionLabel}>
                  版本 {frame.version}
                  {frame.isSelected ? " · 当前确认版本" : ""}
                </Text>
                {frame.imageUrl ? <Image source={{ uri: frame.imageUrl }} style={styles.image} /> : null}
                <Text style={styles.caption}>{frame.caption ?? "暂无说明。"}</Text>
                <View style={styles.fieldBlock}>
                  <Text style={styles.fieldLabel}>画面说明</Text>
                  <Text style={styles.fieldText}>{frame.visualNotes ?? "暂无画面说明。"}</Text>
                </View>
                <View style={styles.fieldBlock}>
                  <Text style={styles.fieldLabel}>图片生成提示词</Text>
                  <Text style={styles.promptText}>{frame.prompt ?? "暂无图片提示词。"}</Text>
                </View>
                <View style={styles.cardFooter}>
                  <Text style={[styles.status, frame.isSelected ? styles.selectedStatus : null]}>
                    {frame.isSelected ? "已选中" : toKeyframeStatusLabel(frame.status)}
                    {frame.provider ? ` · ${formatProvider(frame.provider)}` : ""}
                  </Text>
                  <Pressable
                    disabled={selectingFrameId === frame.id}
                    style={[styles.confirmButton, frame.isSelected ? styles.confirmedButton : null]}
                    onPress={() => void confirmFrame(frame.id)}
                  >
                    <Text style={[styles.confirmText, frame.isSelected ? styles.confirmedText : null]}>
                      {selectingFrameId === frame.id ? "确认中..." : frame.isSelected ? "已确认" : "确认这一帧"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        ))
      ) : (
        <Text style={styles.empty}>还没有关键帧。请先生成关键帧继续演示。</Text>
      )}

      <Text style={styles.note}>
        视频生成会保持锁定，直到开场、转折、结尾各确认一张关键帧。
      </Text>
    </ScrollView>
  );
}

function toFrameLabel(frameType: string): string {
  const labels: Record<string, string> = {
    start: "开场关键帧",
    middle: "转折关键帧",
    end: "结尾关键帧",
  };
  return labels[frameType] ?? frameType;
}

function toFrameRole(frameType: string): string {
  const roles: Record<string, string> = {
    start: "建立场景 / 主体 / 氛围",
    middle: "冲突变化 / 奇异画面 / 情绪升级",
    end: "最终画面 / 情绪落点 / 醒前余韵",
  };
  return roles[frameType] ?? "梦境故事节点";
}

async function confirmStandardVideoGeneration(): Promise<boolean> {
  const message = "标准生成会按当前 API 配置执行；如果真实 Veo 已开启，可能等待较久并调用外部视频服务。快速演示请使用“一键完成演示”。";
  if (Platform.OS === "web") {
    const confirm = (globalThis as { confirm?: (message?: string) => boolean }).confirm;
    return confirm ? confirm(message) : false;
  }

  return await new Promise<boolean>((resolve) => {
    Alert.alert(
      "确认标准生成",
      message,
      [
        { text: "取消", style: "cancel", onPress: () => resolve(false) },
        { text: "继续", style: "destructive", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

function formatProvider(provider: string): string {
  const labels: Record<string, string> = {
    mock: "本地占位",
    openai: "OpenAI 兼容",
    "openai-compatible": "OpenAI 兼容",
    gemini: "Gemini 兼容",
    veo: "Veo",
  };
  return labels[provider] ?? provider;
}

function toVideoStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    queued: "排队中",
    running: "生成中",
    succeeded: "已完成",
    failed: "失败",
    canceled: "已取消",
  };
  return labels[status] ?? status;
}

function toKeyframeStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    ready: "已生成",
    selected: "已选中",
    failed: "失败",
  };
  return labels[status] ?? status;
}

const styles = StyleSheet.create({
  screen: {
    padding: 24,
    gap: 14,
  },
  eyebrow: {
    color: "#0f766e",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    color: "#111827",
    fontSize: 30,
    fontWeight: "800",
  },
  body: {
    color: "#475569",
    lineHeight: 22,
  },
  readyBanner: {
    backgroundColor: "#ecfdf5",
    borderColor: "#99f6e4",
    borderRadius: 14,
    borderWidth: 1,
    color: "#0f766e",
    fontWeight: "800",
    lineHeight: 20,
    padding: 12,
  },
  pendingBanner: {
    backgroundColor: "#fff7ed",
    borderColor: "#fed7aa",
    borderRadius: 14,
    borderWidth: 1,
    color: "#9a3412",
    fontWeight: "800",
    lineHeight: 20,
    padding: 12,
  },
  error: {
    color: "#b91c1c",
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginVertical: 6,
  },
  primaryButton: {
    backgroundColor: "#0f766e",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  primaryText: {
    color: "#ffffff",
    fontWeight: "800",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  secondaryButton: {
    borderColor: "#0f766e",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  secondaryText: {
    color: "#0f766e",
    fontWeight: "800",
  },
  warningButton: {
    borderColor: "#f97316",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  warningText: {
    color: "#c2410c",
    fontWeight: "800",
  },
  card: {
    backgroundColor: "#ffffff",
    borderColor: "#e2e8f0",
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  groupHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "space-between",
    paddingBottom: 10,
  },
  groupTitleBlock: {
    flexShrink: 1,
  },
  regenerateButton: {
    borderColor: "#f97316",
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 16,
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  regenerateText: {
    color: "#c2410c",
    fontSize: 12,
    fontWeight: "800",
  },
  frameVersionCard: {
    borderTopColor: "#e2e8f0",
    borderTopWidth: 1,
    paddingTop: 10,
  },
  versionLabel: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "800",
    paddingHorizontal: 16,
    textTransform: "uppercase",
  },
  videoCard: {
    backgroundColor: "#f8fafc",
    borderColor: "#cbd5e1",
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardLabel: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "800",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  storylineBadge: {
    color: "#0f766e",
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 20,
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  image: {
    aspectRatio: 16 / 9,
    marginTop: 12,
    width: "100%",
  },
  caption: {
    color: "#334155",
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 22,
    padding: 16,
  },
  fieldBlock: {
    backgroundColor: "#f8fafc",
    borderColor: "#e2e8f0",
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    marginHorizontal: 16,
    padding: 12,
  },
  fieldLabel: {
    color: "#0f766e",
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  fieldText: {
    color: "#334155",
    fontSize: 14,
    lineHeight: 21,
  },
  promptText: {
    color: "#475569",
    fontFamily: "Courier New",
    fontSize: 12,
    lineHeight: 18,
  },
  cardFooter: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "space-between",
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  status: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  selectedStatus: {
    color: "#0f766e",
  },
  confirmButton: {
    borderColor: "#0f766e",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  confirmedButton: {
    backgroundColor: "#0f766e",
  },
  confirmText: {
    color: "#0f766e",
    fontSize: 12,
    fontWeight: "800",
  },
  confirmedText: {
    color: "#ffffff",
  },
  empty: {
    color: "#64748b",
  },
  note: {
    color: "#64748b",
    fontSize: 13,
    lineHeight: 20,
  },
});
