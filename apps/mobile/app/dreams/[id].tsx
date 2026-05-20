import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { DreamDetailResponse, DreamStatusResponse } from "../../../../packages/shared/src/index";
import { AiStatusCard } from "../../src/components/ai-status-card";
import { VideoResultCard } from "../../src/components/video-result-card";
import { completeQuickDreamFlow, deleteDream, getDream, getDreamStatus, requestKeyframes } from "../../src/api/client";

export default function DreamDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [detail, setDetail] = useState<DreamDetailResponse | null>(null);
  const [status, setStatus] = useState<DreamStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isGeneratingKeyframes, setIsGeneratingKeyframes] = useState(false);
  const [isCompletingFlow, setIsCompletingFlow] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!id) {
      return;
    }

    setError(null);
    try {
      const [dreamDetail, dreamStatus] = await Promise.all([getDream(id), getDreamStatus(id)]);
      setDetail(dreamDetail);
      setStatus(dreamStatus);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "加载梦境失败。");
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    if (!id) {
      return;
    }

    const intervalId = setInterval(() => {
      void getDreamStatus(id)
        .then(setStatus)
        .catch((pollError) => {
          setError(pollError instanceof Error ? pollError.message : "刷新状态失败。");
        });
    }, 5000);

    return () => clearInterval(intervalId);
  }, [id]);

  async function removeDream() {
    if (!id || isDeleting) {
      return;
    }

    setIsDeleting(true);
    setError(null);
    try {
      await deleteDream(id);
      router.replace("/dreams");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "删除梦境失败。");
    } finally {
      setIsDeleting(false);
    }
  }

  async function generateKeyframes() {
    if (!id || isGeneratingKeyframes) {
      return;
    }

    setIsGeneratingKeyframes(true);
    setError(null);
    try {
      await requestKeyframes(id);
      router.push(`/keyframes/${id}`);
    } catch (keyframeError) {
      setError(keyframeError instanceof Error ? keyframeError.message : "生成关键帧失败。");
    } finally {
      setIsGeneratingKeyframes(false);
    }
  }

  async function completeFlow() {
    if (!id || isCompletingFlow) {
      return;
    }

    setIsCompletingFlow(true);
    setError(null);
    try {
      await completeQuickDreamFlow(id);
      await loadDetail();
    } catch (flowError) {
      setError(flowError instanceof Error ? flowError.message : "一键完成演示失败。");
    } finally {
      setIsCompletingFlow(false);
    }
  }

  if (!detail) {
    return (
      <View style={styles.screen}>
        <Text>{error ?? "正在加载梦境..."}</Text>
      </View>
    );
  }

  const hasLatestVideo = Boolean(detail.latestVideo);

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.title}>{detail.dream.title ?? "未命名梦境"}</Text>
      <Text style={styles.status}>{status?.displayStatus ?? detail.dream.status}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <AiStatusCard aiStatus={detail.aiStatus} />

      <View style={styles.actions}>
        <Pressable
          disabled={isCompletingFlow}
          style={[styles.primaryActionButton, isCompletingFlow ? styles.buttonDisabled : null]}
          onPress={completeFlow}
        >
          <Text style={styles.primaryActionText}>
            {isCompletingFlow ? "处理中..." : hasLatestVideo ? "补齐演示结果" : "一键完成演示"}
          </Text>
        </Pressable>
        <Pressable style={styles.actionButton} onPress={() => void loadDetail()}>
          <Text style={styles.actionText}>刷新</Text>
        </Pressable>
        <Link href="/dreams" asChild>
          <Pressable style={styles.actionButton}>
            <Text style={styles.actionText}>梦境库</Text>
          </Pressable>
        </Link>
        <Pressable
          disabled={isGeneratingKeyframes}
          style={[styles.actionButton, isGeneratingKeyframes ? styles.buttonDisabled : null]}
          onPress={generateKeyframes}
        >
          <Text style={styles.actionText}>
            {isGeneratingKeyframes ? "生成中..." : "逐步查看关键帧"}
          </Text>
        </Pressable>
        {hasLatestVideo ? (
          <Link href={`/keyframes/${id}`} asChild>
            <Pressable style={styles.actionButton}>
              <Text style={styles.actionText}>查看关键帧</Text>
            </Pressable>
          </Link>
        ) : null}
        <Pressable style={styles.deleteButton} onPress={removeDream}>
          <Text style={styles.deleteText}>{isDeleting ? "删除中..." : "删除"}</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>演示结果</Text>
      {detail.latestVideo ? (
        <>
          <VideoResultCard
            video={detail.latestVideo}
            title={detail.latestVideo.videoUrl ? "真实视频结果" : "占位视频结果"}
          />
          <Text style={styles.body}>
            状态：{toVideoStatusLabel(detail.latestVideo.status)}
            {detail.latestVideo.durationSeconds ? ` · ${detail.latestVideo.durationSeconds} 秒` : ""}
            {detail.latestVideo.provider ? ` · ${formatProvider(detail.latestVideo.provider)}` : ""}
          </Text>
        </>
      ) : (
        <Text style={styles.body}>还没有视频结果。使用“一键完成演示”会自动生成关键帧并补齐本地占位视频。</Text>
      )}

      <Text style={styles.sectionTitle}>原始记录</Text>
      <Text style={styles.body}>{detail.dream.editedTranscript ?? detail.dream.rawTranscript ?? "暂无文本。"}</Text>

      <Text style={styles.sectionTitle}>摘要</Text>
      <Text style={styles.body}>{detail.dream.summary ?? "暂无摘要。"}</Text>

      <Text style={styles.sectionTitle}>生成叙事</Text>
      <Text style={styles.body}>{detail.dream.fullNarrative ?? "暂无叙事。"}</Text>

      <Text style={styles.sectionTitle}>梦境分析</Text>
      <Text style={styles.body}>{detail.dream.analysisText ?? "暂无分析。"}</Text>

      <Text style={styles.sectionTitle}>标签</Text>
      <TagGroup label="情绪" tags={detail.dream.emotionTags} />
      <TagGroup label="场景" tags={detail.dream.sceneTags} />
      <TagGroup label="象征" tags={detail.dream.symbolTags} />

      <Text style={styles.sectionTitle}>运行中的任务</Text>
      <Text style={styles.body}>
        {status?.activeJobs.length
          ? status.activeJobs.map((job) => `${toJobTypeLabel(job.jobType)}：${toJobStatusLabel(job.status)}`).join("\n")
          : "暂无运行中的任务。"}
      </Text>

      <Text style={styles.sectionTitle}>可用操作</Text>
      <Text style={styles.body}>
        {status?.availableActions.length ? status.availableActions.map(toActionLabel).join("，") : "暂无可用操作。"}
      </Text>
    </ScrollView>
  );
}

