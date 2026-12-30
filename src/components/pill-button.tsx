import { useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated from "react-native-reanimated";
import { colors, fonts } from "@/theme";

type Props = {
  label: string;
  onPress: () => void;
  kind?: "main" | "quiet" | "danger";
  compact?: boolean;
  disabled?: boolean;
};

export function PillButton({ label, onPress, kind = "main", compact = false, disabled }: Props) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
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
          { backgroundColor: (hovered || pressed ? ACTIVE : FILL)[kind] },
          pressed && styles.pressed,
          disabled && styles.disabled,
        ]}
      >
        <Text
          style={[styles.label, compact && styles.compactLabel, kind === "quiet" && styles.quiet]}
        >
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const FILL = { main: colors.text, quiet: colors.raised, danger: colors.danger };
const ACTIVE = { main: "#ffffff", quiet: colors.pressed, danger: "#f6b5aa" };

const styles = StyleSheet.create({
  target: { borderRadius: 999 },
  pill: {
    minWidth: 200,
    minHeight: 54,
    paddingHorizontal: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    transform: [{ scale: 1 }],
    transitionProperty: ["transform", "backgroundColor"],
    transitionDuration: "140ms",
    transitionTimingFunction: "ease-out",
  },
  compact: { minWidth: 0, minHeight: 44, paddingHorizontal: 20 },
  pressed: { transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.6 },
  label: { ...fonts.medium, fontSize: 17, lineHeight: 22, color: colors.page },
  compactLabel: { fontSize: 15, lineHeight: 20 },
  quiet: { color: colors.text },
});
