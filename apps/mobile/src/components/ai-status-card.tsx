import { StyleSheet, Text, View } from "react-native";
import type { StyleProp, TextStyle } from "react-native";
import type { DreamAiStatus, DreamGenerationStatus } from "../../../../packages/shared/src/index";

interface AiStatusCardProps {
  aiStatus?: DreamAiStatus | null;
}

export function AiStatusCard({ aiStatus }: AiStatusCardProps) {
  if (!aiStatus) {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>模型状态</Text>
      <StatusRow label="文本模型" status={aiStatus.text} />
      <StatusRow label="关键帧图片" status={aiStatus.keyframes} />
      <StatusRow label="视频生成" status={aiStatus.video} />
    </View>
  );
}

function StatusRow({ label, status }: { label: string; status: DreamGenerationStatus }) {
  const tone = getTone(status.source);
  return (
    <View style={styles.row}>
      <View style={styles.rowHeader}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.badge, tone.badge]}>{formatSource(status.source)}</Text>
      </View>
      <Text style={styles.meta}>
        {status.provider ? formatProvider(status.provider) : "供应商未知"}
        {status.modelName ? ` · ${status.modelName}` : ""}
      </Text>
      {status.fallbackReason ? <Text style={styles.reason}>{status.fallbackReason}</Text> : null}
      {status.eventType ? <Text style={styles.eventType}>事件：{toEventLabel(status.eventType)}</Text> : null}
    </View>
  );
}

function formatSource(source: DreamGenerationStatus["source"]): string {
  switch (source) {
    case "real":
      return "真实";
    case "partial":
      return "部分真实";
    case "mixed":
      return "混合";
    case "mock":
      return "占位";
    case "none":
      return "等待";
  }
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

function getTone(source: DreamGenerationStatus["source"]): { badge: StyleProp<TextStyle> } {
  if (source === "real") {
    return { badge: styles.realBadge };
  }
  if (source === "partial" || source === "mixed") {
    return { badge: styles.warnBadge };
  }
  if (source === "mock") {
    return { badge: styles.mockBadge };
  }
  return { badge: styles.pendingBadge };
}

function toEventLabel(eventType: string): string {
  const labels: Record<string, string> = {
    real_text_generated: "真实文本已生成",
    real_text_generation_failed_fallback_mock: "真实文本失败，已回退占位",
    real_keyframes_generated: "真实关键帧已生成",
    real_keyframes_generation_failed_fallback_mock: "真实关键帧失败，已回退占位",
    real_video_generated: "真实视频已生成",
    real_video_generation_skipped_or_failed_fallback_mock: "真实视频跳过或失败，已回退占位",
    mock_video_generated: "占位视频已生成",
    record_created: "记录已创建",
    keyframes_ready_for_review: "关键帧可供确认",
    video_requested: "视频已请求",
    video_completed: "视频已完成",
    record_deleted: "记录已删除",
  };
  return labels[eventType] ?? eventType;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#f8fafc",
    borderColor: "#cbd5e1",
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    padding: 14,
  },
  title: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "800",
  },
  row: {
    backgroundColor: "#ffffff",
    borderColor: "#e2e8f0",
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
    padding: 12,
  },
  rowHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between",
  },
  label: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "800",
  },
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    fontSize: 11,
    fontWeight: "800",
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 3,
    textTransform: "uppercase",
  },
  realBadge: {
    backgroundColor: "#ecfdf5",
    borderColor: "#86efac",
    color: "#166534",
  },
  warnBadge: {
    backgroundColor: "#fff7ed",
    borderColor: "#fdba74",
    color: "#9a3412",
  },
  mockBadge: {
    backgroundColor: "#f1f5f9",
    borderColor: "#cbd5e1",
    color: "#475569",
  },
  pendingBadge: {
    backgroundColor: "#eff6ff",
    borderColor: "#93c5fd",
    color: "#1d4ed8",
  },
  meta: {
    color: "#475569",
    fontSize: 12,
  },
  reason: {
    color: "#9a3412",
    fontSize: 12,
    lineHeight: 18,
  },
  eventType: {
    color: "#94a3b8",
    fontSize: 11,
  },
});
