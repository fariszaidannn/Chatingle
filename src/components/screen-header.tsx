import { StyleSheet, Text, View } from "react-native";
import { IconButton, ICON_BUTTON } from "@/components/icon-button";
import { BackIcon, BrandMark } from "@/components/icons";
import { colors, fonts, HEADER_HEIGHT } from "@/theme";

type Props = { title: string; onBack: () => void };

// The top of the screens before the chat: back, the app's name, and what to do here.
export function ScreenHeader({ title, onBack }: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <IconButton label="Geri" onPress={onBack}>
          <BackIcon />
        </IconButton>
        <View style={styles.brand}>
          <BrandMark />
          <Text style={styles.name}>Chatingle</Text>
        </View>
        {/* As wide as the button, so the name stays in the middle. */}
        <View style={styles.balance} />
      </View>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  row: { height: HEADER_HEIGHT, flexDirection: "row", alignItems: "center" },
  brand: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  name: { ...fonts.medium, fontSize: 19, lineHeight: 24, color: colors.text },
  balance: { width: ICON_BUTTON },
  title: {
    ...fonts.medium,
    marginTop: 8,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.3,
    color: colors.text,
    textAlign: "center",
  },
});
