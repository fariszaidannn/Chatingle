import { Link } from "expo-router";
import { View } from "react-native";

export default function Landing() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Link href="/universities" style={{ fontSize: 32 }}>
        Chatingle
      </Link>
    </View>
  );
}
