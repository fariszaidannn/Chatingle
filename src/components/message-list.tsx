import { type ReactElement, useRef, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { MessageBubble } from "@/components/message-bubble";
import { PillButton } from "@/components/pill-button";
import type { Message } from "@/lib/room";
import { CHAT_WIDTH } from "@/theme";

const END_MARGIN = 24; // this close to the last pixel still counts as "at the end"

type Props = {
  messages: Message[];
  seen: number; // the partner has read every message up to this id
  quoteOf: (id: number | undefined) => { author: string; text: string } | undefined;
  canReply: boolean;
  onReply: (id: number) => void;
  header: ReactElement;
  footer?: ReactElement;
};

// The messages of a chat. It follows the newest one, but never moves a student who has scrolled up
// to read an older one: they get a button instead.
export function MessageList({ messages, seen, quoteOf, canReply, onReply, header, footer }: Props) {
  const list = useRef<FlatList<Message>>(null);
  const contentHeight = useRef(0);
  const atEnd = useRef(true);
  const lastId = useRef<number>(undefined);
  const [unread, setUnread] = useState(false); // a new message arrived below the visible part

  // The list stops at its last pixel, so its whole height always means the end.
  function scrollToNewest() {
    list.current?.scrollToOffset({ offset: contentHeight.current, animated: false });
  }

  function onContentSizeChange(_width: number, height: number) {
    contentHeight.current = height;
    const last = messages.at(-1);
    const isNew = last !== undefined && last.id !== lastId.current;
    lastId.current = last?.id;

    if (atEnd.current || (isNew && last.mine)) scrollToNewest();
    else if (isNew) setUnread(true);
  }

  return (
    <View style={styles.fill}>
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(message) => String(message.id)}
        renderItem={({ item, index }) => (
          <MessageBubble
            text={item.text}
            time={item.time}
            mine={item.mine}
            read={item.id <= seen}
            first={messages[index - 1]?.mine !== item.mine}
            quote={quoteOf(item.replyTo)}
            canReply={canReply}
            onReply={() => onReply(item.id)}
          />
        )}
        ListHeaderComponent={header}
        ListHeaderComponentStyle={styles.top}
        ListFooterComponent={footer}
        onContentSizeChange={onContentSizeChange}
        onScroll={({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
          atEnd.current =
            contentSize.height - contentOffset.y - layoutMeasurement.height < END_MARGIN;
          if (atEnd.current) setUnread(false);
        }}
        // The keyboard and the quoted message make the list shorter.
        onLayout={() => {
          if (atEnd.current) scrollToNewest();
        }}
        keyboardShouldPersistTaps="handled"
        style={styles.fill}
        contentContainerStyle={styles.messages}
      />
      {unread ? (
        <View style={styles.unread}>
          <PillButton compact label="Yeni mesaj ↓" onPress={scrollToNewest} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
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
  unread: { position: "absolute", bottom: 12, alignSelf: "center" },
});
