import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/theme";

type Props<T extends string> = {
  label: string; // what is being chosen, for screen readers
  choices: readonly (readonly [T, string])[]; // the value, and the text on the button
  chosen: T | null;
  onChoose: (value: T) => void;
};

// A row of small buttons of which one is chosen.
export function ChoiceChips<T extends string>({ label, choices, chosen, onChoose }: Props<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.row}>
      {choices.map(([value, text]) => (
        <Pressable
          key={value}
          accessibilityRole="radio"
          accessibilityState={{ checked: value === chosen }}
          onPress={() => onChoose(value)}
          style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
            styles.chip,
            (pressed || hovered) && styles.active,
            value === chosen && styles.chosen,
          ]}
        >
          <Text style={[styles.text, value === chosen && styles.chosenText]}>{text}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: colors.raised,
  },
  active: { backgroundColor: colors.pressed },
  chosen: { backgroundColor: colors.accent },
  text: { ...fonts.medium, fontSize: 14, lineHeight: 19, color: colors.text },
  chosenText: { color: colors.page },
});
