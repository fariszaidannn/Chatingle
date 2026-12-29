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
  backdrop: { backgroundColor: "rgba(6, 10, 11, 0.72)" },
  card: {
    width: "100%",
    maxWidth: 440,
    maxHeight: "100%",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 24,
    backgroundColor: colors.page,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginLeft: 22,
    marginRight: 12,
    paddingVertical: 10,
  },
  title: { flexShrink: 1, ...fonts.medium, fontSize: 20, lineHeight: 26, color: colors.text },
  close: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },
  closePressed: { backgroundColor: colors.raised },
  scroll: { flexGrow: 0 },
  body: {
    marginHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
});
