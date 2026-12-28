import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { CellButton } from "@/components/cell-button";
import { Column } from "@/components/column";
import { BackIcon, SearchIcon } from "@/components/icons";
import { UniversityRow } from "@/components/university-row";
import universities from "@/data/universities.json";
import { usePageTitle } from "@/hooks/use-page-title";
import { colors, fonts, HEADER_HEIGHT, STROKE } from "@/theme";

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
  const [search, setSearch] = useState("");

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
      <View style={styles.header}>
        <CellButton label="Geri" onPress={goBack} width={62}>
          <BackIcon />
        </CellButton>
        <View style={styles.line} />
        <Text accessibilityRole="header" style={styles.title}>
          Üniversiteni seç
        </Text>
      </View>
      <View style={styles.search}>
        <View style={styles.searchIcon}>
          <SearchIcon />
        </View>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Üniversite veya şehir ara"
          placeholderTextColor={colors.slate}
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
        renderItem={({ item }) => (
          <UniversityRow
            name={item.name}
            city={item.city}
            onPress={() =>
              router.navigate({ pathname: "/chat", params: { university: item.name } })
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
  header: {
    height: HEADER_HEIGHT + STROKE,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: STROKE,
    borderColor: colors.ink,
  },
  line: { alignSelf: "stretch", width: STROKE, backgroundColor: colors.ink },
  title: { flex: 1, paddingHorizontal: 18, fontFamily: fonts.bold, fontSize: 22, color: colors.ink },
  search: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: STROKE,
    borderColor: colors.ink,
  },
  searchIcon: { width: 62 + STROKE, alignItems: "center" },
  input: {
    flex: 1,
    minWidth: 0,
    alignSelf: "stretch",
    paddingLeft: 18,
    paddingRight: 16,
    fontFamily: fonts.regular,
    fontSize: 18,
    color: colors.ink,
  },
  empty: { paddingHorizontal: 24, paddingVertical: 40, gap: 6 },
  emptyTitle: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 25, color: colors.ink },
  emptyText: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 24, color: colors.slate },
});
