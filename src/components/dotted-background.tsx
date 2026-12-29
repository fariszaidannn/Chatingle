import { useId } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, Pattern, Rect } from "react-native-svg";
import { colors } from "@/theme";

const STEP = 24; // distance between two dots

// The dots behind the messages. One small square is drawn and then repeated over the whole area.
export function DottedBackground() {
  const id = useId(); // two screens can be open at once, and each pattern needs its own name

  return (
    <View aria-hidden style={[StyleSheet.absoluteFill, styles.area]}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id={id} width={STEP} height={STEP} patternUnits="userSpaceOnUse">
            <Circle cx={STEP / 4} cy={STEP / 4} r={1.1} fill={colors.dot} />
            <Circle cx={(STEP * 3) / 4} cy={(STEP * 3) / 4} r={1.1} fill={colors.dot} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { backgroundColor: colors.canvas, pointerEvents: "none" },
});
