import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ChoiceChips } from "@/components/choice-chips";
import { Dialog } from "@/components/dialog";
import { PillButton } from "@/components/pill-button";
import { useReports } from "@/hooks/use-reports";
import { dayAndTime, daysFromNow } from "@/lib/dates";
import { type Decision, isBanned, type Report } from "@/lib/reports";
import { colors, fonts } from "@/theme";

const DECISIONS: [NonNullable<Decision["decision"]>, string][] = [
  ["none", "İşlem yapma"],
  ["warning", "Uyar"],
  ["ban", "Yasakla"],
];
const BAN_DAYS = [
  ["1", "1 gün"],
  ["7", "1 hafta"],
  ["30", "30 gün"],
] as const;

type Props = { report: Report; onDeleted: () => void };

// Where a moderator decides about a report, changes the decision, or deletes the report.
export function DecisionForm({ report, onDeleted }: Props) {
  const { decide, remove } = useReports();
  const [decision, setDecision] = useState(report.decision);
  const [days, setDays] = useState<(typeof BAN_DAYS)[number][0]>("7");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; failed: boolean } | null>(null);
  const [deleting, setDeleting] = useState(false); // the question "Silinsin mi?" is open

  async function save() {
    if (!decision) return setMessage({ text: "Önce bir karar seç.", failed: true });
    setBusy(true);
    const banned_until = decision === "ban" ? daysFromNow(Number(days)) : null;
    const saved = await decide(report.id, { decision, banned_until });
    setBusy(false);
    setMessage(
      saved
        ? { text: "Karar kaydedildi.", failed: false }
        : { text: "Kaydedilemedi. İnternetini kontrol edip tekrar dene.", failed: true }
    );
  }

  async function confirmDelete() {
    setBusy(true);
    const deleted = await remove(report.id);
    setBusy(false);
    setDeleting(false);
    if (deleted) onDeleted();
    else setMessage({ text: "Şikâyet silinemedi. Tekrar dene.", failed: true });
  }

  return (
    <View style={styles.form}>
      <ChoiceChips label="Karar" choices={DECISIONS} chosen={decision} onChoose={setDecision} />
      {decision === "ban" ? (
        <ChoiceChips label="Yasağın süresi" choices={BAN_DAYS} chosen={days} onChoose={setDays} />
      ) : null}
      {report.banned_until && isBanned(report) ? (
        <Text style={styles.text}>Yasak {dayAndTime(report.banned_until)} tarihinde bitiyor.</Text>
      ) : null}
      {message ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.text, message.failed ? styles.failed : styles.saved]}
        >
          {message.text}
        </Text>
      ) : null}
      <PillButton label={busy ? "Bekle…" : "Kararı kaydet"} disabled={busy} onPress={save} />

      {report.decision === null ? null : isBanned(report) ? (
        <Text style={styles.text}>Yasak sürerken şikâyet silinemez.</Text>
      ) : (
        <PillButton kind="quiet" label="Şikâyeti sil" onPress={() => setDeleting(true)} />
      )}

      <Dialog title="Silinsin mi?" visible={deleting} onClose={() => setDeleting(false)}>
        <Text style={styles.question}>
          Şikâyet ve sohbetin kopyası kalıcı olarak silinir. Bu geri alınamaz.
        </Text>
        <View style={styles.actions}>
          <PillButton compact kind="quiet" label="Vazgeç" onPress={() => setDeleting(false)} />
          <PillButton compact kind="danger" label="Sil" disabled={busy} onPress={confirmDelete} />
        </View>
      </Dialog>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  text: { ...fonts.regular, fontSize: 15, lineHeight: 22, color: colors.muted },
  saved: { color: colors.online },
  failed: { color: colors.danger },
  question: { ...fonts.regular, fontSize: 16, lineHeight: 23, color: colors.text },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 24 },
});
