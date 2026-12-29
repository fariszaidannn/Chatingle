import type { ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";
import { colors } from "@/theme";

type Props = {
  label: string; // read by screen readers
  onPress: () => void;
  disabled?: boolean;
  plain?: boolean; // no circle until it is pointed at
  children: ReactNode;
};

export const ICON_BUTTON = 46;

// A round button with only an icon in it.
export function IconButton({ label, onPress, disabled, plain, children }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      // React Native Web adds "hovered", which the React Native types do not know.
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.button,
        !plain && styles.raised,
        (pressed || hovered) && !disabled && styles.pressed,
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: ICON_BUTTON,
    height: ICON_BUTTON,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: ICON_BUTTON / 2,
  },
  raised: { backgroundColor: colors.raised },
  pressed: { backgroundColor: colors.pressed },
});
