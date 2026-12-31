import { StyleSheet, Text, View } from "react-native";
import { PillButton } from "@/components/pill-button";
import { useLasting } from "@/hooks/use-lasting";
import { colors, fonts } from "@/theme";

// find_chat looks only at other universities for this long. After that it accepts everybody.
const ALONE_AFTER_MS = 15000;

type Props = {
  problem: string | null;
  practice: boolean;
  onStop: () => void;
  onPractice: () => void;
};

// What the chat screen shows until there is somebody to talk to.
export function Searching({ problem, practice, onStop, onPractice }: Props) {
  const alone = useLasting(problem === null && !practice, ALONE_AFTER_MS);

  return (
    <View style={styles.searching}>
      <Text accessibilityLiveRegion="polite" style={styles.text}>
        {problem ??
          (alone
            ? "Şu an bekleyen başka kimse yok.\nBu sayfayı açık bırak, biri gelince eşleşirsiniz."
            : "Sohbet edecek biri aranıyor.")}
      </Text>
      <PillButton compact kind="quiet" label="Aramayı durdur" onPress={onStop} />
      {practice ? null : (
        <Text accessibilityRole="button" onPress={onPractice} style={styles.practice}>
          Beklerken örnek sohbeti dene
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searching: { flex: 1, alignItems: "center", justifyContent: "center", gap: 20, padding: 24 },
  text: {
    ...fonts.regular,
    fontSize: 17,
    lineHeight: 25,
    color: colors.muted,
    textAlign: "center",
  },
  practice: { ...fonts.medium, padding: 10, fontSize: 15, lineHeight: 22, color: colors.accent },
});
