import type { ReportReason } from "@/data/report-reasons";

// What the chat screen needs to know about a chat. The real chat (use-chat-room.ts) and the practice
// chat (use-practice-room.ts) both return this, so the screen does not care which one it shows.
export type Room = {
  // searching → open → ended (someone left) or reported
  status: "searching" | "open" | "ended" | "reported";
  partner: Partner | null; // null while searching
  online: boolean | null; // null until the partner's app has connected
  typing: boolean; // whether the partner is writing
  messages: Message[]; // the oldest one first
  seen: number; // the partner has read every message up to this id
  problem: string | null; // what went wrong, in words for the student
  type: () => void; // tells the partner that I am writing
  send: (text: string, replyTo?: number) => Promise<boolean>; // false when it was not sent
  skip: () => void;
  report: (reason: ReportReason, note: string) => Promise<boolean>; // false when it was not saved
};

export type Partner = { name: string; city: string }; // the university, and where it is

export type Message = {
  id: number;
  mine: boolean;
  text: string;
  time: string; // "14:05"
  replyTo?: number; // id of the message it answers
};

export function clock(date: Date): string {
  return [date.getHours(), date.getMinutes()].map((part) => String(part).padStart(2, "0")).join(":");
}
