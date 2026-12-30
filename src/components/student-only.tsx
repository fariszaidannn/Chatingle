import { Redirect } from "expo-router";
import type { ReactNode } from "react";
import { ScreenMessage } from "@/components/screen-message";
import { type Profile, useAccount } from "@/hooks/use-account";

// Protects a screen: it is shown only to a signed-in student, whose profile it receives.
export function StudentOnly({ children }: { children: (profile: Profile) => ReactNode }) {
  const { loading, problem, profile, retry } = useAccount();

  if (loading) return <ScreenMessage text="Yükleniyor…" />;
  if (problem === "offline") return <ScreenMessage text="Profilin yüklenemedi." onRetry={retry} />;
  if (!profile) return <Redirect href="/universities" />;
  return children(profile);
}
