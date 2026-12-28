import { type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { colors, fonts } from "@/theme";

type Props = { author: string; text: string; style?: StyleProp<ViewStyle> };

// The message being answered: inside a bubble, and above the message box while writing.
export function Quote({ author, text, style }: Props) {
  return (
    <View style={[styles.quote, style]}>
      <View style={styles.bar} />
      <View style={styles.texts}>
        <Text numberOfLines={1} style={styles.author}>
          {author}
        </Text>
        <Text numberOfLines={1} style={styles.text}>
          {text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  quote: {
    flexDirection: "row",
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: colors.wash,
  },
  bar: { width: 3, backgroundColor: colors.ink },
  texts: { flexShrink: 1, paddingLeft: 9, paddingRight: 8, paddingTop: 2, paddingBottom: 4 },
  author: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 18, color: colors.ink },
  text: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 18, color: colors.ink },
});
