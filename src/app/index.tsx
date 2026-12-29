import { useIsFocused, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HelpDialog } from "@/components/help-dialog";
import { IconButton } from "@/components/icon-button";
import { BrandMark } from "@/components/icons";
import { LogoWall } from "@/components/logo-wall";
import { PillButton } from "@/components/pill-button";
import { usePageTitle } from "@/hooks/use-page-title";
import { colors, fonts, HEADER_HEIGHT } from "@/theme";

export default function Landing() {
  usePageTitle("Chatingle");
  const router = useRouter();
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [helpOpen, setHelpOpen] = useState(false);

  // 33 on the small frame of Chatingle-UI.svg, larger when there is room.
  const short = height < 480; // a phone held sideways
  const large = width >= 1200 && height >= 700;
  const titleSize = Math.round(Math.min(76, Math.max(33, Math.min(width * 0.12, height * 0.072))));

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <BrandMark />
        <IconButton label="Nasıl kullanılır?" onPress={() => setHelpOpen(true)}>
          <Text style={styles.helpMark}>?</Text>
        </IconButton>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom }]}>
        <View style={styles.above} />
        <LogoWall running={focused && !helpOpen} />
        <View style={styles.between} />
        <View style={styles.intro}>
          <Text
            accessibilityRole="header"
            style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.15 }]}
          >
            Chatingle
          </Text>
          <Text
            style={[
              styles.description,
              large && styles.largeDescription,
              short && styles.shortDescription,
            ]}
          >
            Başka bir üniversiteden biriyle{short ? " " : "\n"}tanış, sohbet et.
          </Text>
          <PillButton label="Başla" onPress={() => router.navigate("/universities")} />
        </View>
        <View style={styles.below} />
      </ScrollView>

      <HelpDialog visible={helpOpen} onClose={() => setHelpOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  header: {
    height: HEADER_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  helpMark: { ...fonts.regular, fontSize: 19, lineHeight: 24, color: colors.text },
  content: { flexGrow: 1 },
  // The free height is shared in the same proportions as in Chatingle-UI.svg.
  above: { flexGrow: 42, minHeight: 10 },
  between: { flexGrow: 36, minHeight: 10 },
  below: { flexGrow: 66, minHeight: 12 },
  intro: { alignItems: "center", paddingHorizontal: 24 },
  title: { ...fonts.regular, letterSpacing: -1, color: colors.text, textAlign: "center" },
  description: {
    marginTop: 8,
    marginBottom: 32,
    ...fonts.regular,
    fontSize: 17,
    lineHeight: 25,
    color: colors.muted,
    textAlign: "center",
  },
  shortDescription: { marginTop: 2, marginBottom: 14 },
  largeDescription: { marginBottom: 40, fontSize: 21, lineHeight: 30 },
});
