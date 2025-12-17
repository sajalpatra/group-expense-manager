import { View, Text, Button } from "react-native";
import { useRouter } from "expo-router";

export default function Login() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 20, marginBottom: 12 }}>PG/Hostel Split & Tasks</Text>
      <Button title="Continue" onPress={() => router.replace("/(tabs)/groups")} />
    </View>
  );
}
