import { StyleSheet, Text, View } from "react-native";
import { Dialog } from "@/components/dialog";
import { colors, fonts } from "@/theme";

const STEPS = [
  { action: "Üniversiteni seç.", detail: "Karşındaki seni bu adla görür." },
  { action: "Eşleş ve yazmaya başla.", detail: "Eşleştiğin kişi başka üniversiteden." },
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
  steps: { gap: 24 },
  step: { flexDirection: "row" },
  number: { width: 33, fontFamily: fonts.bold, fontSize: 19, lineHeight: 24, color: colors.ink },
  text: { flex: 1, gap: 3 },
  action: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, color: colors.ink },
  detail: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, color: colors.slate },
});
