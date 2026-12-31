import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { IconButton } from "@/components/icon-button";
import { FlagIcon, WaveIcon } from "@/components/icons";
import { TurningLogo } from "@/components/turning-logo";
import universities from "@/data/universities.json";
import { inCity } from "@/lib/in-city";
import type { Partner } from "@/lib/room";
import { shuffle } from "@/lib/shuffle";
import { CHAT_WIDTH, colors, fonts, HEADER_HEIGHT } from "@/theme";

type Props = {
  partner: Partner | null; // null while searching
  status: "bağlanıyor…" | "çevrimiçi" | "yazıyor…" | "çevrimdışı" | "bağlantısı koptu" | "ayrıldı";
  canWave: boolean;
  onWave: () => void;
  canReport: boolean;
  onReport: () => void;
};

const LONG_NAME = 26; // longer names are written smaller, on two lines

export function ChatHeader({ partner, status, canWave, onWave, canReport, onReport }: Props) {
  const passing = usePassingUniversity(partner === null);
  const long = partner !== null && partner.name.length > LONG_NAME;
  const here = status === "çevrimiçi" || status === "yazıyor…";

  return (
    <View style={styles.header}>
      <TurningLogo university={partner?.name ?? passing} size={44} duration={520} />
      <View style={styles.text}>
        <Text
          accessibilityRole="header"
          numberOfLines={2}
          style={[styles.name, long && styles.longName]}
        >
          {partner?.name ?? "Eşleşiyorsun"}
        </Text>
        {partner ? (
          <View accessibilityLiveRegion="polite" style={styles.details}>
            <Text style={[styles.detail, here && styles.online]}>{status}</Text>
            <Text numberOfLines={1} style={[styles.detail, styles.city]}>
              {inCity(partner.city)} öğrenci
            </Text>
          </View>
        ) : null}
      </View>
      <IconButton plain label="Selam ver" onPress={onWave} disabled={!canWave}>
        <WaveIcon color={canWave ? colors.accent : colors.faint} />
      </IconButton>
      <IconButton plain label="Sohbeti şikâyet et" onPress={onReport} disabled={!canReport}>
        <FlagIcon color={canReport ? colors.muted : colors.faint} />
      </IconButton>
    </View>
  );
}

// While searching, the coin from the landing page keeps turning until it lands on a match.
function usePassingUniversity(searching: boolean) {
  const [names] = useState(() => shuffle(universities.map((university) => university.name)));
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!searching) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % names.length), 700);
    return () => clearInterval(timer);
  }, [searching, names]);

  return names[index];
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    maxWidth: CHAT_WIDTH,
    height: HEADER_HEIGHT,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 14,
    paddingRight: 6,
  },
  text: { flex: 1, paddingHorizontal: 12 },
  name: { ...fonts.medium, fontSize: 17, lineHeight: 22, color: colors.text },
  longName: { fontSize: 15, lineHeight: 18 },
  details: { flexDirection: "row", gap: 8 },
  detail: { ...fonts.regular, fontSize: 14, lineHeight: 19, color: colors.muted },
  city: { flexShrink: 1 }, // on a narrow phone the end of the city is cut off, not the header
  online: { color: colors.online },
});
