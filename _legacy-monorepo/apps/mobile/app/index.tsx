import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>梦境记录</Text>
        <Text style={styles.subtitle}>趁梦还没有散掉，把它留下来。</Text>
      </View>

      <Link href="/record" asChild>
        <Pressable style={styles.primaryButton}>
          <Text style={styles.primaryText}>记录一个梦</Text>
        </Pressable>
      </Link>

      <Link href="/dreams" asChild>
        <Pressable style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>打开梦境库</Text>
        </Pressable>
      </Link>

      <Link href="/pixel-dream" asChild>
        <Pressable style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>试玩像素梦境</Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    color: "#111827",
    fontSize: 34,
    fontWeight: "700",
  },
  subtitle: {
    color: "#475569",
    fontSize: 16,
    marginTop: 8,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: "#0f766e",
    borderRadius: 8,
    padding: 16,
  },
  primaryText: {
    color: "#f8fafc",
    fontSize: 18,
    fontWeight: "700",
  },
  secondaryButton: {
    alignItems: "center",
    borderColor: "#cbd5e1",
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  secondaryText: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "600",
  },
});
