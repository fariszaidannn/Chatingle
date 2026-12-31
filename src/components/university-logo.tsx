import { Image } from "expo-image";
import { View } from "react-native";
import { universityLogos } from "@/data/university-logos";

type Props = { university: string; size: number };

// The university's name is always written next to the logo, so screen readers skip the picture. It
// is hidden with a View, because expo-image leaves out an empty "alt" on the web.
export function UniversityLogo({ university, size }: Props) {
  const logo = universityLogos[university];
  if (!logo) return null;

  return (
    <View aria-hidden>
      <Image
        source={logo}
        contentFit="contain"
        recyclingKey={university}
        style={{ width: size, height: size }}
      />
    </View>
  );
}
