import { Redirect, useRouter } from "expo-router";
import { type ComponentRef, useRef, useState } from "react";
import { KeyboardAvoidingView, StyleSheet, Text, type TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChatHeader } from "@/components/chat-header";
import { DottedBackground } from "@/components/dotted-background";
import { MessageBar } from "@/components/message-bar";
import { MessageList } from "@/components/message-list";
import { Notice } from "@/components/notice";
import { Paused } from "@/components/paused";
import { PillButton } from "@/components/pill-button";
import { ReportDialog } from "@/components/report-dialog";
import { RulesDialog } from "@/components/rules-dialog";
import { Searching } from "@/components/searching";
import { StudentOnly } from "@/components/student-only";
import type { Profile } from "@/hooks/use-account";
import { useChatRoom } from "@/hooks/use-chat-room";
import { useLasting } from "@/hooks/use-lasting";
import { usePageTitle } from "@/hooks/use-page-title";
import { usePracticeRoom } from "@/hooks/use-practice-room";
import type { Room } from "@/lib/room";
import { colors, fonts } from "@/theme";

// A reload or a tunnel takes a few seconds. Somebody who is away for longer may not come back.
const AWAY_AFTER_MS = 20000;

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
  const router = useRouter();
  if (room.pause) {
    return (
      <Paused
        pause={room.pause}
        problem={room.problem}
        onRead={room.readWarning}
        onLeave={() => router.dismissTo("/")}
      />
    );
  }
  return <ChatRoom room={room} university={profile.name} practice={false} onSwitch={onSwitch} />;
}

function PracticeChat({ profile, onSwitch }: ChatProps) {
  const room = usePracticeRoom(profile.name);
  return <ChatRoom room={room} university={profile.name} practice onSwitch={onSwitch} />;
}

type RoomProps = { room: Room; university: string; practice: boolean; onSwitch: () => void };

function ChatRoom({ room, university, practice, onSwitch }: RoomProps) {
  // A student who waits in another tab sees there that somebody has come.
  usePageTitle(room.status === "searching" ? "Aranıyor… | Chatingle" : "Sohbet | Chatingle");
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [dialog, setDialog] = useState<"report" | "rules" | null>(null);
  const [replyTo, setReplyTo] = useState<number>(); // id of the message being answered

  const finished = room.status === "ended" || room.status === "reported";
  const away = useLasting(room.status === "open" && room.online !== true, AWAY_AFTER_MS);

  function partnerStatus() {
    if (finished) return "ayrıldı";
    if (away) return "bağlantısı koptu";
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

  // Under the messages, when there is nobody to answer any more.
  function ending() {
    if (room.status === "reported") return "Sohbet odası şikâyet edildi";
    if (room.status === "ended") return "Sohbet odası sonlandırıldı";
    return away ? "Karşındakinin bağlantısı koptu. Dönmesini bekleyebilirsin." : null;
  }
  const endingText = ending();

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
            <Searching
              problem={room.problem}
              practice={practice}
              onStop={() => router.dismissTo("/")}
              onPractice={onSwitch}
            />
          ) : (
            <MessageList
              messages={room.messages}
              seen={room.seen}
              quoteOf={quoteOf}
              canReply={room.status === "open"}
              onReply={reply}
              header={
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
              footer={
                endingText ? (
                  <View accessibilityLiveRegion="polite" style={styles.ending}>
                    <Notice>{endingText}</Notice>
                    <PillButton compact label="Yeni birini ara" onPress={skip} />
                  </View>
                ) : undefined
              }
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
        practice={practice}
        onClose={() => setDialog(null)}
        onReport={room.report}
      />
      <RulesDialog visible={dialog === "rules"} onClose={() => setDialog(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  fill: { flex: 1 },
  problem: {
    ...fonts.regular,
    paddingHorizontal: 16,
    paddingTop: 10,
    fontSize: 14,
    lineHeight: 20,
    color: colors.danger,
    textAlign: "center",
  },
  opening: { gap: 8 },
  link: { ...fonts.medium, color: colors.accent },
  ownUniversity: { ...fonts.medium, color: colors.text },
  ending: { alignItems: "center", gap: 14, marginTop: 24 },
});
