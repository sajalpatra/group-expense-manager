import { View, Text, Button, TextInput } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";

export default function TaskNew() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [name, setName] = useState("");
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 18 }}>Create Task</Text>
      <TextInput
        placeholder="Task name (e.g., rice cook)"
        value={name}
        onChangeText={setName}
        style={{ borderWidth: 1, padding: 8, marginTop: 12 }}
      />
      <View style={{ height: 12 }} />
      <Button title="Save" onPress={() => router.back()} />
    </View>
  );
}
