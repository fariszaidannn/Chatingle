import { Stack, useLocalSearchParams } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useEffect, useState } from "react";
import {
  Button,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChatTitle } from "@/components/chat-title";

// How long "Really?" waits for the second press before going back to "Skip".
const SKIP_CONFIRM_MS = 3000;

export default function Chat() {
  const { university } = useLocalSearchParams<{ university?: string }>();
  const headerHeight = useHeaderHeight();
  const [messages, setMessages] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [confirmingSkip, setConfirmingSkip] = useState(false);

  function send() {
    const message = text.trim();
    if (!message) return;
    setMessages([...messages, message]);
    setText("");
  }

  function skip() {
    // TODO: leave this chat and find a new one.
  }

  function pressSkip() {
    if (confirmingSkip) skip();
    setConfirmingSkip(!confirmingSkip);
  }

  useEffect(() => {
    if (!confirmingSkip) return;
    const timer = setTimeout(() => setConfirmingSkip(false), SKIP_CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [confirmingSkip]);

  // On the web, Escape does the same as pressing the Skip button.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    function onKeyDown(event: KeyboardEvent) {
      // Holding the key down must not count as the second press.
      if (event.key === "Escape" && !event.repeat) pressSkip();
    }
    // "true" catches the key before the message box can stop it.
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  });

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
      style={{ flex: 1 }}
    >
      {university ? (
        <Stack.Screen
          options={{
            title: university,
            headerTitle: () => <ChatTitle university={university} />,
            headerBackButtonDisplayMode: "minimal",
          }}
        />
      ) : null}
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        <FlatList
          data={messages}
          keyExtractor={(_, index) => String(index)}
          renderItem={({ item }) => <Text style={{ padding: 8 }}>Me: {item}</Text>}
          style={{ flex: 1 }}
        />
        <View style={{ flexDirection: "row", padding: 8 }}>
          <Pressable
            accessibilityRole="button"
            onPress={pressSkip}
            style={({ pressed }) => ({
              minWidth: 52, // same as the Send button
              paddingHorizontal: 8,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 2,
              backgroundColor: "#5f5f5f",
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Text style={{ fontSize: 14, lineHeight: 17, fontWeight: "500", color: "white" }}>
              {confirmingSkip ? "REALLY?" : "SKIP"}
            </Text>
            <Text style={{ fontSize: 11, lineHeight: 13, fontWeight: "700", color: "#ffe08a" }}>
              ESC
            </Text>
          </Pressable>
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={send}
            submitBehavior="submit"
            placeholder="Message"
            placeholderTextColor="gray"
            style={{ flex: 1, borderWidth: 1, padding: 8, color: "black" }}
          />
          <Button title="Send" onPress={send} />
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
