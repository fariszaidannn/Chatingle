// Colours come from Chatingle-UI.svg. The interface is ink on white,
// so the university logos are the only colour on the screen.
export const colors = {
  ink: "#202124",
  slate: "#616366", // secondary text and logo rings
  rule: "#96989b", // thin lines
  faint: "#b9bbbd", // list dividers and disabled icons
  tint: "#f3f3f3", // own messages and pressed areas
  paper: "#ffffff",
  wash: "#2021241a", // ink at 10%, behind a quoted message
};

// One font file per weight, so styles choose a family and never set fontWeight.
export const fonts = {
  regular: "FamiljenGrotesk_400Regular",
  bold: "FamiljenGrotesk_700Bold",
};

export const HEADER_HEIGHT = 72;
export const STROKE = 2;

// Wide windows show the list and the chat in one centred column.
export const COLUMN_WIDTH = 880;
