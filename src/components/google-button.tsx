import { Image } from "expo-image";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts } from "@/theme";

type Props = { disabled: boolean; onPress: () => void };

// Google decides how this button looks: a white pill with a grey edge, and its own logo in the
// original colours. https://developers.google.com/identity/branding-guidelines
export function GoogleButton({ disabled, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.button,
        (pressed || hovered) && styles.active,
        disabled && styles.disabled,
      ]}
    >
      <Image
        source={require("@/assets/images/google-g.png")}
        accessible={false}
        alt=""
        style={styles.logo}
      />
      <Text style={styles.label}>Google ile giriş yap</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54, // as high as the other large buttons
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#747775",
    borderRadius: 999,
    backgroundColor: colors.paper,
  },
  active: { backgroundColor: "#f2f2f2" },
  disabled: { opacity: 0.6 },
  logo: { width: 20, height: 20 },
  label: { ...fonts.medium, fontSize: 16, lineHeight: 22, color: "#1f1f1f" },
});
