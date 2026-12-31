// Everything the moderator pages ask the database. It answers only to a moderator: the rules are in
// supabase/migrations/20261231130000_moderation.sql.
import type { ReportReason } from "@/data/report-reasons";
import { supabase } from "@/lib/supabase";

// "decision" is null until a moderator has decided. Only a ban has an end.
export type Decision = { decision: "none" | "warning" | "ban" | null; banned_until: string | null };

export type Report = Decision & {
  id: number;
  reason: ReportReason;
  note: string;
  reporter_university: string;
  reported_university: string;
  created_at: string;
};

export type ReportedMessage = {
  id: number;
  from: "reporter" | "reported";
  text: string;
  at: string;
};

const REPORT =
  "id, reason, note, reporter_university, reported_university, created_at, decision, banned_until";

// All reports, the newest one first. Null when they could not be loaded.
export async function loadReports(): Promise<Report[] | null> {
  const { data } = await supabase
    .from("reports")
    .select(REPORT)
    .order("created_at", { ascending: false })
    .overrideTypes<Report[], { merge: false }>();
  return data;
}

// The copied messages, and how many other reports there are about the same person. The database
// writes down who opened the report and when.
export async function openReport(id: number) {
  const { data } = await supabase
    .rpc("open_report", { report: id })
    .maybeSingle<{ messages: ReportedMessage[]; others: number }>();
  return data;
}

// Returns the report as the database saved it, or null when it was not saved.
export async function saveDecision(id: number, decision: Decision): Promise<Report | null> {
  const { data } = await supabase
    .from("reports")
    .update(decision)
    .eq("id", id)
    .select(REPORT)
    .single<Report>();
  return data;
}

// The database deletes only closed reports whose ban is over, so ask for the deleted row to know.
export async function deleteReport(id: number): Promise<boolean> {
  const { data } = await supabase.from("reports").delete().eq("id", id).select("id");
  return data?.length === 1;
}

export const isBanned = (report: Decision) =>
  report.banned_until !== null && new Date(report.banned_until) > new Date();
