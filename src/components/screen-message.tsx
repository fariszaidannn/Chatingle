import { StyleSheet, Text, View } from "react-native";
import { PillButton } from "@/components/pill-button";
import { colors, fonts } from "@/theme";

type Props = { text: string; onRetry?: () => void };

// Fills a screen that has nothing else to show: it is loading, or something went wrong.
export function ScreenMessage({ text, onRetry }: Props) {
  return (
    <View style={styles.message}>
      <Text accessibilityLiveRegion="polite" style={styles.text}>
        {text}
      </Text>
      {onRetry ? (
        <PillButton compact kind="quiet" label="Tekrar dene" onPress={onRetry} />
      ) : null}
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
