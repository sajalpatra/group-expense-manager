import React from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Title, Paragraph, Card } from "react-native-paper";

export default function ActivityScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        <Title style={styles.header}>Activity</Title>
        <Card style={styles.card}>
          <Card.Content>
            <Paragraph style={styles.text}>
              Activity feed coming soon! This will show recent expenses,
              settlements, and group activities.
            </Paragraph>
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
  header: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  card: {
    elevation: 2,
  },
  text: {
    textAlign: "center",
    color: "#666",
  },
});
