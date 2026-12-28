import type { ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";
import { colors } from "@/theme";

type Props = {
  label: string; // read by screen readers
  onPress: () => void;
  width: number;
  disabled?: boolean;
  filled?: boolean;
  children: ReactNode;
};

// One of the square areas that the ruled lines cut out of the header and the message bar.
export function CellButton({ label, onPress, width, disabled, filled, children }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.cell,
        { width },
        pressed && styles.pressed,
        filled && styles.filled,
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cell: {
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    outlineOffset: -6, // keeps the focus ring inside the lines
  },
  pressed: { backgroundColor: colors.tint },
  filled: { backgroundColor: colors.ink },
});
