// Everything the chat asks the database. The rules behind these calls, like who may read a message,
// are in supabase/migrations.
import type { Partner } from "@/lib/room";
import { supabase } from "@/lib/supabase";

export type Chat = { id: string; partnerId: string; partner: Partner };

export type MessageRow = {
  id: number;
  sender: string;
  text: string;
  reply_to: number | null;
  created_at: string;
};

const MESSAGE = "id, sender, text, reply_to, created_at";

// Asks once for somebody to chat with. "chat" is null when nobody is free yet.
export async function findChat(me: string): Promise<{ chat: Chat | null; failed: boolean }> {
  const found = await supabase.rpc("find_chat");
  if (found.error) return { chat: null, failed: true };
  if (!found.data) return { chat: null, failed: false };

  const id: string = found.data;
  const students = await supabase
    .from("chats")
    .select("student_a, student_b")
    .eq("id", id)
    .single<{ student_a: string; student_b: string }>();
  if (students.error) return { chat: null, failed: true };

  const { student_a, student_b } = students.data;
  const partnerId = student_a === me ? student_b : student_a;
  const partner = await supabase.rpc("chat_profile", { student: partnerId }).single<Partner>();
  if (partner.error) return { chat: null, failed: true };

  return { chat: { id, partnerId, partner: partner.data }, failed: false };
}

// The messages so far, and whether the chat is over. Null when it could not be loaded.
export async function loadChat(chatId: string) {
  const { data, error } = await supabase
    .from("chats")
    .select(`ended_at, messages(${MESSAGE})`)
    .eq("id", chatId)
    .maybeSingle<{ ended_at: string | null; messages: MessageRow[] }>();
  if (error) return null;
  // A chat disappears when one of the two students deletes their account.
  if (!data) return { over: true, messages: [] };
  return { over: data.ended_at !== null, messages: data.messages };
}

// Returns the message as the database saved it. When it was not saved, "row" is null, and "tooFast"
// tells whether that is because of the limit on the sending speed.
export async function sendMessage(chatId: string, text: string, replyTo?: number) {
  const { data, error } = await supabase
    .from("messages")
    .insert({ chat_id: chatId, text, reply_to: replyTo })
    .select(MESSAGE)
    .single<MessageRow>();
  return { row: data, tooFast: error?.code === "CH002" };
}

// Tells the database that this app still shows the chat. The answer is whether the chat is still
// open, or null when the database could not be reached.
export async function stillHere(chatId: string): Promise<boolean | null> {
  const { data, error } = await supabase.rpc("still_here", { chat: chatId });
  return error ? null : data;
}

// Ends the open chat, or stops the search. False when the database could not be reached.
export async function leaveChat(): Promise<boolean> {
  const { error } = await supabase.rpc("leave_chat");
  return !error;
}

export async function reportChat(chatId: string): Promise<boolean> {
  const { error } = await supabase.from("reports").insert({ chat_id: chatId });
  // 23505: this student already reported this chat, so there is nothing left to save.
  return !error || error.code === "23505";
}
