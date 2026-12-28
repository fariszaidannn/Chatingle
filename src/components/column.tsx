import type { ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLUMN_WIDTH, colors, STROKE } from "@/theme";

// The list and the chat: full width on a phone, one framed column in a wide window.
export function Column({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={[styles.column, width > COLUMN_WIDTH && styles.framed]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  column: { flex: 1, width: "100%", maxWidth: COLUMN_WIDTH, alignSelf: "center" },
  framed: { borderLeftWidth: STROKE, borderRightWidth: STROKE, borderColor: colors.ink },
});
