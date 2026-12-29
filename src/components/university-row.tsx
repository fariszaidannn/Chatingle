import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LogoDisc } from "@/components/logo-disc";
import { colors, fonts } from "@/theme";

type Props = { name: string; city: string; onPress: () => void };

export function UniversityRow({ name, city, onPress }: Props) {
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [styles.row, (hovered || pressed) && styles.active]}
    >
      <LogoDisc university={name} size={46} />
      <View style={styles.text}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.city}>{city}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    outlineOffset: -3,
  },
  active: { backgroundColor: colors.raised },
  text: { flex: 1 },
  name: { ...fonts.regular, fontSize: 16, lineHeight: 21, color: colors.text },
  city: { ...fonts.regular, fontSize: 14, lineHeight: 19, color: colors.muted },
});
