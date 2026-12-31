import { StyleSheet, Text, View } from "react-native";
import { PillButton } from "@/components/pill-button";
import { colors, fonts } from "@/theme";

type Props = { text: string; action?: string; onPress?: () => void };

// Fills a screen that has nothing else to show: it is loading, or something went wrong.
export function ScreenMessage({ text, action = "Tekrar dene", onPress }: Props) {
  return (
    <View style={styles.message}>
      <Text accessibilityLiveRegion="polite" style={styles.text}>
        {text}
      </Text>
      {onPress ? <PillButton compact kind="quiet" label={action} onPress={onPress} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    padding: 24,
    backgroundColor: colors.page,
  },
  text: {
    ...fonts.regular,
    fontSize: 17,
    lineHeight: 25,
    color: colors.muted,
    textAlign: "center",
  },
});
