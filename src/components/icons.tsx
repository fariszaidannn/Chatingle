import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "@/theme";

type Props = { color?: string };

const line = {
  fill: "none",
  strokeWidth: 2.35,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const outline = { stroke: colors.ink, strokeWidth: 2.35, strokeLinejoin: "round" } as const;

// The flag and the paper plane use the same paths as Chatingle-UI.svg.
export function FlagIcon({ color = colors.ink }: Props) {
  return (
    <Svg width={32} height={32} viewBox="-16 -16 32 32">
      <Path d="M-10 14V-13 M-10 -12H11L3 -4L11 4H-10" stroke={color} {...line} />
    </Svg>
  );
}

export function SendIcon({ color = colors.ink }: Props) {
  return (
    <Svg width={32} height={32} viewBox="-15 -16 32 32">
      <Path d="M-12 -12 L14 0 L-12 12 L-7 0 Z M-7 0 H13" stroke={color} {...line} />
    </Svg>
  );
}

export function CloseIcon({ color = colors.ink }: Props) {
  return (
    <Svg width={24} height={24} viewBox="-12 -12 24 24">
      <Path d="M-6.5 -6.5L6.5 6.5 M6.5 -6.5L-6.5 6.5" stroke={color} {...line} />
    </Svg>
  );
}

export function BackIcon({ color = colors.ink }: Props) {
  return (
    <Svg width={32} height={32} viewBox="-16 -16 32 32">
      <Path d="M12 0H-12 M-3 -9L-12 0L-3 9" stroke={color} {...line} />
    </Svg>
  );
}

export function SearchIcon({ color = colors.ink }: Props) {
  return (
    <Svg width={32} height={32} viewBox="-16 -16 32 32">
      <Circle cx={-2} cy={-2} r={8.5} stroke={color} {...line} />
      <Path d="M4.5 4.5L11 11" stroke={color} {...line} />
    </Svg>
  );
}

// The app's mark: a small version of the chat screen, their message and yours.
export function BrandMark() {
  return (
    <Svg width={46} height={36} viewBox="0 0 46 36">
      <Path d="M2 1.5H25Q29 1.5 29 5.5V11Q29 15 25 15H11.5Q7.5 15 7.5 11V7Z" fill={colors.paper} {...outline} />
      <Path d="M44 21H21Q17 21 17 25V30.5Q17 34.5 21 34.5H34.5Q38.5 34.5 38.5 30.5V26.5Z" {...outline} fill={colors.ink} />
    </Svg>
  );
}
