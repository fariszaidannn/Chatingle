import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLUMN_WIDTH, colors } from "@/theme";

// A page of text or a list: full width on a phone, a column in the middle of a wide window.
export function Column({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.column}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  column: { flex: 1, width: "100%", maxWidth: COLUMN_WIDTH, alignSelf: "center" },
});
