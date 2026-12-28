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

export function ReplyIcon({ color = colors.ink }: Props) {
  return (
    <Svg width={20} height={20} viewBox="-13 -13 26 26">
      <Path d="M-3 -9L-10 -2L-3 5 M-10 -2H3Q10 -2 10 5V9" stroke={color} {...line} />
    </Svg>
  );
}

// One tick: delivered. Two ticks: read. Both use the paths of the Figma bubble kit.
export function TicksIcon({ read, color = colors.ink }: Props & { read: boolean }) {
  return (
    <Svg width={15} height={15} viewBox={read ? "0 0 60 60" : "0 0 15 15"}>
      {read ? (
        <>
          <Path
            d="M25.4439 44.3199C24.991 43.8672 24.9536 43.1454 25.3571 42.6482L27.3365 40.2096C27.8038 39.6339 28.6666 39.5891 29.1909 40.1134L29.5401 40.4626C30.0645 40.987 30.9275 40.9422 31.3947 40.3663L54.6421 11.7125C55.0771 11.1764 55.8643 11.0944 56.4004 11.5293L58.827 13.4981C59.3631 13.9331 59.4451 14.7204 59.0099 15.2565L31.825 48.7497C31.3578 49.3254 30.495 49.3702 29.9707 48.8459L25.4439 44.3199Z"
            fill={color}
          />
          <Path
            d="M2.13408 37.2614L13.7207 48.8459C14.245 49.3702 15.1078 49.3254 15.575 48.7497L42.76 15.2565C43.1951 14.7204 43.1131 13.9331 42.577 13.4981L40.1504 11.5293C39.6143 11.0944 38.8271 11.1764 38.3921 11.7125L15.1447 40.3663C14.6775 40.9422 13.8145 40.987 13.2901 40.4626L6.1114 33.2839C5.62324 32.7958 4.83179 32.7958 4.34363 33.2839L2.134 35.4935C1.64581 35.9817 1.64585 36.7733 2.13408 37.2614Z"
            fill={color}
          />
        </>
      ) : (
        <Path
          d="M0.53352 9.31535L3.43017 12.2115C3.56125 12.3425 3.77694 12.3313 3.89376 12.1874L10.69 3.81413C10.7988 3.6801 10.7783 3.48327 10.6442 3.37451L10.0376 2.88233C9.90357 2.7736 9.70677 2.7941 9.59804 2.92812L3.78618 10.0916C3.66937 10.2355 3.45362 10.2468 3.32253 10.1157L1.52785 8.32098C1.40581 8.19894 1.20795 8.19894 1.08591 8.32098L0.5335 8.87339C0.411453 8.99543 0.411462 9.19331 0.53352 9.31535Z"
          fill={color}
        />
      )}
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
