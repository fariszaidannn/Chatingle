import { StyleSheet, Text, View } from "react-native";
import { Dialog } from "@/components/dialog";
import { LegalLinks } from "@/components/legal-links";
import { allRules } from "@/data/rules";
import { colors, fonts } from "@/theme";

export function RulesDialog({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Dialog title="Kurallar" visible={visible} onClose={onClose}>
      <View style={styles.sections}>
        {allRules.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text accessibilityRole="header" style={styles.title}>
              {section.title}
            </Text>
            {section.items.map((item) => (
              <View key={item} style={styles.item}>
                <View style={styles.bullet} />
                <Text style={styles.text}>{item}</Text>
              </View>
            ))}
          </View>
        ))}
        <LegalLinks />
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  sections: { gap: 26 },
  section: { gap: 8 },
  title: { ...fonts.medium, fontSize: 16, lineHeight: 22, color: colors.text },
  item: { flexDirection: "row", gap: 10 },
  bullet: { width: 4, height: 4, marginTop: 9, borderRadius: 2, backgroundColor: colors.accent },
  text: { flex: 1, ...fonts.regular, fontSize: 15, lineHeight: 22, color: colors.muted },
});
