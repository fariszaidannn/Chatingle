import { Platform, type TextStyle } from "react-native";

// Soft greens and greys on a dark page. Nothing is pure black or pure white, except behind the
// logos, because strong contrast is what tires the eyes in a long conversation.
export const colors = {
  page: "#141b1e", // screens, the chat header and the message bar
  canvas: "#0e1416", // behind the messages, a little darker than the page
  dot: "#212d31", // the pattern on the canvas
  raised: "#202b2f", // buttons, text boxes, dialogs and the partner's messages
  pressed: "#2c3a3f", // the same areas while pointed at or pressed
  line: "#273337", // dividers
  text: "#e3eae9",
  muted: "#9cabae", // secondary text
  faint: "#5f6e72", // disabled text and icons
  own: "#1f5250", // own messages
  ownMuted: "#aacfca", // the time on own messages
  accent: "#83cdc1", // links, quotes and read ticks
  online: "#7fd0a0",
  danger: "#f0a093", // the second press of Skip, and reporting
  paper: "#ffffff", // the logos are drawn for a white background
  wash: "#e3eae914", // text at 8%, behind a quoted message
};

const web = Platform.OS === "web";

// SF Pro belongs to Apple. Apple devices already have it, but its licence does not allow
// publishing the files with an app. Every other device gets Inter, the closest free font.
export const hasSanFrancisco =
  Platform.OS === "ios" || (web && /Mac|iPhone|iPad/.test(navigator.userAgent));

function font(fontWeight: "400" | "500", inter: string): TextStyle {
  if (hasSanFrancisco) return { fontFamily: "System", fontWeight };
  // A computer where somebody installed SF Pro Display uses that copy. Its letters are drawn for
  // titles, so small text needs a little more space between them.
  if (web) {
    return { fontFamily: `"SF Pro Display", ${inter}, sans-serif`, fontWeight, letterSpacing: 0.2 };
  }
  return { fontFamily: inter };
}

// Used as ...fonts.regular inside a style. There is no bold: medium is the heaviest weight.
export const fonts = {
  regular: font("400", "Inter_400Regular"),
  medium: font("500", "Inter_500Medium"),
};

export const HEADER_HEIGHT = 68;

// In a wide window the content stays in the middle, and these are its widest sizes.
export const COLUMN_WIDTH = 560; // lists and texts
export const CHAT_WIDTH = 880;
