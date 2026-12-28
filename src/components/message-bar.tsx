import { type ComponentRef, type RefObject, useEffect, useEffectEvent, useState } from "react";
import { Platform, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { CellButton } from "@/components/cell-button";
import { CloseIcon, SendIcon } from "@/components/icons";
import { Quote } from "@/components/quote";
import { colors, fonts, STROKE } from "@/theme";

// How long "Emin misin?" waits for the second press before going back to "Skip".
const SKIP_CONFIRM_MS = 3000;

type Props = {
  status: "searching" | "open" | "ended" | "reported";
  input: RefObject<ComponentRef<typeof TextInput> | null>;
  reply: { author: string; text: string } | null; // the message being answered
  onCancelReply: () => void;
  shortcuts: boolean; // off while a dialog is open, because Escape closes the dialog
  onSend: (text: string) => void;
  onSkip: () => void;
};

export function MessageBar(props: Props) {
  const { status, input, reply, onCancelReply, shortcuts, onSend, onSkip } = props;
  const { width } = useWindowDimensions();
  const wide = width >= 640;
  const [text, setText] = useState("");
  const [confirming, setConfirming] = useState(false);

  const open = status === "open";
  const canSkip = status !== "searching";
  const canSend = open && text.trim() !== "";
  const asking = confirming && open;

  function send() {
    if (!canSend) return;
    onSend(text.trim());
    setText("");
    input.current?.focus();
  }

  function pressSkip() {
    if (!canSkip) return;
    // A finished chat has nothing to lose, so one press is enough.
    if (open && !confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    setText("");
    onSkip();
  }

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), SKIP_CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [confirming]);

  // On the web, Escape first closes the quoted message, then does the same as the Skip button.
  const onEscape = useEffectEvent(() => (reply ? onCancelReply() : pressSkip()));
  useEffect(() => {
    if (Platform.OS !== "web" || !shortcuts) return;
    function onKeyDown(event: KeyboardEvent) {
      // Holding the key down must not count as the second press.
      if (event.key === "Escape" && !event.repeat) onEscape();
    }
    // "true" catches the key before the message box can stop it.
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [shortcuts]);

  return (
    <>
      {reply ? (
        <View accessibilityLiveRegion="polite" style={styles.reply}>
          <Quote author={reply.author} text={reply.text} style={styles.quote} />
          <View style={styles.line} />
          <CellButton label="Yanıtlamayı iptal et" onPress={onCancelReply} width={wide ? 80 : 62}>
            <CloseIcon />
          </CellButton>
        </View>
      ) : null}
      <View style={styles.bar}>
        <CellButton
          label={asking ? "Skip: emin misin?" : "Skip: sıradaki kişiye geç"}
          onPress={pressSkip}
          width={wide ? 108 : 78}
          disabled={!canSkip}
          filled={asking}
        >
          <Text style={[styles.skip, !canSkip && styles.disabled, asking && styles.asking]}>
            {asking ? "Emin misin?" : "Skip"}
          </Text>
          {Platform.OS === "web" && wide ? (
            <Text style={[styles.key, !canSkip && styles.disabled, asking && styles.askingKey]}>
              Esc
            </Text>
          ) : null}
        </CellButton>
        <View style={styles.line} />
        <TextInput
          ref={input}
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          submitBehavior="submit"
          returnKeyType="send"
          editable={open}
          maxLength={500}
          placeholder={open ? "Mesaj yaz" : ""}
          placeholderTextColor={colors.slate}
          accessibilityLabel="Mesaj yaz"
          autoComplete="off"
          style={[styles.input, wide && styles.wideInput]}
        />
        <View style={styles.line} />
        <CellButton label="Gönder" onPress={send} width={wide ? 80 : 62} disabled={!canSend}>
          <SendIcon color={open ? colors.ink : colors.faint} />
        </CellButton>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  reply: { flexDirection: "row", borderTopWidth: STROKE, borderColor: colors.ink },
  quote: { flex: 1, marginHorizontal: 12, marginVertical: 8 },
  bar: {
    height: 60 + STROKE,
    flexDirection: "row",
    borderTopWidth: STROKE,
    borderColor: colors.ink,
  },
  line: { alignSelf: "stretch", width: 1.8, backgroundColor: colors.ink },
  skip: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 21,
    color: colors.ink,
    textAlign: "center",
  },
  asking: { fontSize: 16, lineHeight: 18, color: colors.paper },
  key: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 16, color: colors.slate },
  askingKey: { color: colors.faint },
  disabled: { color: colors.faint },
  input: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 15,
    fontFamily: fonts.regular,
    fontSize: 18,
    color: colors.ink,
  },
  wideInput: { paddingHorizontal: 22 },
});
