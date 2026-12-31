import { Link } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";
import { colors, fonts } from "@/theme";

// The two pages are plain files in "public", next to the app. "//" keeps the "http:" or "https:" of
// the page that is open. A phone has no such page, so there the whole address is needed.
const SITE: `//${string}` | `https://${string}` =
  Platform.OS === "web" ? `//${window.location.host}` : "https://www.fariszaidan.site";

export function LegalLinks() {
  return (
    <View style={styles.links}>
      <Link href={`${SITE}/gizlilik.html`} target="_blank" style={styles.link}>
        Gizlilik
      </Link>
      <Link href={`${SITE}/kosullar.html`} target="_blank" style={styles.link}>
        Kullanım koşulları
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  links: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: 12 },
  link: {
    ...fonts.regular,
    padding: 10,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
    textDecorationLine: "underline",
  },
});
