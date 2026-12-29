import { StyleSheet, Text, View } from "react-native";
import { TicksIcon } from "@/components/icons";
import { Quote } from "@/components/quote";
import { SwipeToReply } from "@/components/swipe-to-reply";
import { colors, fonts } from "@/theme";

type Props = {
  text: string;
  time: string;
  mine: boolean;
  read: boolean; // only shown on own messages
  first: boolean; // first of several messages in a row
  quote?: { author: string; text: string };
  canReply: boolean;
  onReply: () => void;
};

// The quote and the place of the time come from "Text Chat Bubbles UI Kit" in Figma (Theme 2).
export function MessageBubble(props: Props) {
  const { text, time, mine, read, first, quote, canReply, onReply } = props;

  const label = [
    `${mine ? "Sen" : "Karşındaki"}: ${text}`,
    quote && `${quote.author} yanıtlandı: ${quote.text}`,
    time,
    mine && (read ? "okundu" : "iletildi"),
  ];

  return (
    <View style={first ? styles.firstRow : styles.nextRow}>
      <SwipeToReply mine={mine} enabled={canReply} onReply={onReply}>
        <View
          accessible
          role="group"
          accessibilityLabel={label.filter(Boolean).join(", ")}
          accessibilityActions={canReply ? [{ name: "reply", label: "Yanıtla" }] : undefined}
          onAccessibilityAction={onReply}
          style={[styles.bubble, mine ? styles.mine : styles.their]}
        >
          {quote ? <Quote author={quote.author} text={quote.text} style={styles.quote} /> : null}
          <Text style={styles.text}>
            {text}{" "}
            {/* An invisible copy of the time keeps its place free. When the last line is full,
                it moves to a new line and the bubble grows. */}
            <Text aria-hidden style={[styles.time, styles.space]}>
              {"\u00A0" + time + (mine ? "\u00A0".repeat(8) : "")}
            </Text>
          </Text>
          <View style={styles.stamp}>
            <Text style={[styles.time, mine && styles.mineTime]}>{time}</Text>
            {mine ? <TicksIcon read={read} color={read ? colors.accent : colors.ownMuted} /> : null}
          </View>
        </View>
      </SwipeToReply>
    </View>
  );
}

const styles = StyleSheet.create({
  firstRow: { marginTop: 14 },
  nextRow: { marginTop: 4 },
  bubble: { paddingHorizontal: 13, paddingTop: 7, paddingBottom: 8, borderRadius: 18 },
  // The small corner points to the side of the person who wrote it.
  mine: { borderTopRightRadius: 5, backgroundColor: colors.own },
  their: { borderTopLeftRadius: 5, backgroundColor: colors.raised },
  quote: { marginTop: 2, marginBottom: 6, marginHorizontal: -4 },
  text: { ...fonts.regular, fontSize: 16, lineHeight: 23, color: colors.text },
  time: { ...fonts.regular, fontSize: 12, lineHeight: 15, color: colors.muted },
  mineTime: { color: colors.ownMuted },
  space: { color: "transparent" },
  stamp: {
    position: "absolute",
    right: 11,
    bottom: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
});
