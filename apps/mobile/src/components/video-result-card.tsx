import { Image, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import type { DreamVideoSummary } from "../../../../packages/shared/src/index";

interface VideoResultCardProps {
  video: DreamVideoSummary;
  title: string;
  note?: string;
}

export function VideoResultCard({ video, title, note }: VideoResultCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {video.videoUrl ? (
        Platform.OS === "web" ? (
          <video src={video.videoUrl} controls style={webVideoStyle} />
        ) : (
          <Pressable style={styles.openButton} onPress={() => void Linking.openURL(video.videoUrl ?? "")}>
            <Text style={styles.openText}>打开视频</Text>
          </Pressable>
        )
      ) : video.thumbnailUrl ? (
        <Image source={{ uri: video.thumbnailUrl }} style={styles.image} />
      ) : null}
      <Text style={styles.caption}>
        状态：{toVideoStatusLabel(video.status)}
        {video.durationSeconds ? ` · ${video.durationSeconds} 秒` : ""}
        {video.provider ? ` · ${formatProvider(video.provider)}` : ""}
      </Text>
      {video.videoUrl ? <Text style={styles.url}>{video.videoUrl}</Text> : null}
      {video.errorMessage ? <Text style={styles.error}>{video.errorMessage}</Text> : null}
      {note ? <Text style={styles.note}>{note}</Text> : null}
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

const webVideoStyle = {
  aspectRatio: "16 / 9",
  borderRadius: 14,
  marginTop: 12,
  width: "100%",
} as const;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#f8fafc",
    borderColor: "#cbd5e1",
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
    marginTop: 8,
    overflow: "hidden",
    padding: 12,
  },
  title: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "800",
  },
  caption: {
    color: "#334155",
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 22,
  },
  error: {
    color: "#b91c1c",
    lineHeight: 20,
  },
  image: {
    aspectRatio: 16 / 9,
    borderRadius: 14,
    marginTop: 12,
    width: "100%",
  },
  note: {
    color: "#64748b",
    fontSize: 13,
    lineHeight: 20,
  },
  openButton: {
    alignSelf: "flex-start",
    backgroundColor: "#0f766e",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  openText: {
    color: "#ffffff",
    fontWeight: "800",
  },
  url: {
    color: "#64748b",
    fontSize: 12,
    lineHeight: 18,
  },
});
