import { View, Text } from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function Settle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 18 }}>Settle Up - Group {id}</Text>
      <Text>Suggested payments will appear here.</Text>
    </View>
  );
}
