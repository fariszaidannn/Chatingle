import { Platform, Text, useWindowDimensions, View } from "react-native";
import { UniversityLogo } from "@/components/university-logo";

// iOS always centers the title. Leaving only this much room on each side
// puts the logo right after the back button, like on Android and the web.
const IOS_SIDE_SPACE = 64;

export function ChatTitle({ university }: { university: string }) {
  const { width } = useWindowDimensions();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        width: Platform.OS === "ios" ? width - IOS_SIDE_SPACE * 2 : undefined,
      }}
    >
      <UniversityLogo university={university} size={36} />
      <Text
        accessibilityRole="header"
        numberOfLines={2}
        style={{ flexShrink: 1, fontSize: 16, lineHeight: 20, fontWeight: "600", color: "black" }}
      >
        {university}
      </Text>
    </View>
  );
}
