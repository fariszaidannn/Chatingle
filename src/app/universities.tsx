import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { Column } from "@/components/column";
import { SearchIcon } from "@/components/icons";
import { ScreenHeader } from "@/components/screen-header";
import { UniversityRow } from "@/components/university-row";
import universities from "@/data/universities.json";
import { useAccount } from "@/hooks/use-account";
import { usePageTitle } from "@/hooks/use-page-title";
import { colors, fonts } from "@/theme";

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
  usePageTitle("Üniversiteni seç | Chatingle");
  const router = useRouter();
  const { profile } = useAccount();
  const [search, setSearch] = useState("");

  // The university of a signed-in student is already known. This is where "back" leads from the chat.
  if (profile) return <Redirect href="/" />;

  const typed = toWords(search);
  const results = searchable.filter((university) =>
    typed.every((part) => university.words.some((word) => word.startsWith(part)))
  );

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  return (
    <Column>
      <ScreenHeader title="Üniversiteni seç" onBack={goBack} />
      <View style={styles.search}>
        <View style={styles.searchIcon}>
          <SearchIcon />
        </View>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Üniversite veya şehir ara"
          placeholderTextColor={colors.muted}
          keyboardAppearance="dark"
          accessibilityLabel="Üniversite veya şehir ara"
          autoCorrect={false}
          autoComplete="off"
          style={styles.input}
        />
      </View>
      <FlatList
        data={results}
        keyExtractor={(university) => university.name}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <UniversityRow
            name={item.name}
            city={item.city}
            onPress={() =>
              router.navigate({ pathname: "/sign-in", params: { university: item.name } })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>“{search.trim()}” bulunamadı.</Text>
            <Text style={styles.emptyText}>
              Yazımı kontrol et ya da bulunduğun şehri yazmayı dene.
            </Text>
          </View>
        }
      />
    </Column>
  );
}

const styles = StyleSheet.create({
  search: { marginHorizontal: 16, marginBottom: 12, justifyContent: "center" },
  searchIcon: { position: "absolute", left: 14, zIndex: 1, pointerEvents: "none" },
  input: {
    height: 50,
    paddingLeft: 50,
    paddingRight: 18,
    borderRadius: 25,
    backgroundColor: colors.raised,
    ...fonts.regular,
    fontSize: 16,
    color: colors.text,
  },
  list: { paddingHorizontal: 8, paddingBottom: 16 },
  empty: { paddingHorizontal: 24, paddingVertical: 40, gap: 6 },
  emptyTitle: { ...fonts.medium, fontSize: 17, lineHeight: 23, color: colors.text },
  emptyText: { ...fonts.regular, fontSize: 15, lineHeight: 22, color: colors.muted },
});
