import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { createDream } from "../src/api/client";

export default function RecordScreen() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [status, setStatus] = useState("准备就绪");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitTextDream() {
    const trimmedText = text.trim();
    if (!trimmedText) {
      setStatus("请先写下一段梦境描述。");
      return;
    }

    setIsSubmitting(true);
    setStatus("正在提交，并等待文本模型整理梦境...");
    try {
      const response = await createDream({ inputType: "text", text: trimmedText });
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
      <Pressable
        disabled={isSubmitting}
        style={[styles.button, isSubmitting ? styles.buttonDisabled : null]}
        onPress={submitTextDream}
      >
        <Text style={styles.buttonText}>{isSubmitting ? "提交中..." : "提交梦境"}</Text>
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
  status: {
    color: "#475569",
  },
});
