import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { UniversityLogo } from "@/components/university-logo";
import universities from "@/data/universities.json";

// Splits text into words without Turkish letters, so "istanbul" finds "İstanbul".
function toWords(text: string) {
  return text
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[\s-]+/)
    .filter(Boolean);
}

const searchable = universities.map((university) => ({
  ...university,
  words: toWords(`${university.name} ${university.city}`),
}));

export default function Universities() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const typed = toWords(search);
  const results = searchable.filter((university) =>
    typed.every((part) => university.words.some((word) => word.startsWith(part)))
  );

  return (
    <View style={{ flex: 1 }}>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search university or city"
        placeholderTextColor="gray"
        accessibilityLabel="Search university or city"
        autoCorrect={false}
        style={{ borderWidth: 1, margin: 16, padding: 12, fontSize: 16, color: "black" }}
      />
      <FlatList
        data={results}
        keyExtractor={(university) => university.name}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.navigate({ pathname: "/chat", params: { university: item.name } })
            }
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingHorizontal: 16,
              paddingVertical: 10,
            }}
          >
            <UniversityLogo university={item.name} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, color: "black" }}>{item.name}</Text>
              <Text style={{ color: "dimgray" }}>{item.city}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={{ padding: 16, color: "black" }}>No universities found.</Text>
        }
      />
    </View>
  );
}
