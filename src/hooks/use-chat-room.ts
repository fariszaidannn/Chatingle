import type { RealtimeChannel } from "@supabase/supabase-js";
import { useEffect, useRef, useState } from "react";
import {
  type Chat,
  findChat,
  leaveChat,
  loadChat,
  type MessageRow,
  reportChat,
  sendMessage,
} from "@/lib/chats";
import { clock, type Message, type Room } from "@/lib/room";
import { supabase } from "@/lib/supabase";

// Keep this well under 10 seconds: after that, find_chat thinks this student has closed the app.
const SEARCH_EVERY_MS = 3000;
const TYPING_MS = 3000; // how long "yazıyor…" stays after the last key

const OFFLINE = "Bağlantı kurulamadı. Yeniden deneniyor…";
const NOT_SENT = "Mesajın gönderilemedi. İnternetini kontrol edip tekrar dene.";
const NOT_LEFT = "Sohbetten çıkılamadı. İnternetini kontrol edip tekrar dene.";
const NOT_REPORTED = "Şikâyetin kaydedilemedi. İnternetini kontrol edip tekrar dene.";

// What each student shares with the other one while both are connected.
type Presence = { seen: number; typing: boolean };

type State = Pick<Room, "status" | "online" | "typing" | "seen" | "messages"> & {
  chat: Chat | null;
};

const emptyState: State = {
  status: "searching",
  chat: null,
  online: null,
  typing: false,
  seen: 0,
  messages: [],
};

// Adds rows from the database. The same message can arrive twice, for example once as the answer to
// sending it and once from Realtime, so the ones that are already in the list are left out.
function withRows(messages: Message[], rows: MessageRow[], me: string): Message[] {
  const added = rows
    .filter((row) => !messages.some((message) => message.id === row.id))
    .map((row) => ({
      id: row.id,
      mine: row.sender === me,
      text: row.text,
      time: clock(new Date(row.created_at)),
      replyTo: row.reply_to ?? undefined,
    }));
  return [...messages, ...added].sort((one, other) => one.id - other.id);
}

// A chat that is already reported stays reported when the database says it has ended.
function ended(state: State): State {
  return state.status === "open" ? { ...state, status: "ended", typing: false } : state;
}

export function useChatRoom(me: string): Room {
  const [state, setState] = useState(emptyState);
  const [typing, setTyping] = useState(false); // whether I am writing
  const [problem, setProblem] = useState<string | null>(null);
  const [connections, setConnections] = useState(0); // goes up each time Realtime (re)connects
  const channel = useRef<RealtimeChannel | null>(null); // null while not connected
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const { status, chat, messages } = state;
  const searching = status === "searching";
  const newest = messages.at(-1)?.id ?? 0;

  // Ask for a chat every few seconds until there is one.
  useEffect(() => {
    if (!searching) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    async function search() {
      const found = await findChat(me);
      if (stopped) return;
      setProblem(found.failed ? OFFLINE : null);
      if (found.chat) setState({ ...emptyState, status: "open", chat: found.chat });
      else timer = setTimeout(search, SEARCH_EVERY_MS);
    }

    search();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [searching, me]);

  // Listen to the chat.
  useEffect(() => {
    if (!chat) return;

    // An answer can arrive after a skip. It must not end up in the next chat.
    const update = (change: (current: State) => State) =>
      setState((current) => (current.chat === chat ? change(current) : current));

    const live = supabase.channel(`chat:${chat.id}`, {
      // "wait" connects only when new messages are really coming in, so none is missed in between.
      config: { presence: { key: me }, postgres_changes_options: { wait: true } },
    });

    // Also runs after a lost connection, and brings the messages that were written meanwhile.
    async function catchUp(id: string) {
      const saved = await loadChat(id);
      if (!saved) return setProblem(OFFLINE);
      update((current) => {
        const next = { ...current, messages: withRows(current.messages, saved.messages, me) };
        return saved.ended_at ? ended(next) : next;
      });
    }

    live
      .on<MessageRow>(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `chat_id=eq.${chat.id}` },
        ({ new: row }) =>
          update((current) => ({ ...current, messages: withRows(current.messages, [row], me) }))
      )
      .on<{ ended_at: string | null }>(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "chats", filter: `id=eq.${chat.id}` },
        ({ new: row }) => row.ended_at && update(ended)
      )
      .on("presence", { event: "sync" }, () => {
        const partner = live.presenceState<Presence>()[chat.partnerId]?.at(-1);
        update((current) => ({
          ...current,
          online: partner ? true : current.online === null ? null : false,
          typing: partner?.typing ?? false,
          seen: Math.max(current.seen, partner?.seen ?? 0),
        }));
      })
      .subscribe((result) => {
        if (result === "SUBSCRIBED") {
          channel.current = live;
          setConnections((count) => count + 1);
          setProblem(null);
          catchUp(chat.id);
        } else if (result !== "CLOSED") {
          setProblem(OFFLINE); // Realtime tries again by itself
        }
      });

    return () => {
      channel.current = null;
      supabase.removeChannel(live);
    };
  }, [chat, me]);

  // Tell the partner what I have read and whether I am writing.
  useEffect(() => {
    channel.current?.track({ seen: newest, typing } satisfies Presence);
  }, [connections, newest, typing]);

  // Leaving the screen leaves the chat. Reloading the page does not run this, so it can go on.
  useEffect(
    () => () => {
      clearTimeout(typingTimer.current);
      leaveChat();
    },
    []
  );

  function stopTyping() {
    clearTimeout(typingTimer.current);
    setTyping(false);
  }

  return {
    status,
    messages,
    problem,
    partner: chat?.partner ?? null,
    online: state.online,
    typing: state.typing,
    seen: state.seen,

    type: () => {
      setTyping(true);
      clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => setTyping(false), TYPING_MS);
    },

    send: async (text, replyTo) => {
      if (!chat) return false;
      stopTyping();
      const row = await sendMessage(chat.id, text, replyTo);
      setProblem(row ? null : NOT_SENT);
      if (!row) return false;
      setState((current) =>
        current.chat === chat
          ? { ...current, messages: withRows(current.messages, [row], me) }
          : current
      );
      return true;
    },

    skip: async () => {
      stopTyping();
      // The old chat has to end first, because find_chat returns a chat that is still open.
      if (status === "open" && !(await leaveChat())) return setProblem(NOT_LEFT);
      setProblem(null);
      setState(emptyState);
    },

    report: async () => {
      if (!chat) return;
      stopTyping();
      if (!(await reportChat(chat.id)) || !(await leaveChat())) return setProblem(NOT_REPORTED);
      setProblem(null);
      setState((current) => (current.chat === chat ? { ...current, status: "reported" } : current));
    },
  };
}
