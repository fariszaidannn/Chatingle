import { useEffect, useState } from "react";
import { LEAVE_MS, pickPartner, pickScript, SEARCH_MS, typingTime } from "@/lib/demo-partner";
import { clock, type Message, type Partner, type Room } from "@/lib/room";

type Practice = {
  status: Room["status"];
  partner: Partner | null;
  script: string[];
  messages: Message[]; // the id of a message is its place in this list
  seen: number;
};

const emptyRoom: Practice = {
  status: "searching",
  partner: null,
  script: [],
  messages: [],
  seen: -1,
};

function withMessage(room: Practice, mine: boolean, text: string, replyTo?: number): Practice {
  const message = { id: room.messages.length, mine, text, time: clock(new Date()), replyTo };
  return { ...room, messages: [...room.messages, message] };
}

const THINKING_MS = 700; // the pause before the partner starts typing

// A chat with a scripted partner. Nothing in it is saved or sent.
export function usePracticeRoom(ownUniversity: string): Room {
  const [room, setRoom] = useState(emptyRoom);
  const [typing, setTyping] = useState(false);
  const { status, script, partner, messages, seen } = room;

  const mineCount = messages.filter((message) => message.mine).length;
  const theirCount = messages.length - mineCount;

  // Look for someone.
  useEffect(() => {
    if (status !== "searching") return;
    const timer = setTimeout(() => {
      setRoom({
        ...emptyRoom,
        status: "open",
        partner: pickPartner(ownUniversity),
        script: pickScript(),
      });
    }, SEARCH_MS);
    return () => clearTimeout(timer);
  }, [status, ownUniversity]);

  // The partner opens the conversation, then answers once for each message.
  useEffect(() => {
    if (status !== "open") return;

    if (theirCount === script.length) {
      const leave = setTimeout(
        () => setRoom((current) => ({ ...current, status: "ended" })),
        LEAVE_MS
      );
      return () => clearTimeout(leave);
    }

    if (theirCount > mineCount) return; // waiting for the user

    const line = script[theirCount];
    const start = setTimeout(() => {
      setTyping(true);
      // Someone who is answering has read everything so far.
      setRoom((current) => ({ ...current, seen: current.messages.length - 1 }));
    }, THINKING_MS);
    const finish = setTimeout(() => {
      setTyping(false);
      setRoom((current) => withMessage(current, false, line));
    }, THINKING_MS + typingTime(line));
    return () => {
      clearTimeout(start);
      clearTimeout(finish);
      setTyping(false);
    };
  }, [status, script, mineCount, theirCount]);

  return {
    status,
    partner,
    messages,
    seen,
    typing,
    online: true,
    problem: null,
    type: () => {},
    send: async (text, replyTo) => {
      setRoom((current) => withMessage(current, true, text, replyTo));
      return true;
    },
    skip: () => setRoom(emptyRoom),
    report: async () => {
      setRoom((current) => ({ ...current, status: "reported" }));
      return true;
    },
  };
}
