import { useEffect, useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { LogoDisc } from "@/components/logo-disc";
import universities from "@/data/universities.json";
import { shuffle } from "@/lib/shuffle";
import { colors } from "@/theme";

// How many logo widths each row moves in a second. The rows differ a little,
// so the same logos never stay above each other.
const ROW_SPEEDS = [0.3, 0.25, 0.34];

// Logos leave and enter this far outside the screen, so nobody sees them change.
const HIDDEN_EDGE = 1.5;

// Rows on the screen and logos next to each other, as in Chatingle-UI.svg.
function layoutFor(width: number) {
  if (width >= 1200) return { rows: 2, columns: 7 };
  if (width >= 640) return { rows: 2, columns: 5 };
  return { rows: 3, columns: 4 };
}

export function LogoWall({ running }: { running: boolean }) {
  const { width, height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const [deck] = useState(() => shuffle(universities.map((university) => university.name)));
  // People who prefer less motion start with a still wall and can press it to move.
  const [paused, setPaused] = useState(reducedMotion);

  const { rows, columns } = layoutFor(width);
  const pitch = width / (columns + 0.12); // from the middle of one logo to the next
  const size = Math.round(Math.max(40, Math.min(pitch * 0.58, height * 0.112)));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={paused ? "Logoları hareket ettir" : "Logoları durdur"}
      onPress={() => setPaused(!paused)}
      style={[styles.band, { paddingVertical: size * 0.32, gap: size * 0.24 }]}
    >
      {Array.from({ length: rows }, (_, row) => (
        <SlidingRow
          key={row}
          names={deck.filter((_, index) => index % rows === row)}
          // The first row goes right, the second left, the third right.
          direction={row % 2 === 0 ? 1 : -1}
          speed={ROW_SPEEDS[row]}
          // Every second row starts half a step further, which makes the staggered pattern.
          start={row % 2 === 0 ? 0.56 : 1.06}
          count={Math.ceil(width / pitch) + 2 * HIDDEN_EDGE}
          pitch={pitch}
          size={size}
          moving={running && !paused}
        />
      ))}
    </Pressable>
  );
}

type RowProps = {
  names: string[];
  direction: 1 | -1;
  speed: number;
  start: number;
  count: number; // logos in this row, with the hidden ones at both ends
  pitch: number;
  size: number;
  moving: boolean;
};

function SlidingRow({ names, direction, speed, start, count, pitch, size, moving }: RowProps) {
  // Distance in logo steps, not pixels, so turning the phone does not make the row jump.
  const distance = useSharedValue(start);

  const frame = useFrameCallback(({ timeSincePreviousFrame }) => {
    // The limit prevents a jump after the browser tab was in the background.
    const seconds = Math.min(timeSincePreviousFrame ?? 0, 100) / 1000;
    distance.set(distance.get() + direction * speed * seconds);
  }, false);

  useEffect(() => {
    frame.setActive(moving);
  }, [frame, moving]);

  return (
    <View style={{ height: size }}>
      {Array.from({ length: count }, (_, index) => (
        <SlidingLogo
          key={index}
          names={names}
          index={index}
          count={count}
          distance={distance}
          pitch={pitch}
          size={size}
        />
      ))}
    </View>
  );
}

type LogoProps = {
  names: string[];
  index: number;
  count: number;
  distance: SharedValue<number>;
  pitch: number;
  size: number;
};

// A logo that leaves on one side comes back on the other side as a new university,
// so a few views are enough to show all of them.
function SlidingLogo({ names, index, count, distance, pitch, size }: LogoProps) {
  const [lap, setLap] = useState(0);

  useAnimatedReaction(
    () => Math.floor((index + distance.get()) / count),
    (current, previous) => {
      if (current !== previous) scheduleOnRN(setLap, current);
    }
  );

  const style = useAnimatedStyle(() => {
    const steps = index + distance.get();
    const place = steps - Math.floor(steps / count) * count; // always between 0 and count
    return { transform: [{ translateX: (place - HIDDEN_EDGE) * pitch }] };
  });

  return (
    <Animated.View style={[styles.logo, { width: pitch }, style]}>
      <LogoDisc
        university={names[(index + Math.abs(lap) * count) % names.length]}
        size={size}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  band: {
    borderTopWidth: 1.6,
    borderBottomWidth: 1.6,
    borderColor: colors.rule,
    overflow: "hidden",
  },
  logo: { position: "absolute", top: 0, left: 0, alignItems: "center" },
});
