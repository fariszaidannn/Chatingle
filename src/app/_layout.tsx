import "@/global.css";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AccountProvider } from "@/hooks/use-account";
import { colors, hasSanFrancisco } from "@/theme";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Apple devices do not download Inter, because they never show it.
  const [loaded, error] = useFonts(hasSanFrancisco ? {} : { Inter_400Regular, Inter_500Medium });
  const ready = loaded || error !== null; // without the font the app still opens

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView>
      <StatusBar style="light" />
      <AccountProvider>
        <Stack
          screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.page } }}
        />
      </AccountProvider>
    </GestureHandlerRootView>
  );
}
