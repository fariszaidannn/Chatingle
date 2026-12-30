import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error("Copy .env.example to .env and fill in both Supabase values.");

const web = Platform.OS === "web";

export const supabase = createClient(url, key, {
  auth: {
    storage: AsyncStorage, // keeps the student signed in after the app is closed
    flowType: "pkce",
    // On the web, Google sends the student back to a link that contains a sign-in code.
    detectSessionInUrl: web,
  },
});

// A phone stops timers in the background, so the session is renewed only while the app is open.
if (!web) {
  AppState.addEventListener("change", (state) => {
    if (state === "active") supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
