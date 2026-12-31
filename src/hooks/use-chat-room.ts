import type { RealtimeChannel } from "@supabase/supabase-js";
import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import {
  acceptWarning,
  type Chat,
  findChat,
  leaveChat,
  loadChat,
  type MessageRow,
  type Pause,
  reportChat,
  sendMessage,
  stillHere,
} from "@/lib/chats";
import { clock, type Message, type Room } from "@/lib/room";
import { supabase } from "@/lib/supabase";

// Keep this well under 10 seconds: after that, find_chat thinks this student has closed the app.
const SEARCH_EVERY_MS = 3000;
// find_chat and still_here end a chat when one of the students has been silent for 2 minutes.
const STAY_EVERY_MS = 30000;
const TYPING_MS = 3000; // how long "yazıyor…" stays after the last key
const SIGNAL_EVERY_MS = 2000; // the shortest time between two signals

const OFFLINE = "Bağlantı kurulamadı. Yeniden deneniyor…";
const NOT_SENT = "Mesajın gönderilemedi. İnternetini kontrol edip tekrar dene.";
const TOO_FAST = "Çok hızlı yazıyorsun. Birkaç saniye bekleyip tekrar gönder.";
const NOT_LEFT = "Sohbetten çıkılamadı. İnternetini kontrol edip tekrar dene.";
const NOT_SAVED = "Kaydedilemedi. İnternetini kontrol edip tekrar dene.";

// What each student tells the other one while both are connected. It is not saved anywhere.
type Signal = { seen: number; typing: boolean };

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

type RealRoom = Room & {
  pause: Pause | null; // why this student may not chat now
  readWarning: () => void;
};

export function useChatRoom(me: string): RealRoom {
  const [state, setState] = useState(emptyState);
  const [pause, setPause] = useState<Pause | null>(null);
  const [typing, setTyping] = useState(false); // whether I am writing
  const [problem, setProblem] = useState<string | null>(null);
  const [greetings, setGreetings] = useState(0); // goes up each time one of the two (re)connects
  const channel = useRef<RealtimeChannel | null>(null); // null while not connected
  const signalledAt = useRef(0);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sending = useRef<Promise<unknown>>(Promise.resolve()); // ends when the last message is saved

  const { status, chat, messages } = state;
  const searching = status === "searching" && !pause;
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
      if (found.pause) setPause(found.pause);
      else if (found.chat) setState({ ...emptyState, status: "open", chat: found.chat });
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
      config: {
        private: true, // the database decides who may join: only the two students
        presence: { key: me },
        // Connects only when new messages are really coming in, so none is missed in between.
        postgres_changes_options: { wait: true },
      },
    });

    // Also runs after a lost connection, and brings the messages that were written meanwhile.
    async function catchUp(id: string) {
      const saved = await loadChat(id);
      if (!saved) return setProblem(OFFLINE);
      update((current) => {
        const next = { ...current, messages: withRows(current.messages, saved.messages, me) };
        return saved.over ? ended(next) : next;
      });
    }

    live
      .on<MessageRow>(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `chat_id=eq.${chat.id}` },
        ({ new: row }) =>
          update((current) => ({
            ...current,
            messages: withRows(current.messages, [row], me),
            // The message is what the partner was writing.
            typing: row.sender === me && current.typing,
          }))
      )
      .on<{ ended_at: string | null }>(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "chats", filter: `id=eq.${chat.id}` },
        ({ new: row }) => row.ended_at && update(ended)
      )
      .on<Signal>("broadcast", { event: "signal" }, ({ payload }) =>
        update((current) => ({
          ...current,
          typing: payload.typing,
          seen: Math.max(current.seen, payload.seen),
        }))
      )
      .on("presence", { event: "sync" }, () => {
        const online = chat.partnerId in live.presenceState();
        update((current) => ({
          ...current,
          online: online || (current.online === null ? null : false),
          typing: online && current.typing,
        }));
      })
      .on("presence", { event: "join" }, ({ key }) => {
        if (key === chat.partnerId) setGreetings((count) => count + 1);
      })
      .subscribe((result) => {
        if (result === "SUBSCRIBED") {
          channel.current = live;
          // Presence allows only 5 calls in 30 seconds, so it says "I am here" and nothing else.
          live.track({});
          setGreetings((count) => count + 1);
          setProblem(null);
          catchUp(chat.id);
        } else if (result !== "CLOSED") {
          channel.current = null;
          setProblem(OFFLINE); // Realtime tries again by itself
        }
      });

    return () => {
      channel.current = null;
      supabase.removeChannel(live);
    };
  }, [chat, me]);

  // Tell the partner what I have read and whether I am writing. A change that comes too soon after
  // the last signal waits, and when there are several, only the newest one is sent.
  useEffect(() => {
    // Never below 0: browsers turn a very negative time into a very long one.
    const wait = Math.max(0, signalledAt.current + SIGNAL_EVERY_MS - Date.now());
    const timer = setTimeout(() => {
      if (!channel.current) return;
      signalledAt.current = Date.now();
      const payload: Signal = { seen: newest, typing };
      channel.current.send({ type: "broadcast", event: "signal", payload });
    }, wait);
    return () => clearTimeout(timer);
  }, [greetings, newest, typing]);

  // Tell the database that I am still here, and find out when the partner is not.
  useEffect(() => {
    if (status !== "open" || !chat) return;
    const timer = setInterval(async () => {
      if ((await stillHere(chat.id)) === false) {
        setState((current) => (current.chat === chat ? ended(current) : current));
      }
    }, STAY_EVERY_MS);
    return () => clearInterval(timer);
  }, [status, chat]);

  // The browser knows at once when the connection is gone. Realtime needs half a minute.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const lost = () => setProblem(OFFLINE);
    const back = () => channel.current && setProblem(null); // it was too short for Realtime to notice
    window.addEventListener("offline", lost);
    window.addEventListener("online", back);
    return () => {
      window.removeEventListener("offline", lost);
      window.removeEventListener("online", back);
    };
  }, []);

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

  async function deliver(text: string, replyTo?: number) {
    if (!chat) return false;
    const { row, tooFast } = await sendMessage(chat.id, text, replyTo);
    setProblem(row ? null : tooFast ? TOO_FAST : NOT_SENT);
    if (!row) return false;
    setState((current) =>
      current.chat === chat
        ? { ...current, messages: withRows(current.messages, [row], me) }
        : current
    );
    return true;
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

    send: (text, replyTo) => {
      stopTyping();
      // One after the other. Two messages on their way at once could arrive in the wrong order.
      const sent = sending.current.then(() => deliver(text, replyTo));
      sending.current = sent;
      return sent;
    },

    skip: async () => {
      stopTyping();
      // The old chat has to end first, because find_chat returns a chat that is still open.
      if (status === "open" && !(await leaveChat())) return setProblem(NOT_LEFT);
      setProblem(null);
      setState(emptyState);
    },

    report: async (reason, note) => {
      stopTyping();
      if (!chat || !(await reportChat(chat.id, reason, note))) return false;
      setProblem(null);
      setState((current) => (current.chat === chat ? { ...current, status: "reported" } : current));
      return true;
    },

    pause,
    readWarning: async () => {
      const saved = await acceptWarning();
      setProblem(saved ? null : NOT_SAVED);
      if (saved) setPause(null); // and the search starts
    },
  };
}
