import { Link } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import type { DreamSummary } from "../../../../packages/shared/src/index";
import { listDreams } from "../../src/api/client";

export default function DreamListScreen() {
  const [dreams, setDreams] = useState<DreamSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadDreams = useCallback(async () => {
    setIsRefreshing(true);
    setError(null);
    try {
      const response = await listDreams();
      setDreams(response.items);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "加载梦境失败。");
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDreams();
  }, [loadDreams]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>梦境库</Text>
        <Pressable style={styles.refreshButton} onPress={() => void loadDreams()}>
          <Text style={styles.refreshText}>刷新</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={dreams}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>还没有梦境记录。</Text>}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={loadDreams} />}
        renderItem={({ item }) => (
          <Link href={`/dreams/${item.id}`} asChild>
            <Pressable style={styles.row}>
              <Text style={styles.rowTitle}>{item.title ?? "未命名梦境"}</Text>
              <Text style={styles.rowSummary}>{item.summary ?? "暂无摘要。"}</Text>
              <View style={styles.rowFooter}>
                <Text style={styles.rowMeta}>{toStatusLabel(item.status)}</Text>
                <View style={styles.tagRow}>
                  {[...item.emotionTags, ...item.sceneTags].slice(0, 3).map((tag) => (
                    <Text key={tag} style={styles.tag}>
                      {tag}
                    </Text>
                  ))}
                </View>
              </View>
            </Pressable>
          </Link>
        )}
      />
    </View>
  );
}

function toStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    draft: "草稿",
    audio_uploaded: "音频已上传",
    transcribing: "转写中",
    structuring: "整理梦境中",
    text_ready: "文本已生成",
    cover_generating: "封面生成中",
    record_ready: "记录已就绪",
    keyframes_generating: "关键帧生成中",
    awaiting_keyframe_review: "等待确认关键帧",
    video_generating: "视频生成中",
    completed: "已完成",
    failed: "失败",
    deleted: "已删除",
  };
  return labels[status] ?? status;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 24,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: {
    color: "#111827",
    fontSize: 28,
    fontWeight: "700",
  },
  refreshButton: {
    borderColor: "#0f766e",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  refreshText: {
    color: "#0f766e",
    fontWeight: "700",
  },
  error: {
    color: "#b91c1c",
    marginBottom: 12,
  },
  empty: {
    color: "#64748b",
  },
  row: {
    backgroundColor: "#ffffff",
    borderColor: "#e2e8f0",
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 10,
    padding: 14,
  },
  rowFooter: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "space-between",
    marginTop: 12,
  },
  rowTitle: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "700",
  },
  rowSummary: {
    color: "#475569",
    lineHeight: 20,
    marginTop: 6,
  },
  rowMeta: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  tag: {
    backgroundColor: "#ecfdf5",
    borderColor: "#99f6e4",
    borderRadius: 999,
    borderWidth: 1,
    color: "#0f766e",
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
});
