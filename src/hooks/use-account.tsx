import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

// The student's main profile. The database writes it after the email address has been proved.
export type Profile = {
  id: string;
  name: string;
  city: string;
  acceptedRules: boolean;
  moderator: boolean; // may open the reports
};

type Account = {
  loading: boolean; // still finding out whether somebody is signed in
  profile: Profile | null; // null while signed out
  // notStudent: the address does not belong to a university. offline: the profile did not load.
  problem: "notStudent" | "offline" | null;
  retry: () => void;
  acceptRules: () => Promise<boolean>; // false when it could not be saved
  signOut: () => void;
  deleteAccount: () => Promise<boolean>; // false when it was not deleted
};

const AccountContext = createContext<Account | null>(null);

export function useAccount(): Account {
  const account = useContext(AccountContext);
  if (!account) throw new Error("useAccount needs an AccountProvider above it.");
  return account;
}

export function AccountProvider({ children }: { children: ReactNode }) {
  // undefined until the saved session has been read, null when nobody is signed in
  const [userId, setUserId] = useState<string | null>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [problem, setProblem] = useState<Account["problem"]>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setUserId(session?.user.id ?? null)
    );
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let current = true;

    async function load(id: string) {
      const [{ data, error }, moderator] = await Promise.all([
        supabase
          .from("profiles")
          .select("rules_accepted_at, universities(name, city)")
          .eq("id", id)
          .maybeSingle<{
            rules_accepted_at: string | null;
            universities: { name: string; city: string };
          }>(),
        supabase.rpc("is_moderator"),
      ]);
      if (!current) return;

      if (error) {
        setProblem("offline");
      } else if (!data) {
        setProblem("notStudent");
        supabase.auth.signOut({ scope: "local" });
      } else {
        setProblem(null);
        setProfile({
          id,
          ...data.universities,
          acceptedRules: data.rules_accepted_at !== null,
          moderator: moderator.data === true,
        });
      }
    }

    load(userId);
    return () => {
      current = false;
      setProfile(null);
    };
  }, [userId, attempt]);

  async function acceptRules() {
    if (!userId || !profile) return false;
    const { error } = await supabase
      .from("profiles")
      .update({ rules_accepted_at: new Date().toISOString() })
      .eq("id", userId);
    if (error) return false;
    setProfile({ ...profile, acceptedRules: true });
    return true;
  }

  // "local" signs out this device only, and works without a connection.
  const signOut = () => supabase.auth.signOut({ scope: "local" });

  async function deleteAccount() {
    const { error } = await supabase.rpc("delete_account");
    if (error) return false;
    await signOut(); // forgets the session that is saved on this device
    return true;
  }

  const account: Account = {
    loading: userId === undefined || (userId !== null && !profile && !problem),
    profile,
    problem,
    retry: () => {
      setProblem(null);
      setAttempt((count) => count + 1);
    },
    acceptRules,
    signOut,
    deleteAccount,
  };

  return <AccountContext value={account}>{children}</AccountContext>;
}
