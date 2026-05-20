import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { createDream, createQuickDreamFlow } from "../src/api/client";

const sampleDreams = [
  "梦见走在乡村道路上，路边有一棵树，树叶变成小鸟飞走了，最后天空像湖水一样安静。",
  "我在夜里的火车站等车，站台慢慢变成河流，银色的鱼从灯光里游过。",
  "梦里我推开一扇蓝色的门，门后是漂浮的教室，黑板上的字变成星星散开。",
];

export default function RecordScreen() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [status, setStatus] = useState("准备就绪");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitTextDream(mode: "quick" | "standard") {
    const trimmedText = text.trim();
    if (!trimmedText) {
      setStatus("请先写下一段梦境描述。");
      return;
    }

    setIsSubmitting(true);
    setStatus(mode === "quick" ? "正在快速生成完整演示..." : "正在提交，并等待文本模型整理梦境...");
    try {
      const response =
        mode === "quick"
          ? await createQuickDreamFlow({ inputType: "text", text: trimmedText })
          : await createDream({ inputType: "text", text: trimmedText });
      setStatus("梦境已保存，正在打开详情页...");
      setText("");
      router.push(`/dreams/${response.dream.id}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "提交梦境失败。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>记录梦境</Text>
      <TextInput
        multiline
        placeholder="例如：梦见走在乡村道路上，路边有一棵树，树叶变成小鸟飞走了..."
        style={styles.input}
        value={text}
        onChangeText={setText}
      />
      <View style={styles.sampleBlock}>
        <Text style={styles.sampleTitle}>快速样例</Text>
        <View style={styles.sampleRow}>
          {sampleDreams.map((sample, index) => (
            <Pressable
              key={sample}
              disabled={isSubmitting}
              style={[styles.sampleButton, isSubmitting ? styles.buttonDisabled : null]}
              onPress={() => {
                setText(sample);
                setStatus(`已填入样例 ${index + 1}，可以直接生成。`);
              }}
            >
              <Text style={styles.sampleText}>样例 {index + 1}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Pressable
        disabled={isSubmitting}
        style={[styles.button, isSubmitting ? styles.buttonDisabled : null]}
        onPress={() => void submitTextDream("quick")}
      >
        <Text style={styles.buttonText}>{isSubmitting ? "生成中..." : "快速生成完整演示"}</Text>
      </Pressable>
      <Pressable
        disabled={isSubmitting}
        style={[styles.secondaryButton, isSubmitting ? styles.buttonDisabled : null]}
        onPress={() => void submitTextDream("standard")}
      >
        <Text style={styles.secondaryText}>只整理文本</Text>
      </Pressable>
      <Text style={styles.status}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 24,
    gap: 16,
  },
  title: {
    color: "#111827",
    fontSize: 28,
    fontWeight: "700",
  },
  input: {
    backgroundColor: "#ffffff",
    borderColor: "#cbd5e1",
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 180,
    padding: 14,
    textAlignVertical: "top",
  },
  sampleBlock: {
    gap: 8,
  },
  sampleTitle: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "700",
  },
  sampleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  sampleButton: {
    borderColor: "#cbd5e1",
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  sampleText: {
    color: "#334155",
    fontWeight: "700",
  },
  button: {
    alignItems: "center",
    backgroundColor: "#0f766e",
    borderRadius: 8,
    padding: 14,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  secondaryButton: {
    alignItems: "center",
    borderColor: "#0f766e",
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
  },
  secondaryText: {
    color: "#0f766e",
    fontWeight: "700",
  },
  status: {
    color: "#475569",
  },
});
