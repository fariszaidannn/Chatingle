import { StyleSheet, Text, View } from "react-native";
import { Dialog } from "@/components/dialog";
import { PillButton } from "@/components/pill-button";
import { colors, fonts } from "@/theme";

type Props = { visible: boolean; onClose: () => void; onReport: () => void };

export function ReportDialog({ visible, onClose, onReport }: Props) {
  return (
    <Dialog title="Şikâyet et" visible={visible} onClose={onClose}>
      <Text style={styles.text}>
        Sohbet hemen sona erer ve bu oda şikâyet edildi olarak işaretlenir.
      </Text>
      <View style={styles.actions}>
        <PillButton compact label="Vazgeç" onPress={onClose} />
        <PillButton compact filled label="Şikâyet et" onPress={onReport} />
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 24, color: colors.ink },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 24 },
});
