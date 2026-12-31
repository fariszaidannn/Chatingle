import { Pressable, StyleSheet, Text, View } from "react-native";
import { reportReasons } from "@/data/report-reasons";
import { dayAndTime } from "@/lib/dates";
import { type Decision, isBanned, type Report } from "@/lib/reports";
import { colors, fonts } from "@/theme";

type Props = { report: Report; onPress: () => void };

export function ReportRow({ report, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.row,
        (pressed || hovered) && styles.active,
      ]}
    >
      <View style={styles.top}>
        <Text style={styles.reason}>{reportReasons[report.reason]}</Text>
        <Text style={[styles.decision, report.decision === null && styles.open]}>
          {decisionText(report)}
        </Text>
      </View>
      <Text style={styles.detail}>
        {report.reported_university} öğrencisi hakkında, {dayAndTime(report.created_at)}
      </Text>
      {report.note ? (
        <Text numberOfLines={1} style={styles.detail}>
          “{report.note}”
        </Text>
      ) : null}
    </Pressable>
  );
}

export function decisionText(report: Decision): string {
  if (report.decision === null) return "Bekliyor";
  if (report.decision === "none") return "İşlem yok";
  if (report.decision === "warning") return "Uyarıldı";
  return isBanned(report) ? "Yasaklı" : "Yasak bitti";
}

const styles = StyleSheet.create({
  row: { gap: 3, paddingHorizontal: 12, paddingVertical: 13, borderRadius: 16, outlineOffset: -3 },
  active: { backgroundColor: colors.raised },
  top: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  reason: { ...fonts.medium, flexShrink: 1, fontSize: 16, lineHeight: 22, color: colors.text },
  decision: { ...fonts.medium, fontSize: 14, lineHeight: 22, color: colors.muted },
  open: { color: colors.accent },
  detail: { ...fonts.regular, fontSize: 14, lineHeight: 20, color: colors.muted },
});
