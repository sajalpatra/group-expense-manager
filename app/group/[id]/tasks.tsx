import { View, Text, Button } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function GroupTasks() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 18 }}>Tasks - Group {id}</Text>
      <View style={{ height: 12 }} />
      <Button title="Create Task" onPress={() => router.push(`/group/${id}/task-new`)} />
    </View>
  );
}
