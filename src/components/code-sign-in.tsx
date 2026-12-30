import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { PillButton } from "@/components/pill-button";
import { TextField } from "@/components/text-field";
import { belongsTo, checkCode, sendCode } from "@/lib/sign-in";
import { colors, fonts } from "@/theme";

type Props = { emailEnding: string; domains: string[]; quiet: boolean };

// Signing in without a password: the student writes a university address, then the code sent to it.
// When the code is right, the account changes and the sign-in screen moves on by itself.
export function CodeSignIn({ emailEnding, domains, quiet }: Props) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null); // null until a code has been sent
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+$/.test(address)) {
      return setError("E-posta adresinin tamamını yaz.");
    }
    if (!belongsTo(address, domains)) {
      return setError(`Bu adres seçtiğin üniversiteye ait değil. ${emailEnding} gibi bitmeli.`);
    }
    setBusy(true);
    const problem = await sendCode(address);
    setBusy(false);
    setError(problem);
    if (!problem) setSentTo(address);
  }

  async function check(address: string) {
    const token = code.replace(/\s/g, "");
    if (!/^\d{6,10}$/.test(token)) return setError("E-postadaki kodun tamamını yaz.");
    setBusy(true);
    const problem = await checkCode(address, token);
    setBusy(false);
    setError(problem);
  }

  function changeAddress() {
    setSentTo(null);
    setCode("");
    setError(null);
  }

  if (sentTo === null) {
    return (
      <View style={styles.form}>
        <TextField
          key="email"
          label="Üniversite e-postan"
          hint={`${emailEnding} gibi, üniversitenin sana verdiği adres.`}
          error={error}
          value={email}
          onChangeText={setEmail}
          onSubmitEditing={send}
          placeholder={`ad.soyad${emailEnding}`}
          inputMode="email"
          autoCapitalize="none"
          autoComplete="email"
          returnKeyType="send"
        />
        <PillButton
          kind={quiet ? "quiet" : "main"}
          label={busy ? "Gönderiliyor…" : "Kod gönder"}
          disabled={busy}
          onPress={send}
        />
      </View>
    );
  }

  return (
    <View style={styles.form}>
      <TextField
        key="code"
        label="E-postadaki kod"
        hint={`${sentTo} adresine gönderdik. Gelmediyse gereksiz klasörüne de bak.`}
        error={error}
        value={code}
        onChangeText={setCode}
        onSubmitEditing={() => check(sentTo)}
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        returnKeyType="go"
      />
      <PillButton
        label={busy ? "Bekle…" : "Giriş yap"}
        disabled={busy}
        onPress={() => check(sentTo)}
      />
      <View style={styles.links}>
        <Text accessibilityRole="button" onPress={busy ? undefined : send} style={styles.link}>
          Yeni kod gönder
        </Text>
        <Text accessibilityRole="button" onPress={changeAddress} style={styles.link}>
          Adresi değiştir
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 18 },
  links: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: 24 },
  link: { ...fonts.medium, paddingVertical: 10, fontSize: 15, lineHeight: 22, color: colors.accent },
});
