import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { LogoDisc } from "@/components/logo-disc";

type Props = {
  university: string;
  size: number;
  duration: number;
};

const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

// A coin with a logo on each side. It turns over every time `university` changes.
export function TurningLogo({ university, size, duration }: Props) {
  const rotation = useSharedValue(0);
  const [turns, setTurns] = useState(0);
  const [current, setCurrent] = useState(university);
  const [previous, setPrevious] = useState(university);

  if (university !== current) {
    setPrevious(current);
    setCurrent(university);
    setTurns(turns + 1);
  }

  useEffect(() => {
    if (turns === 0) return;
    // "Never" keeps the timing for people who prefer less motion: CoinSide fades for them.
    rotation.set(
      withTiming(turns * 180, { duration, easing: EASE_IN_OUT, reduceMotion: ReduceMotion.Never })
    );
  }, [turns, duration, rotation]);

  // The old logo stays on the side that turns away.
  const frontIsUp = turns % 2 === 0;

  return (
    <View style={{ width: size, height: size }}>
      <CoinSide rotation={rotation} offset={0} size={size} university={frontIsUp ? current : previous} />
      <CoinSide
        rotation={rotation}
        offset={180}
        size={size}
        university={frontIsUp ? previous : current}
      />
    </View>
  );
}

type SideProps = {
  rotation: SharedValue<number>;
  offset: number;
  size: number;
  university: string;
};

function CoinSide({ rotation, offset, size, university }: SideProps) {
  const reducedMotion = useReducedMotion();

  const style = useAnimatedStyle(() => {
    const angle = rotation.get() + offset;
    // 1 when this side faces the user, -1 when it faces away.
    const facing = Math.cos((angle * Math.PI) / 180);
    if (reducedMotion) return { opacity: (1 + facing) / 2 };
    return {
      opacity: facing > 0 ? 1 : 0,
      transform: [{ perspective: size * 6 }, { rotateY: `${angle}deg` }],
    };
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <LogoDisc university={university} size={size} />
    </Animated.View>
  );
}
