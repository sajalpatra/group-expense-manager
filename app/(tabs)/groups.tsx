import { View, Text, Button, FlatList } from "react-native";
import { useRouter } from "expo-router";

const mockGroups = [
  { id: "g1", name: "Room 12" },
  { id: "g2", name: "Kitchen Team" }
];

export default function Groups() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 18, marginBottom: 12 }}>Your Groups</Text>
      <FlatList
        data={mockGroups}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <Button title={item.name} onPress={() => router.push(`/group/${item.id}/expenses`)} />
        )}
      />
      <View style={{ height: 12 }} />
      <Button title="Join via Invite" onPress={() => router.push("/invite/ABC123")} />
    </View>
  );
}
