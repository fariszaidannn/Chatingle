import { StyleSheet, View } from "react-native";
import { UniversityLogo } from "@/components/university-logo";
import { logoReach } from "@/data/logo-reach";
import { colors } from "@/theme";

type Props = { university: string; size: number };

// How much of the circle a round logo fills.
const FILL = 0.86;

// A university logo on a white circle.
export function LogoDisc({ university, size }: Props) {
  const logoSize = (size * FILL) / (logoReach[university] ?? 1);

  return (
    <View style={[styles.disc, { width: size, height: size, borderRadius: size / 2 }]}>
      <UniversityLogo university={university} size={logoSize} />
    </View>
  );
}

const styles = StyleSheet.create({
  disc: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: colors.paper,
  },
});
