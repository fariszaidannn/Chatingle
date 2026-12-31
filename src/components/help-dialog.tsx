import { StyleSheet, Text, View } from "react-native";
import { Dialog } from "@/components/dialog";
import { colors, fonts } from "@/theme";

const STEPS = [
  {
    action: "Üniversiteni seç ve giriş yap.",
    detail: "Karşındaki yalnızca üniversiteni ve şehrini görür.",
  },
  { action: "Eşleş ve yazmaya başla.", detail: "Önce başka üniversitelerden biri aranır." },
  { action: "Geçmek için Skip’e iki kez bas.", detail: "Rahatsız olursan bayrağa bas." },
];

export function HelpDialog({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Dialog title="Nasıl kullanılır?" visible={visible} onClose={onClose}>
      <View style={styles.steps}>
        {STEPS.map((step, index) => (
          <View key={step.action} style={styles.step}>
            <Text style={styles.number}>{index + 1}.</Text>
            <View style={styles.text}>
              <Text style={styles.action}>{step.action}</Text>
              <Text style={styles.detail}>{step.detail}</Text>
            </View>
          </View>
        ))}
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  steps: { gap: 20 },
  step: { flexDirection: "row" },
  number: { width: 28, ...fonts.medium, fontSize: 16, lineHeight: 22, color: colors.accent },
  text: { flex: 1, gap: 3 },
  action: { ...fonts.medium, fontSize: 16, lineHeight: 22, color: colors.text },
  detail: { ...fonts.regular, fontSize: 15, lineHeight: 21, color: colors.muted },
});
