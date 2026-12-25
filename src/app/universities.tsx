import { useRouter } from "expo-router";
import { Button, View } from "react-native";

export default function Universities() {
  const router = useRouter();

  return (
    <View style={{ padding: 16 }}>
      <Button title="Bursa Uludag" onPress={() => router.navigate("/chat")} />
    </View>
  );
}
