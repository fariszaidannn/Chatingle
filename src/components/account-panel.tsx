import { StyleSheet, Text, View } from "react-native";
import { StudentCard } from "@/components/student-card";
import type { Profile } from "@/hooks/use-account";
import { colors, fonts } from "@/theme";

type Props = {
  profile: Profile;
  onReports: () => void;
  onSignOut: () => void;
  onDelete: () => void;
};

// The signed-in student on the landing page: how others see them, and what they can do.
export function AccountPanel({ profile, onReports, onSignOut, onDelete }: Props) {
  return (
    <View style={styles.panel}>
      <Text style={styles.text}>Karşındaki seni böyle görür:</Text>
      <StudentCard name={profile.name} city={profile.city} />
      <View style={styles.links}>
        {profile.moderator ? (
          <Text accessibilityRole="button" onPress={onReports} style={styles.link}>
            Şikâyetler
          </Text>
        ) : null}
        <Text accessibilityRole="button" onPress={onSignOut} style={styles.link}>
          Çıkış yap
        </Text>
        <Text accessibilityRole="button" onPress={onDelete} style={[styles.link, styles.delete]}>
          Hesabımı sil
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { alignItems: "center", marginTop: 28 },
  text: {
    ...fonts.regular,
    marginBottom: 10,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  links: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 4 },
  link: { ...fonts.medium, padding: 10, fontSize: 15, lineHeight: 22, color: colors.accent },
  delete: { color: colors.muted },
});
