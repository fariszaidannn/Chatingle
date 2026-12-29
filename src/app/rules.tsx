import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Column } from "@/components/column";
import { DottedBackground } from "@/components/dotted-background";
import { Notice } from "@/components/notice";
import { PillButton } from "@/components/pill-button";
import { RulesDialog } from "@/components/rules-dialog";
import { ScreenHeader } from "@/components/screen-header";
import { mainRules } from "@/data/rules";
import { universityLogos } from "@/data/university-logos";
import { usePageTitle } from "@/hooks/use-page-title";
import { acceptRules } from "@/lib/rules-consent";
import { colors, fonts } from "@/theme";

const BAD_MESSAGES = [
  "özelden foto atsana",
  "buradan çıkalım, başka yerden yaz",
  "hangi yurtta kaldığını biliyorum",
];

export default function Rules() {
  usePageTitle("Sohbetten önce | Chatingle");
  const { university } = useLocalSearchParams<{ university?: string }>();
  const router = useRouter();
  const [reading, setReading] = useState(false);

  // The link can be opened without a university, or with a wrong one.
  if (!university || !(university in universityLogos)) return <Redirect href="/universities" />;

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/universities");
  }

  function accept() {
    acceptRules();
    // "replace" takes the rules out of the history, so going back from the chat skips them.
    router.replace({ pathname: "/chat", params: { university } });
  }

  return (
    <Column>
      <ScreenHeader title="Sohbetten önce" onBack={goBack} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.example}>
          <DottedBackground />
          {BAD_MESSAGES.map((message) => (
            <View key={message} style={styles.bubble}>
              <Text style={styles.message}>{message}</Text>
            </View>
          ))}
          <View style={styles.warning}>
            <Notice>Böyle mesajlar yüzünden yasaklanabilirsin</Notice>
          </View>
        </View>

        {mainRules.map(({ rule, detail }) => (
          <View key={rule} style={styles.rule}>
            <Text style={styles.ruleName}>{rule}</Text>
            <Text style={styles.detail}>{detail}</Text>
          </View>
        ))}

        <Text style={[styles.detail, styles.storage]}>
          Sohbetleri 30 gün saklarız, şikâyet edilen veya işaretlenenleri daha uzun. Bunları bir
          moderatör okuyabilir, yapay zekâ da inceleyebilir.{" "}
          <Text accessibilityRole="button" onPress={() => setReading(true)} style={styles.link}>
            Tüm kurallar
          </Text>
        </Text>
      </ScrollView>

      <View style={styles.accept}>
        <PillButton label="Kabul ediyorum" onPress={accept} />
      </View>

      <RulesDialog visible={reading} onClose={() => setReading(false)} />
    </Column>
  );
}

const styles = StyleSheet.create({
  // The button follows the text, and stays at the bottom when the text is too long.
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingHorizontal: 16 },
  example: {
    gap: 6,
    marginBottom: 6,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    overflow: "hidden",
  },
  bubble: {
    alignSelf: "flex-end",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderTopRightRadius: 5,
    backgroundColor: colors.own,
  },
  message: {
    ...fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.ownMuted,
    textDecorationLine: "line-through",
    textDecorationColor: colors.danger,
  },
  warning: { marginTop: 10 },
  rule: { gap: 2, paddingVertical: 14, borderBottomWidth: 1, borderColor: colors.line },
  ruleName: { ...fonts.medium, fontSize: 16, lineHeight: 22, color: colors.text },
  detail: { ...fonts.regular, fontSize: 15, lineHeight: 22, color: colors.muted },
  storage: { paddingTop: 14 },
  link: { ...fonts.medium, color: colors.accent },
  accept: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 16 },
});
