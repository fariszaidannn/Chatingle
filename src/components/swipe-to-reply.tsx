import { type ReactNode, useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import {
  GestureDetector,
  type PanGestureActiveEvent,
  usePanGesture,
} from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { ReplyIcon } from "@/components/icons";
import { colors } from "@/theme";

const COMMIT = 44; // letting go after this distance answers the message
const FLICK = 500; // a quick swipe answers too, even when it is shorter
const FLICK_MIN = 12;
const ICON = 32;
const WEB = Platform.OS === "web";

// The bubble follows the finger up to COMMIT, then gets harder to pull.
function resist(distance: number) {
  "worklet";
  const past = Math.abs(distance) - COMMIT;
  if (past <= 0) return distance;
  return Math.sign(distance) * (COMMIT + (past * 0.55 * COMMIT) / (COMMIT + 0.55 * past));
}

type Props = {
  mine: boolean;
  enabled: boolean;
  onReply: () => void;
  children: ReactNode;
};

// Swiping a message to either side answers it.
export function SwipeToReply({ mine, enabled, onReply, children }: Props) {
  const x = useSharedValue(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const options = {
    // "pan-y" lets a phone browser scroll the list when the finger starts on a message, and the
    // menu is the browser's right-click menu. gesture-handler 3.3 forgets both when they are
    // props of GestureDetector, so they are given here.
    touchAction: WEB ? "pan-y" : undefined,
    enableContextMenu: WEB ? true : undefined,
    enabled,
    activeOffsetX: [-12, 12] as [number, number],
    failOffsetY: [-12, 12] as [number, number], // an up or down movement belongs to the list
    onUpdate: (event: PanGestureActiveEvent) => {
      "worklet";
      x.set(resist(event.translationX));
    },
    onDeactivate: (event: PanGestureActiveEvent & { canceled: boolean }) => {
      "worklet";
      const { translationX, velocityX, canceled } = event;
      const far = Math.abs(translationX) >= COMMIT;
      const flicked =
        Math.abs(translationX) >= FLICK_MIN &&
        Math.abs(velocityX) >= FLICK &&
        Math.sign(velocityX) === Math.sign(translationX);
      if (!canceled && (far || flicked)) scheduleOnRN(onReply);
      x.set(withSpring(0, { duration: 300, dampingRatio: 1, velocity: velocityX }));
    },
  };
  const pan = usePanGesture(options);

  const moved = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <GestureDetector gesture={pan}>
      <View
        onPointerEnter={(event) => setHovered(event.nativeEvent.pointerType === "mouse")}
        onPointerLeave={() => setHovered(false)}
        style={[styles.row, mine && styles.mineRow]}
      >
        <View style={styles.holder}>
          <SwipeIcon x={x} direction={1} />
          <SwipeIcon x={x} direction={-1} />
          <Animated.View style={moved}>{children}</Animated.View>
          {/* The same action for a mouse or a keyboard, where swiping is not obvious. */}
          {WEB && enabled ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yanıtla"
              onPress={onReply}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              style={[
                styles.button,
                mine ? styles.mineButton : styles.theirButton,
                (hovered || focused) && styles.visible,
              ]}
            >
              <ReplyIcon />
            </Pressable>
          ) : null}
        </View>
      </View>
    </GestureDetector>
  );
}

// Waits behind the bubble, on the side the bubble moves away from.
function SwipeIcon({ x, direction }: { x: SharedValue<number>; direction: 1 | -1 }) {
  const shown = useAnimatedStyle(() => {
    const progress = interpolate(
      x.get() * direction,
      [ICON / 2, COMMIT],
      [0, 1],
      Extrapolation.CLAMP
    );
    return { opacity: progress, transform: [{ scale: 0.8 + 0.2 * progress }] };
  });

  return (
    <Animated.View
      style={[styles.icon, direction === 1 ? styles.leftIcon : styles.rightIcon, shown]}
    >
      <ReplyIcon color={colors.paper} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  mineRow: { justifyContent: "flex-end" },
  holder: { maxWidth: "80%" },
  icon: {
    position: "absolute",
    top: "50%",
    width: ICON,
    height: ICON,
    marginTop: -ICON / 2,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: ICON / 2,
    backgroundColor: colors.ink,
    pointerEvents: "none",
  },
  leftIcon: { left: 4 },
  rightIcon: { right: 4 },
  button: {
    position: "absolute",
    top: "50%",
    width: 44,
    height: 44,
    marginTop: -22,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    opacity: 0,
  },
  mineButton: { right: "100%", marginRight: 6 },
  theirButton: { left: "100%", marginLeft: 6 },
  visible: { opacity: 1 },
});
