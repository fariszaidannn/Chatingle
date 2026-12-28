import { useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated from "react-native-reanimated";
import { colors, fonts, STROKE } from "@/theme";

type Props = { label: string; onPress: () => void; filled?: boolean; compact?: boolean };

export function PillButton({ label, onPress, filled = false, compact = false }: Props) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const dark = filled !== (hovered || pressed); // pointing at the button swaps its colours

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={styles.target}
    >
      <Animated.View
        style={[
          styles.pill,
          compact && styles.compact,
          dark && styles.dark,
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.label, compact && styles.compactLabel, dark && styles.darkLabel]}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: { borderRadius: 999 },
  pill: {
    minWidth: 160,
    minHeight: 50,
    paddingHorizontal: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.25,
    borderColor: colors.ink,
    borderRadius: 999,
    backgroundColor: colors.paper,
    transform: [{ scale: 1 }],
    transitionProperty: ["transform", "backgroundColor"],
    transitionDuration: "140ms",
    transitionTimingFunction: "ease-out",
  },
  compact: { minWidth: 0, minHeight: 44, paddingHorizontal: 18, borderWidth: STROKE },
  dark: { backgroundColor: colors.ink },
  pressed: { transform: [{ scale: 0.97 }] },
  label: { fontFamily: fonts.bold, fontSize: 21, color: colors.ink },
  compactLabel: { fontSize: 17 },
  darkLabel: { color: colors.paper },
});
