import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: "white" } }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="universities" options={{ title: "Universities" }} />
      <Stack.Screen name="chat" options={{ title: "Bursa Uludag" }} />
    </Stack>
  );
}
