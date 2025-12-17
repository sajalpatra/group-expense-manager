import React from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Title, Paragraph, Card, Button } from "react-native-paper";
import { useRouter } from "expo-router";

export default function AddExpenseScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Card>
          <Card.Content>
            <Title>Add Expense</Title>
            <Paragraph style={styles.text}>
              Expense form coming soon! This will allow you to add and split
              expenses.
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
    marginVertical: 16,
    color: "#666",
  },
  button: {
    marginTop: 8,
  },
});
