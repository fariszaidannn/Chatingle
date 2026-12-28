import { useIsFocused, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HelpDialog } from "@/components/help-dialog";
import { BrandMark } from "@/components/icons";
import { LogoWall } from "@/components/logo-wall";
import { PillButton } from "@/components/pill-button";
import { usePageTitle } from "@/hooks/use-page-title";
import { colors, fonts, STROKE } from "@/theme";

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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nasıl kullanılır?"
          onPress={() => setHelpOpen(true)}
          style={styles.help}
        >
          {({ pressed }) => (
            <View style={[styles.helpCircle, pressed && styles.helpPressed]}>
              <Text style={[styles.helpMark, pressed && styles.helpMarkPressed]}>?</Text>
            </View>
          )}
        </Pressable>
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
  screen: { flex: 1, backgroundColor: colors.paper },
  header: {
    height: 64 + STROKE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 20,
    paddingRight: 12,
    borderBottomWidth: STROKE,
    borderColor: colors.ink,
  },
  help: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22 },
  helpCircle: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.1,
    borderColor: colors.ink,
    borderRadius: 15,
  },
  helpPressed: { backgroundColor: colors.ink },
  helpMark: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 24, color: colors.ink },
  helpMarkPressed: { color: colors.paper },
  content: { flexGrow: 1 },
  // The free height is shared in the same proportions as in Chatingle-UI.svg.
  above: { flexGrow: 42, minHeight: 10 },
  between: { flexGrow: 36, minHeight: 10 },
  below: { flexGrow: 66, minHeight: 12 },
  intro: { alignItems: "center", paddingHorizontal: 24 },
  title: { fontFamily: fonts.bold, letterSpacing: -0.6, color: colors.ink, textAlign: "center" },
  description: {
    marginTop: 8,
    marginBottom: 32,
    fontFamily: fonts.regular,
    fontSize: 18,
    lineHeight: 26,
    color: colors.slate,
    textAlign: "center",
  },
  shortDescription: { marginTop: 2, marginBottom: 14 },
  largeDescription: { marginBottom: 40, fontSize: 22, lineHeight: 31 },
});
