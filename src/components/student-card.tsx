import { StyleSheet, Text, View } from "react-native";
import { LogoDisc } from "@/components/logo-disc";
import { inCity } from "@/lib/in-city";
import { colors, fonts } from "@/theme";

type Props = { name: string; city: string };

// A student the way a stranger sees them: the university, its logo and its city. Never a name.
export function StudentCard({ name, city }: Props) {
  return (
    <View style={styles.card}>
      <LogoDisc university={name} size={46} />
      <View style={styles.text}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.city}>{inCity(city)} öğrenci</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    maxWidth: 400,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingLeft: 14,
    paddingRight: 22,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
  },
  text: { flexShrink: 1 },
  name: { ...fonts.medium, fontSize: 16, lineHeight: 21, color: colors.text },
  city: { ...fonts.regular, fontSize: 14, lineHeight: 20, color: colors.muted },
});
