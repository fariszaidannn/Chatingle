import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CloseIcon } from "@/components/icons";
import { colors, fonts } from "@/theme";

type Props = { title: string; visible: boolean; onClose: () => void; children: ReactNode };

export function Dialog({ title, visible, onClose, children }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      accessibilityLabel={title}
      onRequestClose={onClose}
    >
      <View style={styles.screen}>
        {/* Pressing outside closes the dialog. Screen readers use the close button instead. */}
        <Pressable
          accessible={false}
          tabIndex={-1}
          aria-hidden
          onPress={onClose}
          style={[StyleSheet.absoluteFill, styles.backdrop]}
        />
        <View style={styles.card}>
          <View style={styles.heading}>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kapat"
              onPress={onClose}
              style={({ pressed }) => [styles.close, pressed && styles.closePressed]}
            >
              <CloseIcon />
            </Pressable>
          </View>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.body}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", padding: 22 },
  // The page stays visible at 18%, as in Chatingle-UI.svg.
  backdrop: { backgroundColor: "rgba(255, 255, 255, 0.82)" },
  card: {
    width: "100%",
    maxWidth: 400,
    maxHeight: "100%",
    borderWidth: 2.1,
    borderColor: colors.ink,
    borderRadius: 12,
    backgroundColor: colors.paper,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginLeft: 22,
    marginRight: 12,
    paddingVertical: 10,
  },
  title: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 22, color: colors.ink },
  close: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },
  closePressed: { backgroundColor: colors.tint },
  scroll: { flexGrow: 0 },
  body: {
    marginHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 26,
    borderTopWidth: 1.35,
    borderColor: colors.faint,
  },
});
