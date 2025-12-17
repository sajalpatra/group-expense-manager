import React from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Title, Paragraph, Card } from "react-native-paper";

export default function AnalyticsScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Card>
          <Card.Content>
            <Title>Analytics</Title>
            <Paragraph style={styles.text}>
              Spending analytics and insights coming soon!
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
  text: {
    marginVertical: 16,
    color: "#666",
  },
});
