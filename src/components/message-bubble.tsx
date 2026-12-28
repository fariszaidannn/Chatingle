import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors, fonts, STROKE } from "@/theme";

type Props = {
  text: string;
  mine: boolean;
  first: boolean; // first of several messages in a row; only this one gets the pointed corner
};

const TAIL = 15; // how far the pointed corner reaches out, as in Chatingle-UI.svg

export function MessageBubble({ text, mine, first }: Props) {
  const fill = mine ? colors.tint : colors.paper;

  return (
    <View style={[styles.row, mine && styles.mineRow, first && styles.firstRow]}>
      <View
        accessible
        role="group"
        accessibilityLabel={`${mine ? "Sen" : "Karşındaki"}: ${text}`}
        style={[
          styles.bubble,
          { backgroundColor: fill },
          first && (mine ? styles.mineCorner : styles.theirCorner),
        ]}
      >
        <Text style={styles.text}>{text}</Text>
        {first ? (
          <View style={[styles.tail, mine ? styles.mineTail : styles.theirTail]}>
            {/* The filled shape covers the bubble's side line, then the outline goes around it. */}
            <Svg width={TAIL + 5} height={TAIL + 5} viewBox="-1 -1 20 20">
              <Path d="M0 0H19V16.4L15 15Z" fill={fill} />
              <Path
                d="M19 0H0L15 15V18"
                fill="none"
                stroke={colors.ink}
                strokeWidth={STROKE}
                strokeLinejoin="round"
              />
            </Svg>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", marginTop: 6, paddingLeft: TAIL },
  mineRow: { justifyContent: "flex-end", paddingLeft: 0, paddingRight: TAIL },
  firstRow: { marginTop: 22 },
  bubble: {
    maxWidth: "80%",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: STROKE,
    borderColor: colors.ink,
    borderRadius: 17,
  },
  theirCorner: { borderTopLeftRadius: 0 },
  mineCorner: { borderTopRightRadius: 0 },
  text: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 24, color: colors.ink },
  tail: { position: "absolute", top: -STROKE, pointerEvents: "none" },
  theirTail: { left: -(TAIL + 2) },
  mineTail: { right: -(TAIL + 2), transform: [{ scaleX: -1 }] },
});
