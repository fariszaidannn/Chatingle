import { StyleSheet, Text, TextInput, type TextInputProps, View } from "react-native";
import { colors, fonts } from "@/theme";

type Props = TextInputProps & {
  label: string;
  hint?: string;
  error: string | null; // takes the place of the hint
};

// A text box with its name above it, and a hint or an error under it.
export function TextField({ label, hint, error, ...input }: Props) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.faint}
        keyboardAppearance="dark"
        autoCorrect={false}
        {...input}
        style={[styles.input, error !== null && styles.wrong]}
      />
      <Text accessibilityLiveRegion="polite" style={[styles.hint, error !== null && styles.error]}>
        {error ?? hint}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { ...fonts.medium, fontSize: 15, lineHeight: 20, color: colors.text },
  input: {
    height: 52,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 16,
    backgroundColor: colors.raised,
    ...fonts.regular,
    fontSize: 16,
    color: colors.text,
  },
  wrong: { borderColor: colors.danger },
  hint: { ...fonts.regular, fontSize: 14, lineHeight: 20, color: colors.muted },
  error: { color: colors.danger },
});
