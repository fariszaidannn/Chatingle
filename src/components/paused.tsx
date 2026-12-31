import { StyleSheet, Text, View } from "react-native";
import { PillButton } from "@/components/pill-button";
import { dayAndTime } from "@/lib/dates";
import type { Pause } from "@/lib/chats";
import { usePageTitle } from "@/hooks/use-page-title";
import { colors, fonts } from "@/theme";

type Props = {
  pause: Pause;
  problem: string | null; // the answer to "Okudum" was not saved
  onRead: () => void;
  onLeave: () => void;
};

// Takes the place of the chat while the database refuses to look for somebody.
export function Paused({ pause, problem, onRead, onLeave }: Props) {
  usePageTitle("Sohbete ara verildi | Chatingle");
  const { title, text } = explain(pause);

  return (
    <View style={styles.page}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.text}>{text}</Text>
      {problem ? (
        <Text accessibilityLiveRegion="polite" style={styles.problem}>
          {problem}
        </Text>
      ) : null}
      {pause.kind === "warning" ? (
        <PillButton label="Okudum, devam et" onPress={onRead} />
      ) : (
        <PillButton kind="quiet" label="Ana sayfaya dön" onPress={onLeave} />
      )}
    </View>
  );
}

function explain({ kind, endsAt }: Pause) {
  if (kind === "ban") {
    return {
      title: "Sohbete giremezsin",
      text: `Moderatör, hakkındaki bir şikâyeti inceledi ve hesabını ${dayAndTime(endsAt)} tarihine kadar yasakladı.`,
    };
  }
  if (kind === "review") {
    return {
      title: "Hesabın inceleniyor",
      text: "Bir hafta içinde birden fazla kişi seni şikâyet etti. Moderatör karar verene kadar yeni sohbete başlayamazsın.",
    };
  }
  return {
    title: "Moderatör seni uyardı",
    text: "Hakkındaki bir şikâyet incelendi ve kurallara uymadığın görüldü. Tekrarlanırsa yasaklanabilirsin.",
  };
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 24,
    backgroundColor: colors.page,
  },
  title: { ...fonts.medium, fontSize: 24, lineHeight: 30, color: colors.text, textAlign: "center" },
  text: {
    ...fonts.regular,
    maxWidth: 440,
    marginBottom: 12,
    fontSize: 16,
    lineHeight: 24,
    color: colors.muted,
    textAlign: "center",
  },
  problem: { ...fonts.regular, fontSize: 14, lineHeight: 20, color: colors.danger },
});
