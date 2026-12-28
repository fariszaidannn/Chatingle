import { useIsFocused } from "expo-router";
import { useEffect } from "react";
import { Platform } from "react-native";

// Sets the browser tab's title. Earlier screens stay open underneath,
// so only the one in front may write it.
export function usePageTitle(title: string) {
  const focused = useIsFocused();

  useEffect(() => {
    if (Platform.OS === "web" && focused) document.title = title;
  }, [focused, title]);
}
