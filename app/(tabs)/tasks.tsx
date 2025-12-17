import { View, Text } from "react-native";

export default function Tasks() {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 18 }}>Tasks Overview</Text>
      <Text>Upcoming assignments and quick actions will appear here.</Text>
    </View>
  );
}
