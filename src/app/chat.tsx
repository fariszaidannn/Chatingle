import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { type ComponentRef, useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, StyleSheet, Text, type TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChatHeader } from "@/components/chat-header";
import { DottedBackground } from "@/components/dotted-background";
import { MessageBar } from "@/components/message-bar";
import { MessageBubble } from "@/components/message-bubble";
import { Notice } from "@/components/notice";
import { PillButton } from "@/components/pill-button";
import { ReportDialog } from "@/components/report-dialog";
import { RulesDialog } from "@/components/rules-dialog";
import { universityLogos } from "@/data/university-logos";
import { type Message, useChatRoom } from "@/hooks/use-chat-room";
import { usePageTitle } from "@/hooks/use-page-title";
import { hasAcceptedRules } from "@/lib/rules-consent";
import { CHAT_WIDTH, colors, fonts } from "@/theme";

export default function Chat() {
  const { university } = useLocalSearchParams<{ university?: string }>();

  // The link can be opened without a university, or with a wrong one.
  if (!university || !(university in universityLogos)) return <Redirect href="/universities" />;
  if (!hasAcceptedRules()) {
    return <Redirect href={{ pathname: "/rules", params: { university } }} />;
  }
  return <ChatRoom university={university} />;
}

function ChatRoom({ university }: { university: string }) {
  usePageTitle("Sohbet | Chatingle");
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const room = useChatRoom(university);
  const list = useRef<FlatList<Message>>(null);
  const contentHeight = useRef(0);
  const atEnd = useRef(true);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [dialog, setDialog] = useState<"report" | "rules" | null>(null);
  const [replyTo, setReplyTo] = useState<number>(); // id of the message being answered

  const finished = room.status === "ended" || room.status === "reported";

  function quoteOf(id: number | undefined) {
    const message = id === undefined ? undefined : room.messages[id];
    if (!message) return undefined;
    return { author: message.mine ? "Sen" : (room.partner?.name ?? ""), text: message.text };
  }

  function reply(id: number) {
    setReplyTo(id);
    input.current?.focus();
  }

  function send(text: string) {
    room.send(text, replyTo);
    setReplyTo(undefined);
  }

  function skip() {
    setReplyTo(undefined);
    room.skip();
  }

  // The list stops at its last pixel, so its whole height always means the end.
  function scrollToNewest() {
    list.current?.scrollToOffset({ offset: contentHeight.current, animated: false });
  }

  function stopSearching() {
    if (router.canGoBack()) router.back();
    else router.replace("/universities");
  }

  function report() {
    setDialog(null);
    room.report();
  }

  return (
    <View style={[styles.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <ChatHeader
          partner={room.partner}
          status={finished ? "ayrıldı" : room.typing ? "yazıyor…" : "çevrimiçi"}
          canWave={room.status === "open" && !room.messages.some((message) => message.mine)}
          onWave={() => send("Selam!")}
          canReport={room.status === "open" || room.status === "ended"}
          onReport={() => setDialog("report")}
        />

        <View style={styles.fill}>
          <DottedBackground />
          {room.status === "searching" ? (
            <View style={styles.searching}>
              <Text accessibilityLiveRegion="polite" style={styles.searchingText}>
                Başka bir üniversiteden{"\n"}biri aranıyor.
              </Text>
              <PillButton compact kind="quiet" label="Aramayı durdur" onPress={stopSearching} />
            </View>
          ) : (
            <FlatList
              ref={list}
              data={room.messages}
              keyExtractor={(message) => String(message.id)}
              renderItem={({ item, index }) => (
                <MessageBubble
                  text={item.text}
                  time={item.time}
                  mine={item.mine}
                  read={item.id < room.seen}
                  first={room.messages[index - 1]?.mine !== item.mine}
                  quote={quoteOf(item.replyTo)}
                  canReply={room.status === "open"}
                  onReply={() => reply(item.id)}
                />
              )}
              ListHeaderComponent={
                <View style={styles.opening}>
                  <Notice>
                    Kibar ol. Cinsel sohbet yasak, başlatanı şikâyet et.{" "}
                    <Text
                      accessibilityRole="button"
                      onPress={() => setDialog("rules")}
                      style={styles.link}
                    >
                      Kurallar
                    </Text>
                  </Notice>
                  <Notice>
                    <Text style={styles.ownUniversity}>{university}</Text> öğrencisi olarak bağlandın.
                    Bu bir deneme sohbeti, yanıtlar örnek.
                  </Notice>
                </View>
              }
              ListHeaderComponentStyle={styles.top}
              ListFooterComponent={
                finished ? (
                  <View accessibilityLiveRegion="polite" style={styles.ending}>
                    <Notice>
                      {room.status === "reported"
                        ? "Sohbet odası şikâyet edildi"
                        : "Sohbet odası sonlandırıldı"}
                    </Notice>
                  </View>
                ) : undefined
              }
              // Keeps the newest message, and the notice under it, in view.
              onContentSizeChange={(_, height) => {
                contentHeight.current = height;
                scrollToNewest();
              }}
              // The keyboard and the quoted message make the list shorter. Someone who was reading
              // the newest message stays there; someone who scrolled up is not moved.
              onScroll={({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
                atEnd.current =
                  contentSize.height - contentOffset.y - layoutMeasurement.height < 24;
              }}
              onLayout={() => {
                if (atEnd.current) scrollToNewest();
              }}
              keyboardShouldPersistTaps="handled"
              style={styles.fill}
              contentContainerStyle={styles.messages}
            />
          )}
        </View>

        <MessageBar
          status={room.status}
          shortcuts={dialog === null}
          input={input}
          reply={(room.status === "open" && quoteOf(replyTo)) || null}
          onCancelReply={() => setReplyTo(undefined)}
          onSend={send}
          onSkip={skip}
        />
      </KeyboardAvoidingView>

      <ReportDialog
        visible={dialog === "report"}
        onClose={() => setDialog(null)}
        onReport={report}
      />
      <RulesDialog visible={dialog === "rules"} onClose={() => setDialog(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  fill: { flex: 1 },
  searching: { flex: 1, alignItems: "center", justifyContent: "center", gap: 20, padding: 24 },
  searchingText: {
    ...fonts.regular,
    fontSize: 17,
    lineHeight: 25,
    color: colors.muted,
    textAlign: "center",
  },
  messages: {
    flexGrow: 1,
    width: "100%",
    maxWidth: CHAT_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 18,
  },
  // Pushes the messages down to the message bar while there are only a few of them.
  top: { marginBottom: "auto" },
  opening: { gap: 8 },
  link: { ...fonts.medium, color: colors.accent },
  ownUniversity: { ...fonts.medium, color: colors.text },
  ending: { marginTop: 24 },
});
