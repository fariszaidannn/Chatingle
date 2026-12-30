import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type LoginOptions = {
  google: boolean; // whether the Google button is offered next to the email code
  emailEnding: string; // "@ogr.uludag.edu.tr"
  domains: string[]; // the domains an address of this university may have
};

// How the students of a university sign in. It comes from the database, so a university can move
// to another way of signing in without a new version of the app.
export function useLoginOptions(university: string) {
  const [options, setOptions] = useState<LoginOptions | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;

    async function load() {
      const { data } = await supabase
        .from("universities")
        .select("login, email_ending, university_domains(domain)")
        .eq("name", university)
        .maybeSingle<{
          login: "google" | "code";
          email_ending: string;
          university_domains: { domain: string }[];
        }>();
      if (!current) return;
      if (!data) return setFailed(true);
      setOptions({
        google: data.login === "google",
        emailEnding: data.email_ending,
        domains: data.university_domains.map(({ domain }) => domain),
      });
    }

    load();
    return () => {
      current = false;
    };
  }, [university, attempt]);

  return {
    options,
    failed,
    retry: () => {
      setFailed(false);
      setAttempt((count) => count + 1);
    },
  };
}
