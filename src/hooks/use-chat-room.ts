import { useEffect, useState } from "react";
import {
  LEAVE_MS,
  pickPartner,
  pickScript,
  SEARCH_MS,
  typingTime,
  type University,
} from "@/lib/demo-partner";

export type Message = {
  id: number; // also its place in the messages list
  mine: boolean;
  text: string;
  time: string; // "14:05"
  replyTo?: number; // id of the message it answers
};

type Room = {
  // searching → open → ended (someone left) or reported
  status: "searching" | "open" | "ended" | "reported";
  partner: University | null;
  script: string[];
  messages: Message[];
  seen: number; // how many of the messages the partner has read
};

const emptyRoom: Room = {
  status: "searching",
  partner: null,
  script: [],
  messages: [],
  seen: 0,
};

function clock(): string {
  const now = new Date();
  return [now.getHours(), now.getMinutes()].map((part) => String(part).padStart(2, "0")).join(":");
}

function withMessage(room: Room, mine: boolean, text: string, replyTo?: number): Room {
  const message = { id: room.messages.length, mine, text, time: clock(), replyTo };
  return { ...room, messages: [...room.messages, message] };
}

const THINKING_MS = 700; // the pause before the partner starts typing

export function useChatRoom(ownUniversity: string) {
  const [room, setRoom] = useState(emptyRoom);
  const [typing, setTyping] = useState(false);
  const { status, script } = room;

  const mineCount = room.messages.filter((message) => message.mine).length;
  const theirCount = room.messages.length - mineCount;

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
      setRoom((current) => ({ ...current, seen: current.messages.length }));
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
    ...room,
    typing,
    send: (text: string, replyTo?: number) =>
      setRoom((current) => withMessage(current, true, text, replyTo)),
    skip: () => setRoom(emptyRoom),
    report: () => setRoom((current) => ({ ...current, status: "reported" })),
  };
}
