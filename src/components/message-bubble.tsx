import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { TicksIcon } from "@/components/icons";
import { Quote } from "@/components/quote";
import { SwipeToReply } from "@/components/swipe-to-reply";
import { colors, fonts, STROKE } from "@/theme";

type Props = {
  text: string;
  time: string;
  mine: boolean;
  read: boolean; // only shown on own messages
  first: boolean; // first of several messages in a row
  last: boolean; // last of them; only this one gets the tail
  quote?: { author: string; text: string };
  canReply: boolean;
  onReply: () => void;
};

// The shape, the quote and the place of the time come from "Text Chat Bubbles UI Kit" in Figma
// (Theme 2). The colours and the outline are Chatingle's own.
export function MessageBubble(props: Props) {
  const { text, time, mine, read, first, last, quote, canReply, onReply } = props;
  const fill = mine ? colors.tint : colors.paper;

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
          style={[
            styles.bubble,
            { backgroundColor: fill },
            !first && (mine ? styles.mineJoinedTop : styles.theirJoinedTop),
            !last && (mine ? styles.mineJoinedBottom : styles.theirJoinedBottom),
          ]}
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
            <Text style={styles.time}>{time}</Text>
            {mine ? <TicksIcon read={read} /> : null}
          </View>
          {last ? <Tail mine={mine} fill={fill} /> : null}
        </View>
      </SwipeToReply>
    </View>
  );
}

// The fill covers the bubble's own corner line, then the outline goes around the tail.
function Tail({ mine, fill }: { mine: boolean; fill: string }) {
  return (
    <View style={[styles.tail, mine ? styles.mineTail : styles.theirTail]}>
      <Svg width={14} height={18} viewBox="-2 -2 14 18">
        <Path d="M6 -1V7.6C6.8 10 8.1 12 10.3 14C7.2 13.9 3.2 13.4 0 11L-0.6 9L4.5 -1Z" fill={fill} />
        <Path
          d="M6 -1V7.6C6.8 10 8.1 12 10.3 14C7.2 13.9 3.2 13.4 0 11"
          fill="none"
          stroke={colors.ink}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

const RADIUS = 16;
const JOINED = 8; // the corners between two messages of the same person

const styles = StyleSheet.create({
  firstRow: { marginTop: 14 },
  nextRow: { marginTop: 3 },
  bubble: {
    paddingHorizontal: 10,
    paddingTop: 5,
    paddingBottom: 6,
    borderWidth: STROKE,
    borderColor: colors.ink,
    borderRadius: RADIUS,
  },
  mineJoinedTop: { borderTopRightRadius: JOINED },
  mineJoinedBottom: { borderBottomRightRadius: JOINED },
  theirJoinedTop: { borderTopLeftRadius: JOINED },
  theirJoinedBottom: { borderBottomLeftRadius: JOINED },
  quote: { marginTop: 3, marginBottom: 5 },
  text: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 24, color: colors.ink },
  time: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0.24,
    color: colors.slate,
  },
  space: { color: "transparent" },
  stamp: {
    position: "absolute",
    right: 9,
    bottom: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  tail: { position: "absolute", bottom: -(1 + STROKE), pointerEvents: "none" },
  mineTail: { right: -(5 + STROKE) },
  theirTail: { left: -(5 + STROKE), transform: [{ scaleX: -1 }] },
});
