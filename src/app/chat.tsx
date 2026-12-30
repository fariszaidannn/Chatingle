import { Redirect, useRouter } from "expo-router";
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
import { StudentOnly } from "@/components/student-only";
import type { Profile } from "@/hooks/use-account";
import { useChatRoom } from "@/hooks/use-chat-room";
import { usePageTitle } from "@/hooks/use-page-title";
import { usePracticeRoom } from "@/hooks/use-practice-room";
import type { Message, Room } from "@/lib/room";
import { CHAT_WIDTH, colors, fonts } from "@/theme";

export default function Chat() {
  const [practice, setPractice] = useState(false);

  return (
    <StudentOnly>
      {(profile) => {
        if (!profile.acceptedRules) return <Redirect href="/rules" />;
        const Chosen = practice ? PracticeChat : RealChat;
        return <Chosen profile={profile} onSwitch={() => setPractice(!practice)} />;
      }}
    </StudentOnly>
  );
}

type ChatProps = { profile: Profile; onSwitch: () => void }; // between the real and the practice chat

function RealChat({ profile, onSwitch }: ChatProps) {
  const room = useChatRoom(profile.id);
  return <ChatRoom room={room} university={profile.name} practice={false} onSwitch={onSwitch} />;
}

function PracticeChat({ profile, onSwitch }: ChatProps) {
  const room = usePracticeRoom(profile.name);
  return <ChatRoom room={room} university={profile.name} practice onSwitch={onSwitch} />;
}

type RoomProps = { room: Room; university: string; practice: boolean; onSwitch: () => void };

function ChatRoom({ room, university, practice, onSwitch }: RoomProps) {
  usePageTitle("Sohbet | Chatingle");
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const list = useRef<FlatList<Message>>(null);
  const contentHeight = useRef(0);
  const atEnd = useRef(true);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [dialog, setDialog] = useState<"report" | "rules" | null>(null);
  const [replyTo, setReplyTo] = useState<number>(); // id of the message being answered

  const finished = room.status === "ended" || room.status === "reported";

  function partnerStatus() {
    if (finished) return "ayrıldı";
    if (room.typing) return "yazıyor…";
    if (room.online === null) return "bağlanıyor…";
    return room.online ? "çevrimiçi" : "çevrimdışı";
  }

  function quoteOf(id: number | undefined) {
    const message = room.messages.find((sent) => sent.id === id);
    if (!message) return undefined;
    return { author: message.mine ? "Sen" : (room.partner?.name ?? ""), text: message.text };
  }

  function reply(id: number) {
    setReplyTo(id);
    input.current?.focus();
  }

  async function send(text: string) {
    setReplyTo(undefined);
    const sent = await room.send(text, replyTo);
    if (!sent) setReplyTo(replyTo);
    return sent;
  }

  function skip() {
    setReplyTo(undefined);
    room.skip();
  }

  // The list stops at its last pixel, so its whole height always means the end.
  function scrollToNewest() {
    list.current?.scrollToOffset({ offset: contentHeight.current, animated: false });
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
          status={partnerStatus()}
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
                {room.problem ?? "Başka bir üniversiteden\nbiri aranıyor."}
              </Text>
              <PillButton compact kind="quiet" label="Aramayı durdur" onPress={() => router.dismissTo("/")} />
              {practice ? null : (
                <Text accessibilityRole="button" onPress={onSwitch} style={styles.practice}>
                  Kimse yoksa örnek sohbeti dene
                </Text>
              )}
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
                  read={item.id <= room.seen}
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
                  </Notice>
                  {practice ? (
                    <Notice>
                      Bu bir örnek sohbet. Karşında gerçek biri yok, yazdıkların kaydedilmez.{" "}
                      <Text accessibilityRole="button" onPress={onSwitch} style={styles.link}>
                        Gerçek birini ara
                      </Text>
                    </Notice>
                  ) : null}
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

        {room.problem && room.status !== "searching" ? (
          <Text accessibilityLiveRegion="polite" style={styles.problem}>
            {room.problem}
          </Text>
        ) : null}

        <MessageBar
          status={room.status}
          shortcuts={dialog === null}
          input={input}
          reply={(room.status === "open" && quoteOf(replyTo)) || null}
          onCancelReply={() => setReplyTo(undefined)}
          onType={room.type}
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
  practice: { ...fonts.medium, padding: 10, fontSize: 15, lineHeight: 22, color: colors.accent },
  problem: {
    ...fonts.regular,
    paddingHorizontal: 16,
    paddingTop: 10,
    fontSize: 14,
    lineHeight: 20,
    color: colors.danger,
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
