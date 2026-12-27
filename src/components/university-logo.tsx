import { Image } from "expo-image";
import { universityLogos } from "@/data/university-logos";

type Props = { university: string; size: number };

// The university's name is always written next to the logo, so screen readers skip the picture.
export function UniversityLogo({ university, size }: Props) {
  const logo = universityLogos[university];
  if (!logo) return null;

  return (
    <Image
      source={logo}
      contentFit="contain"
      recyclingKey={university}
      accessible={false}
      alt=""
      style={{ width: size, height: size }}
    />
  );
}
