import { View, Text } from "react-native";

export default function BalanceCard({ name, amount }: { name: string; amount: number }) {
  const color = amount >= 0 ? "green" : "red";
  return (
    <View style={{ padding: 12, borderWidth: 1, marginVertical: 6 }}>
      <Text>{name}</Text>
      <Text style={{ color }}>{amount.toFixed(2)}</Text>
    </View>
  );
}
