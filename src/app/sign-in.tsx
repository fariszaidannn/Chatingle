import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from "react-native";
import { CodeSignIn } from "@/components/code-sign-in";
import { Column } from "@/components/column";
import { GoogleButton } from "@/components/google-button";
import { LegalLinks } from "@/components/legal-links";
import { LogoDisc } from "@/components/logo-disc";
import { ScreenHeader } from "@/components/screen-header";
import { ScreenMessage } from "@/components/screen-message";
import { universityLogos } from "@/data/university-logos";
import { useAccount } from "@/hooks/use-account";
import { useLoginOptions } from "@/hooks/use-login-options";
import { usePageTitle } from "@/hooks/use-page-title";
import { GOOGLE_FAILED, signInWithGoogle } from "@/lib/sign-in";
import { colors, fonts } from "@/theme";

const NOT_STUDENT =
  "Bu hesap listedeki bir üniversiteye ait değil. Üniversitenin sana verdiği hesapla gir.";

export default function SignIn() {
  const { university } = useLocalSearchParams<{ university?: string }>();
  const { profile } = useAccount();

  if (profile) return <Redirect href={profile.acceptedRules ? "/chat" : "/rules"} />;
  // The link can be opened without a university, or with a wrong one.
  if (!university || !(university in universityLogos)) return <Redirect href="/universities" />;
  return <SignInTo university={university} />;
}

function SignInTo({ university }: { university: string }) {
  usePageTitle("Giriş yap | Chatingle");
  const router = useRouter();
  // Google adds "error" to the link when the student cancels, or when the sign-in is refused.
  const { error: refused } = useLocalSearchParams<{ error?: string }>();
  const account = useAccount();
  const { options, failed, retry } = useLoginOptions(university);
  const [googleError, setGoogleError] = useState(refused ? GOOGLE_FAILED : null);
  const [leaving, setLeaving] = useState(false);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/universities");
  }

  async function pressGoogle() {
    setLeaving(true);
    setGoogleError(await signInWithGoogle(university));
    setLeaving(false);
  }

  if (account.loading) return <ScreenMessage text="Giriş yapılıyor…" />;
  if (account.problem === "offline") {
    return <ScreenMessage text="Profilin yüklenemedi." onPress={account.retry} />;
  }

  const warning = googleError ?? (account.problem === "notStudent" ? NOT_STUDENT : null);

  return (
    <Column>
      <ScreenHeader title="Giriş yap" onBack={goBack} />
      {options ? (
        <KeyboardAvoidingView behavior="padding" style={styles.fill}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
            <View style={styles.university}>
              <LogoDisc university={university} size={76} />
              <Text style={styles.name}>{university}</Text>
            </View>

            {/* Before anything is typed or sent, because the law asks for that. It informs, and it is not
                a question: nobody has to agree to it. */}
            <View style={styles.notice}>
              <Text style={styles.noticeText}>
                Üniversite e-posta adresini ve sohbetlerini Almanya’daki bir sunucuda saklarız. Karşındaki
                yalnızca üniversiteni ve şehrini görür. Sohbetler en geç 30 gün sonra silinir, hesabını
                istediğin zaman silebilirsin.
              </Text>
              <Text style={styles.noticeText}>Giriş yaparak aşağıdaki metinleri okuduğunu belirtirsin.</Text>
              <LegalLinks />
            </View>

            {warning ? (
              <Text accessibilityLiveRegion="polite" style={styles.warning}>
                {warning}
              </Text>
            ) : null}

            {options.google ? (
              <>
                <GoogleButton disabled={leaving} onPress={pressGoogle} />
                <View style={styles.or}>
                  <View style={styles.line} />
                  <Text style={styles.orText}>ya da</Text>
                  <View style={styles.line} />
                </View>
              </>
            ) : null}

            <CodeSignIn
              emailEnding={options.emailEnding}
              domains={options.domains}
              quiet={options.google}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      ) : failed ? (
        <ScreenMessage text="Giriş seçenekleri yüklenemedi." onPress={retry} />
      ) : (
        <ScreenMessage text="Yükleniyor…" />
      )}
    </Column>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { width: "100%", maxWidth: 420, alignSelf: "center", gap: 20, padding: 16 },
  university: { alignItems: "center", gap: 12, marginBottom: 8 },
  name: {
    ...fonts.medium,
    fontSize: 18,
    lineHeight: 24,
    color: colors.text,
    textAlign: "center",
  },
  warning: {
    ...fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.danger,
    textAlign: "center",
  },
  or: { flexDirection: "row", alignItems: "center", gap: 14 },
  line: { flex: 1, height: 1, backgroundColor: colors.line },
  orText: { ...fonts.regular, fontSize: 14, lineHeight: 20, color: colors.muted },
  notice: {
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
  },
  noticeText: { ...fonts.regular, fontSize: 14, lineHeight: 20, color: colors.muted },
});
