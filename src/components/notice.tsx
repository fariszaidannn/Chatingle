import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/theme";

// A short text from the app itself, in the middle of the messages.
export function Notice({ children }: { children: ReactNode }) {
  return (
    <View style={styles.box}>
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignSelf: "center",
    maxWidth: 640,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.raised,
  },
  text: { ...fonts.regular, fontSize: 14, lineHeight: 20, color: colors.muted, textAlign: "center" },
});
