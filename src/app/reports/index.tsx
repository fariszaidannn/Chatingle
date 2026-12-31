import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { ChoiceChips } from "@/components/choice-chips";
import { Column } from "@/components/column";
import { ReportRow } from "@/components/report-row";
import { ScreenHeader } from "@/components/screen-header";
import { ScreenMessage } from "@/components/screen-message";
import { reasonList, type ReportReason } from "@/data/report-reasons";
import { usePageTitle } from "@/hooks/use-page-title";
import { useReports } from "@/hooks/use-reports";
import { colors, fonts } from "@/theme";

const STATUSES = [
  ["open", "Bekleyen"],
  ["closed", "Karar verilen"],
  ["all", "Hepsi"],
] as const;
const REASONS: [ReportReason | "all", string][] = [["all", "Her neden"], ...reasonList];

export default function ReportList() {
  usePageTitle("Şikâyetler | Chatingle");
  const router = useRouter();
  const { reports, failed, reload } = useReports();
  const [status, setStatus] = useState<(typeof STATUSES)[number][0]>("open");
  const [reason, setReason] = useState<ReportReason | "all">("all");

  if (failed) return <ScreenMessage text="Şikâyetler yüklenemedi." onPress={reload} />;
  if (!reports) return <ScreenMessage text="Şikâyetler yükleniyor…" />;

  const shown = reports.filter(
    (report) =>
      (status === "all" || (report.decision === null) === (status === "open")) &&
      (reason === "all" || report.reason === reason)
  );

  return (
    <Column>
      <ScreenHeader title="Şikâyetler" onBack={() => router.dismissTo("/")} />
      <View style={styles.filters}>
        <ChoiceChips label="Durum" choices={STATUSES} chosen={status} onChoose={setStatus} />
        <ChoiceChips label="Neden" choices={REASONS} chosen={reason} onChoose={setReason} />
      </View>
      <FlatList
        data={shown}
        keyExtractor={(report) => String(report.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ReportRow
            report={item}
            onPress={() => router.navigate({ pathname: "/reports/[id]", params: { id: item.id } })}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {reports.length === 0 ? "Henüz hiç şikâyet yok." : "Bu seçime uyan şikâyet yok."}
          </Text>
        }
        ListFooterComponent={
          <Text accessibilityRole="button" onPress={reload} style={styles.reload}>
            Listeyi yenile
          </Text>
        }
      />
    </Column>
  );
}

const styles = StyleSheet.create({
  filters: { gap: 12, paddingHorizontal: 16, paddingBottom: 16 },
  list: { paddingHorizontal: 8, paddingBottom: 16 },
  empty: {
    ...fonts.regular,
    padding: 32,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
    textAlign: "center",
  },
  reload: {
    ...fonts.medium,
    alignSelf: "center",
    padding: 14,
    fontSize: 15,
    lineHeight: 22,
    color: colors.accent,
  },
});
