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
      <LogoDisc university={name} size={48} />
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
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderBottomWidth: 1.35,
    borderColor: colors.faint,
    outlineOffset: -6,
  },
  active: { backgroundColor: colors.tint },
  text: { flex: 1 },
  name: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, color: colors.ink },
  city: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 20, color: colors.slate },
});
