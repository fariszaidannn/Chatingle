import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Dialog } from "@/components/dialog";
import { PillButton } from "@/components/pill-button";
import { useAccount } from "@/hooks/use-account";
import { colors, fonts } from "@/theme";

type Props = { visible: boolean; onClose: () => void };

export function DeleteAccountDialog({ visible, onClose }: Props) {
  return (
    <Dialog title="Hesabımı sil" visible={visible} onClose={onClose}>
      <Question onClose={onClose} />
    </Dialog>
  );
}

// Inside the dialog, so it starts again each time the dialog opens.
function Question({ onClose }: { onClose: () => void }) {
  const { deleteAccount } = useAccount();
  const [step, setStep] = useState<"asking" | "deleting" | "failed" | "deleted">("asking");

  async function confirm() {
    setStep("deleting");
    setStep((await deleteAccount()) ? "deleted" : "failed");
  }

  if (step === "deleted") {
    return (
      <View style={styles.content}>
        <Text accessibilityLiveRegion="polite" style={styles.text}>
          Hesabın ve sohbetlerin silindi.
        </Text>
        <PillButton compact kind="quiet" label="Kapat" onPress={onClose} />
      </View>
    );
  }

  return (
    <View style={styles.content}>
      <Text style={styles.text}>
        Girişin, profilin ve bütün sohbetlerin hemen silinir. Bu geri alınamaz.
      </Text>
      <Text style={styles.detail}>
        Şikâyet edilen bir sohbetin varsa moderatördeki kopyası, süresi dolana kadar kalır.
      </Text>
      {step === "failed" ? (
        <Text accessibilityLiveRegion="polite" style={styles.failed}>
          Hesabın silinemedi. İnternetini kontrol edip tekrar dene.
        </Text>
      ) : null}
      <View style={styles.actions}>
        <PillButton compact kind="quiet" label="Vazgeç" onPress={onClose} />
        <PillButton
          compact
          kind="danger"
          label={step === "deleting" ? "Siliniyor…" : "Evet, sil"}
          disabled={step === "deleting"}
          onPress={confirm}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16, alignItems: "flex-start" },
  text: { ...fonts.regular, fontSize: 16, lineHeight: 23, color: colors.text },
  detail: { ...fonts.regular, fontSize: 15, lineHeight: 22, color: colors.muted },
  failed: { ...fonts.regular, fontSize: 14, lineHeight: 20, color: colors.danger },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 8 },
});
