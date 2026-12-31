import type { AuthError } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";
import { supabase } from "@/lib/supabase";

// Every function here returns a message for the student when something went wrong, or null.
type Problem = string | null;

export const GOOGLE_FAILED = "Google ile giriş tamamlanmadı. Tekrar dene ya da e-posta kodu kullan.";

// "ali@ogr.uludag.edu.tr" belongs to "uludag.edu.tr". The database checks this again after the
// sign-in, so this one is only here to warn about a wrong address before a code is sent.
export function belongsTo(email: string, domains: string[]): boolean {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  return domains.some((known) => domain === known || domain.endsWith(`.${known}`));
}

export async function signInWithGoogle(university: string): Promise<Problem> {
  const web = Platform.OS === "web";
  // Google sends the student back to this screen, with the same university selected.
  const query = `university=${encodeURIComponent(university)}`;
  const redirectTo = web
    ? `${window.location.origin}${window.location.pathname}?${query}`
    : Linking.createURL("sign-in", { queryParams: { university } });

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      skipBrowserRedirect: !web,
      // "*" hides personal Gmail accounts and lists only the ones of a school or a company.
      queryParams: { hd: "*", prompt: "select_account" },
    },
  });
  if (error) return GOOGLE_FAILED;
  if (web) return null; // the browser is already on its way to Google

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== "success") return null; // the student closed the window
  const code = Linking.parse(result.url).queryParams?.code;
  if (typeof code !== "string") return GOOGLE_FAILED;
  const exchange = await supabase.auth.exchangeCodeForSession(code);
  return exchange.error ? GOOGLE_FAILED : null;
}

export async function sendCode(email: string): Promise<Problem> {
  const { error } = await supabase.auth.signInWithOtp({ email });
  return error && explain(error, "Kod gönderilemedi. Biraz sonra tekrar dene.");
}

export async function checkCode(email: string, token: string): Promise<Problem> {
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  return error && explain(error, "Kod yanlış ya da süresi dolmuş. Son gelen e-postadaki kodu yaz.");
}

function explain(error: AuthError, otherwise: string): string {
  if (error.status === 429) return "Çok sık denedin. Bir dakika bekleyip tekrar dene.";
  if (error.name !== "AuthRetryableFetchError") return otherwise;
  // Without a status there was no answer at all. With one, our server or its mail server is late.
  return error.status
    ? "Sunucumuz şu an yanıt vermiyor. Birkaç dakika sonra tekrar dene."
    : "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.";
}
