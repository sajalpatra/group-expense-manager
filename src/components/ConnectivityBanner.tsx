import { View, Text } from "react-native";
export default function ConnectivityBanner({ online }: { online: boolean }) {
  return (
    <View style={{ padding: 8, backgroundColor: online ? "#d4edda" : "#f8d7da" }}>
      <Text>{online ? "Online" : "Offline - changes queued"}</Text>
    </View>
  );
}
