import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, StyleSheet, Text, View } from "react-native";
import { ChatHeader } from "@/components/chat-header";
import { Column } from "@/components/column";
import { MessageBar } from "@/components/message-bar";
import { MessageBubble } from "@/components/message-bubble";
import { PillButton } from "@/components/pill-button";
import { ReportDialog } from "@/components/report-dialog";
import { universityLogos } from "@/data/university-logos";
import { type Message, useChatRoom } from "@/hooks/use-chat-room";
import { usePageTitle } from "@/hooks/use-page-title";
import { colors, fonts } from "@/theme";

export default function Chat() {
  const { university } = useLocalSearchParams<{ university?: string }>();

  // The link can be opened without a university, or with a wrong one.
  if (!university || !(university in universityLogos)) return <Redirect href="/universities" />;
  return <ChatRoom university={university} />;
}

function ChatRoom({ university }: { university: string }) {
  usePageTitle("Sohbet | Chatingle");
  const router = useRouter();
  const room = useChatRoom(university);
  const list = useRef<FlatList<Message>>(null);
  const [reporting, setReporting] = useState(false);

  const finished = room.status === "ended" || room.status === "reported";

  function stopSearching() {
    if (router.canGoBack()) router.back();
    else router.replace("/universities");
  }

  function report() {
    setReporting(false);
    room.report();
  }

  return (
    <Column>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <ChatHeader
          partner={room.partner}
          status={finished ? "ayrıldı" : room.typing ? "yazıyor…" : "çevrimiçi"}
          canReport={room.status === "open" || room.status === "ended"}
          onReport={() => setReporting(true)}
        />

        {room.status === "searching" ? (
          <View style={styles.searching}>
            <Text accessibilityLiveRegion="polite" style={styles.searchingText}>
              Başka bir üniversiteden{"\n"}biri aranıyor.
            </Text>
            <PillButton compact label="Aramayı durdur" onPress={stopSearching} />
          </View>
        ) : (
          <FlatList
            ref={list}
            data={room.messages}
            keyExtractor={(message) => String(message.id)}
            renderItem={({ item, index }) => (
              <MessageBubble
                text={item.text}
                mine={item.mine}
                first={index === 0 || room.messages[index - 1].mine !== item.mine}
              />
            )}
            ListHeaderComponent={
              <Text style={styles.opening}>
                <Text style={styles.ownUniversity}>{university}</Text>
                {"\n"}öğrencisi olarak bağlandın.{"\n"}Bu bir deneme sohbeti, yanıtlar örnek.
              </Text>
            }
            ListFooterComponent={
              finished ? (
                <View accessibilityLiveRegion="polite" style={styles.notice}>
                  <Text style={styles.noticeText}>
                    {room.status === "reported"
                      ? "Sohbet odası şikâyet edildi"
                      : "Sohbet odası sonlandırıldı"}
                  </Text>
                </View>
              ) : undefined
            }
            // Keeps the newest message, and the notice under it, in view.
            onContentSizeChange={(_, height) =>
              list.current?.scrollToOffset({ offset: height, animated: false })
            }
            keyboardShouldPersistTaps="handled"
            style={styles.fill}
            contentContainerStyle={styles.messages}
          />
        )}

        <MessageBar
          status={room.status}
          shortcuts={!reporting}
          onSend={room.send}
          onSkip={room.skip}
        />
      </KeyboardAvoidingView>

      <ReportDialog visible={reporting} onClose={() => setReporting(false)} onReport={report} />
    </Column>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  searching: { flex: 1, alignItems: "center", justifyContent: "center", gap: 24, padding: 24 },
  searchingText: {
    fontFamily: fonts.regular,
    fontSize: 18,
    lineHeight: 26,
    color: colors.slate,
    textAlign: "center",
  },
  messages: {
    flexGrow: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 28,
  },
  opening: {
    alignSelf: "center",
    maxWidth: 420,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.slate,
    textAlign: "center",
  },
  ownUniversity: { fontFamily: fonts.bold, color: colors.ink },
  notice: {
    alignSelf: "center",
    marginTop: 36,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: colors.rule,
    borderRadius: 999,
  },
  noticeText: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 20, color: colors.slate },
});
