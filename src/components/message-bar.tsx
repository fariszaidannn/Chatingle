import { type ComponentRef, type RefObject, useEffect, useEffectEvent, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { IconButton, ICON_BUTTON } from "@/components/icon-button";
import { CloseIcon, SendIcon } from "@/components/icons";
import { Quote } from "@/components/quote";
import { CHAT_WIDTH, colors, fonts } from "@/theme";

// How long "Emin misin?" waits for the second press before going back to "Skip".
const SKIP_CONFIRM_MS = 3000;

type Props = {
  status: "searching" | "open" | "ended" | "reported";
  input: RefObject<ComponentRef<typeof TextInput> | null>;
  reply: { author: string; text: string } | null; // the message being answered
  onCancelReply: () => void;
  shortcuts: boolean; // off while a dialog is open, because Escape closes the dialog
  onType: () => void;
  onSend: (text: string) => Promise<boolean>; // false when the message was not sent
  onSkip: () => void;
};

export function MessageBar(props: Props) {
  const { status, input, reply, onCancelReply, shortcuts, onType, onSend, onSkip } = props;
  const { width } = useWindowDimensions();
  const wide = width >= 640;
  const [text, setText] = useState("");
  const [confirming, setConfirming] = useState(false);

  const open = status === "open";
  const canSkip = status !== "searching";
  const canSend = open && text.trim() !== "";
  const asking = confirming && open;

  function change(value: string) {
    setText(value);
    onType();
  }

  async function send() {
    if (!canSend) return;
    const message = text.trim();
    setText("");
    input.current?.focus();
    // A message that was not sent comes back, unless the next one is already being written.
    if (!(await onSend(message))) setText((current) => current || message);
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
    <View style={styles.bar}>
      {reply ? (
        <View accessibilityLiveRegion="polite" style={styles.row}>
          <Quote author={reply.author} text={reply.text} style={styles.quote} />
          <IconButton plain label="Yanıtlamayı iptal et" onPress={onCancelReply}>
            <CloseIcon color={colors.muted} />
          </IconButton>
        </View>
      ) : null}
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={asking ? "Skip: emin misin?" : "Skip: sıradaki kişiye geç"}
          accessibilityState={{ disabled: !canSkip }}
          disabled={!canSkip}
          onPress={pressSkip}
          style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
            styles.skip,
            wide && styles.wideSkip,
            (pressed || hovered) && canSkip && styles.skipPressed,
            asking && styles.skipAsking,
          ]}
        >
          <Text style={[styles.skipText, !canSkip && styles.disabled, asking && styles.askingText]}>
            {asking ? "Emin misin?" : "Skip"}
          </Text>
          {Platform.OS === "web" && wide && !asking ? (
            <Text style={[styles.key, !canSkip && styles.disabled]}>Esc</Text>
          ) : null}
        </Pressable>
        <TextInput
          ref={input}
          value={text}
          onChangeText={change}
          onSubmitEditing={send}
          submitBehavior="submit"
          returnKeyType="send"
          keyboardAppearance="dark"
          editable={open}
          maxLength={500}
          placeholder={open ? "Mesaj yaz" : ""}
          placeholderTextColor={colors.muted}
          accessibilityLabel="Mesaj yaz"
          autoComplete="off"
          style={styles.input}
        />
        <IconButton label="Gönder" onPress={send} disabled={!canSend}>
          <SendIcon color={canSend ? colors.accent : colors.faint} />
        </IconButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    width: "100%",
    maxWidth: CHAT_WIDTH,
    alignSelf: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  quote: { flex: 1 },
  skip: {
    width: 78,
    height: ICON_BUTTON,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: ICON_BUTTON / 2,
    backgroundColor: colors.raised,
  },
  wideSkip: { width: 116 },
  skipPressed: { backgroundColor: colors.pressed },
  skipAsking: { backgroundColor: colors.danger },
  skipText: {
    ...fonts.medium,
    fontSize: 15,
    lineHeight: 18,
    color: colors.text,
    textAlign: "center",
  },
  askingText: { color: colors.page },
  key: { ...fonts.regular, fontSize: 13, lineHeight: 18, color: colors.muted },
  disabled: { color: colors.faint },
  input: {
    flex: 1,
    minWidth: 0,
    height: ICON_BUTTON,
    paddingHorizontal: 18,
    borderRadius: ICON_BUTTON / 2,
    backgroundColor: colors.raised,
    ...fonts.regular,
    fontSize: 16,
    color: colors.text,
  },
});
