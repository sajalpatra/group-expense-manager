import { View, Text, Button } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function GroupExpenses() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 18 }}>Group {id} - Expenses</Text>
      <View style={{ height: 12 }} />
      <Button title="Add Expense" onPress={() => router.push(`/group/${id}/expense-new`)} />
      <View style={{ height: 12 }} />
      <Button title="Settle Up" onPress={() => router.push(`/group/${id}/settle`)} />
      <View style={{ height: 12 }} />
      <Button title="Tasks" onPress={() => router.push(`/group/${id}/tasks`)} />
    </View>
  );
}
