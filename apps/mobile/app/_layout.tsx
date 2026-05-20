import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#111827" },
        headerTintColor: "#f9fafb",
        headerTitleStyle: { fontWeight: "600" },
        contentStyle: { backgroundColor: "#f8fafc" },
      }}
    >
      <Stack.Screen name="index" options={{ title: "梦境记录" }} />
      <Stack.Screen name="record" options={{ title: "记录梦境" }} />
      <Stack.Screen name="dreams/index" options={{ title: "梦境库" }} />
      <Stack.Screen name="dreams/[id]" options={{ title: "梦境详情" }} />
      <Stack.Screen name="keyframes/[dreamId]" options={{ title: "三幕分镜" }} />
      <Stack.Screen name="pixel-dream" options={{ title: "像素梦境试玩" }} />
    </Stack>
  );
}
