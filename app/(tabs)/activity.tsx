import { View, Text } from "react-native";

export default function Activity() {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 18 }}>Activity Log</Text>
      <Text>Recent expenses, settlements, and task changes.</Text>
    </View>
  );
}
