import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Column } from "@/components/column";
import { DecisionForm } from "@/components/decision-form";
import { decisionText } from "@/components/report-row";
import { ScreenHeader } from "@/components/screen-header";
import { ScreenMessage } from "@/components/screen-message";
import { reportReasons } from "@/data/report-reasons";
import { usePageTitle } from "@/hooks/use-page-title";
import { useReports } from "@/hooks/use-reports";
import { dayAndTime } from "@/lib/dates";
import { openReport, type Report, type ReportedMessage } from "@/lib/reports";
import { colors, fonts } from "@/theme";

// The link carries only the id. The report comes from the shared list, so it is always the newest
// version, also after a refresh.
export default function ReportPage() {
  usePageTitle("Şikâyet | Chatingle");
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { reports, failed, reload } = useReports();

  if (failed) return <ScreenMessage text="Şikâyet yüklenemedi." onPress={reload} />;
  if (!reports) return <ScreenMessage text="Şikâyet yükleniyor…" />;

  const report = reports.find((one) => String(one.id) === id);
  const goBack = () => router.dismissTo("/reports");
  if (!report) {
    return (
      <ScreenMessage text="Böyle bir şikâyet yok." action="Şikâyetlere dön" onPress={goBack} />
    );
  }
  return <OpenReport key={report.id} report={report} onBack={goBack} />;
}

function OpenReport({ report, onBack }: { report: Report; onBack: () => void }) {
  const [chat, setChat] = useState<{ messages: ReportedMessage[]; others: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    openReport(report.id).then((opened) => {
      if (!current) return;
      setChat(opened);
      setFailed(opened === null);
    });
    return () => {
      current = false;
    };
  }, [report.id, attempt]);

  if (failed) {
    return (
      <ScreenMessage
        text="Sohbetin kopyası yüklenemedi."
        onPress={() => {
          setFailed(false);
          setAttempt((count) => count + 1);
        }}
      />
    );
  }

  return (
    <Column>
      <ScreenHeader title={reportReasons[report.reason]} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.facts}>
          <Fact name="Durum" value={decisionText(report)} />
          <Fact name="Tarih" value={dayAndTime(report.created_at)} />
          <Fact name="Şikâyet eden" value={report.reporter_university} />
          <Fact name="Şikâyet edilen" value={report.reported_university} />
          {report.note ? <Fact name="Not" value={report.note} /> : null}
          {chat && chat.others > 0 ? (
            <Fact name="Aynı kişi hakkında" value={`${chat.others} şikâyet daha var`} />
          ) : null}
        </View>

        <Text accessibilityRole="header" style={styles.title}>
          Sohbet
        </Text>
        {chat === null ? <Text style={styles.muted}>Yükleniyor…</Text> : null}
        {chat?.messages.length === 0 ? (
          <Text style={styles.muted}>Bu sohbette hiç mesaj yazılmamış.</Text>
        ) : null}
        {chat?.messages.map((message) => (
          <View key={message.id} style={styles.message}>
            <Text style={[styles.author, message.from === "reported" && styles.reported]}>
              {message.from === "reported" ? "Şikâyet edilen" : "Şikâyet eden"},{" "}
              {dayAndTime(message.at)}
            </Text>
            <Text style={styles.text}>{message.text}</Text>
          </View>
        ))}

        <Text accessibilityRole="header" style={styles.title}>
          {report.decision === null ? "Karar ver" : "Kararı değiştir"}
        </Text>
        <DecisionForm report={report} onDeleted={onBack} />
      </ScrollView>
    </Column>
  );
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factName}>{name}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, paddingHorizontal: 16, paddingBottom: 32 },
  facts: { gap: 10, padding: 16, borderWidth: 1, borderColor: colors.line, borderRadius: 20 },
  fact: { flexDirection: "row", gap: 12 },
  factName: { ...fonts.regular, width: 128, fontSize: 14, lineHeight: 21, color: colors.muted },
  factValue: { ...fonts.regular, flex: 1, fontSize: 15, lineHeight: 21, color: colors.text },
  title: { ...fonts.medium, marginTop: 14, fontSize: 18, lineHeight: 24, color: colors.text },
  muted: { ...fonts.regular, fontSize: 15, lineHeight: 22, color: colors.muted },
  message: {
    gap: 2,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: colors.raised,
  },
  author: { ...fonts.medium, fontSize: 13, lineHeight: 18, color: colors.muted },
  reported: { color: colors.danger },
  text: { ...fonts.regular, fontSize: 16, lineHeight: 23, color: colors.text },
});
