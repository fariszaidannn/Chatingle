import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ChoiceChips } from "@/components/choice-chips";
import { Dialog } from "@/components/dialog";
import { PillButton } from "@/components/pill-button";
import { TextField } from "@/components/text-field";
import { reasonList, type ReportReason } from "@/data/report-reasons";
import { colors, fonts } from "@/theme";

type Props = {
  visible: boolean;
  practice: boolean;
  onClose: () => void;
  onReport: (reason: ReportReason, note: string) => Promise<boolean>; // false when it was not saved
};

export function ReportDialog({ visible, onClose, ...form }: Props) {
  return (
    <Dialog title="Şikâyet et" visible={visible} onClose={onClose}>
      <ReportForm onClose={onClose} {...form} />
    </Dialog>
  );
}

// Inside the dialog, so it starts empty each time the dialog opens.
function ReportForm({ practice, onClose, onReport }: Omit<Props, "visible">) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function report() {
    setError(null);
    setNoteError(null);
    if (!reason) return setError("Önce bir neden seç.");
    if (reason === "other" && note.trim() === "") return setNoteError("Ne olduğunu kısaca yaz.");
    setSaving(true);
    const saved = await onReport(reason, note);
    setSaving(false);
    if (saved) onClose();
    else setError("Şikâyetin kaydedilemedi. İnternetini kontrol edip tekrar dene.");
  }

  return (
    <View style={styles.form}>
      <Text style={styles.text}>
        {practice
          ? "Bu bir örnek sohbet, şikâyetin kimseye gitmez."
          : "Sohbet hemen sona erer. Mesajların bir kopyası moderatöre gider ve bu kişiyle bir daha eşleşmezsin."}
      </Text>
      <ChoiceChips label="Neden" choices={reasonList} chosen={reason} onChoose={setReason} />
      <TextField
        label={reason === "other" ? "Ne oldu?" : "Ne oldu? (istersen yaz)"}
        error={noteError}
        value={note}
        onChangeText={setNote}
        maxLength={300}
        returnKeyType="done"
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <PillButton compact kind="quiet" label="Vazgeç" onPress={onClose} />
        <PillButton
          compact
          kind="danger"
          label={saving ? "Gönderiliyor…" : "Şikâyet et"}
          disabled={saving}
          onPress={report}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 18 },
  text: { ...fonts.regular, fontSize: 16, lineHeight: 23, color: colors.text },
  error: { ...fonts.regular, fontSize: 14, lineHeight: 20, color: colors.danger },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
});
