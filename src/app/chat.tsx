import { Stack, useLocalSearchParams } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useState } from "react";
import { Button, FlatList, KeyboardAvoidingView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Chat() {
  const { university } = useLocalSearchParams<{ university?: string }>();
  const headerHeight = useHeaderHeight();
  const [messages, setMessages] = useState<string[]>([]);
  const [text, setText] = useState("");

  function send() {
    const message = text.trim();
    if (!message) return;
    setMessages([...messages, message]);
    setText("");
  }

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
      style={{ flex: 1 }}
    >
      {university ? <Stack.Screen options={{ title: university }} /> : null}
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        <FlatList
          data={messages}
          keyExtractor={(_, index) => String(index)}
          renderItem={({ item }) => <Text style={{ padding: 8 }}>Me: {item}</Text>}
          style={{ flex: 1 }}
        />
        <View style={{ flexDirection: "row", padding: 8 }}>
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
