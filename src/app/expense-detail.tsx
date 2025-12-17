import React from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Title, Paragraph, Card, Button } from "react-native-paper";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function ExpenseDetailScreen() {
  const router = useRouter();
  const { expenseId } = useLocalSearchParams();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Card>
          <Card.Content>
            <Title>Expense Details</Title>
            <Paragraph style={styles.text}>Expense ID: {expenseId}</Paragraph>
            <Paragraph style={styles.text}>
              Detailed expense view coming soon!
            </Paragraph>
            <Button
              mode="contained"
              onPress={() => router.back()}
              style={styles.button}
            >
              Go Back
            </Button>
          </Card.Content>
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  container: {
    flex: 1,
    padding: 16,
  },
  text: {
    marginVertical: 8,
    color: "#666",
  },
  button: {
    marginTop: 8,
  },
});
