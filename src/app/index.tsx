import { useIsFocused, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AccountPanel } from "@/components/account-panel";
import { DeleteAccountDialog } from "@/components/delete-account-dialog";
import { HelpDialog } from "@/components/help-dialog";
import { IconButton } from "@/components/icon-button";
import { BrandMark } from "@/components/icons";
import { LegalLinks } from "@/components/legal-links";
import { LogoWall } from "@/components/logo-wall";
import { PillButton } from "@/components/pill-button";
import { useAccount } from "@/hooks/use-account";
import { usePageTitle } from "@/hooks/use-page-title";
import { colors, fonts, HEADER_HEIGHT } from "@/theme";

export default function Landing() {
  usePageTitle("Chatingle");
  const router = useRouter();
  const { profile, problem, signOut } = useAccount();
  const signedIn = profile !== null || problem === "offline";
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [dialog, setDialog] = useState<"help" | "delete" | null>(null);

  // 33 on the small frame of Chatingle-UI.svg, larger when there is room.
  const short = height < 480; // a phone held sideways
  const large = width >= 1200 && height >= 700;
  const titleSize = Math.round(Math.min(76, Math.max(33, Math.min(width * 0.12, height * 0.072))));

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <BrandMark />
        <IconButton label="Nasıl kullanılır?" onPress={() => setDialog("help")}>
          <Text style={styles.helpMark}>?</Text>
        </IconButton>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom }]}>
        <View style={styles.above} />
        <LogoWall running={focused && dialog === null} />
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
            Türkiye’nin her yerinden{short ? " " : "\n"}öğrencilerle tanış, sohbet et.
          </Text>
          <PillButton
            label="Başla"
            onPress={() => router.navigate(signedIn ? "/chat" : "/universities")}
          />
          {profile ? (
            <AccountPanel
              profile={profile}
              onReports={() => router.navigate("/reports")}
              onSignOut={signOut}
              onDelete={() => setDialog("delete")}
            />
          ) : null}
          <View style={styles.legal}>
            <LegalLinks />
          </View>
        </View>
        <View style={styles.below} />
      </ScrollView>

      <HelpDialog visible={dialog === "help"} onClose={() => setDialog(null)} />
      <DeleteAccountDialog visible={dialog === "delete"} onClose={() => setDialog(null)} />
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
  legal: { marginTop: 16 },
  largeDescription: { marginBottom: 40, fontSize: 21, lineHeight: 30 },
});