function TagGroup({ label, tags }: { label: string; tags: string[] }) {
  return (
    <View style={styles.tagGroup}>
      <Text style={styles.tagLabel}>{label}</Text>
      <View style={styles.tagRow}>
        {tags.length ? (
          tags.map((tag) => (
            <Text key={`${label}-${tag}`} style={styles.tag}>
              {tag}
            </Text>
          ))
        ) : (
          <Text style={styles.emptyTags}>暂无标签。</Text>
        )}
      </View>
    </View>
  );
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

function toJobStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    queued: "排队中",
    running: "运行中",
    succeeded: "已完成",
    failed: "失败",
    canceled: "已取消",
  };
  return labels[status] ?? status;
}

function toJobTypeLabel(jobType: string): string {
  const labels: Record<string, string> = {
    audio_transcription: "语音转写",
    dream_structuring: "梦境整理",
    dream_text_generation: "文本生成",
    cover_image_generation: "封面图生成",
    keyframe_prompt_generation: "关键帧提示词",
    keyframe_image_generation: "关键帧图片",
    keyframe_validation: "关键帧确认",
    video_prompt_generation: "视频提示词",
    video_generation: "视频生成",
    video_polling: "视频状态轮询",
  };
  return labels[jobType] ?? jobType;
}

function toActionLabel(action: string): string {
  const labels: Record<string, string> = {
    edit_text: "编辑文本",
    regenerate_cover: "重新生成封面",
    generate_keyframes: "生成关键帧",
    regenerate_keyframe: "重生成关键帧",
    select_keyframe: "确认关键帧",
    generate_video: "生成视频",
    play_video: "播放视频",
    retry: "重试",
    delete: "删除",
  };
  return labels[action] ?? action;
}

const styles = StyleSheet.create({
  screen: {
    padding: 24,
  },
  title: {
    color: "#111827",
    fontSize: 28,
    fontWeight: "700",
  },
  status: {
    color: "#0f766e",
    marginTop: 6,
  },
  error: {
    color: "#b91c1c",
    marginTop: 12,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 18,
  },
  actionButton: {
    borderColor: "#0f766e",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionText: {
    color: "#0f766e",
    fontWeight: "700",
  },
  primaryActionButton: {
    backgroundColor: "#0f766e",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  primaryActionText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  deleteButton: {
    borderColor: "#b91c1c",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  deleteText: {
    color: "#b91c1c",
    fontWeight: "700",
  },
  sectionTitle: {
    color: "#334155",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 24,
  },
  body: {
    color: "#334155",
    lineHeight: 22,
    marginTop: 8,
  },
  tagGroup: {
    marginTop: 10,
  },
  tagLabel: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    backgroundColor: "#ecfdf5",
    borderColor: "#99f6e4",
    borderRadius: 999,
    borderWidth: 1,
    color: "#0f766e",
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  emptyTags: {
    color: "#94a3b8",
  },
});
