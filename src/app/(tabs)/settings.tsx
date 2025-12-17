import React from "react";
import { View, ScrollView, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Card,
  Title,
  Paragraph,
  List,
  Switch,
  Button,
} from "react-native-paper";
import * as SQLite from "expo-sqlite";
import { initDatabase } from "../../database/database";
import { useRouter } from "expo-router";

export default function SettingsScreen() {
  const router = useRouter();
  const [darkMode, setDarkMode] = React.useState(false);
  const [notifications, setNotifications] = React.useState(true);

  const handleResetData = () => {
    Alert.alert(
      "Reset All Data",
      "Are you sure you want to delete all data? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            try {
              const db = SQLite.openDatabaseSync("expenseManager.db");

              db.execSync(`
                DROP TABLE IF EXISTS settlements;
                DROP TABLE IF EXISTS shares;
                DROP TABLE IF EXISTS payments;
                DROP TABLE IF EXISTS expenses;
                DROP TABLE IF EXISTS group_members;
                DROP TABLE IF EXISTS groups;
                DROP TABLE IF EXISTS current_user;
                DROP TABLE IF EXISTS members;
              `);

              initDatabase();

              Alert.alert("Success", "All data has been reset.", [
                {
                  text: "OK",
                  onPress: () => {
                    router.replace("/welcome");
                  },
                },
              ]);
            } catch (error) {
              console.error("Error resetting data:", error);
              Alert.alert("Error", "Failed to reset data");
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <Title style={styles.header}>Settings</Title>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Appearance</Title>
            <List.Item
              title="Dark Mode"
              description="Use system dark mode setting"
              left={(props) => <List.Icon {...props} icon="theme-light-dark" />}
              right={() => (
                <Switch value={darkMode} onValueChange={setDarkMode} />
              )}
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Notifications</Title>
            <List.Item
              title="Enable Notifications"
              description="Get notified about expenses and settlements"
              left={(props) => <List.Icon {...props} icon="bell" />}
              right={() => (
                <Switch
                  value={notifications}
                  onValueChange={setNotifications}
                />
              )}
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>About</Title>
            <List.Item
              title="Version"
              description="0.1.0"
              left={(props) => <List.Icon {...props} icon="information" />}
            />
            <List.Item
              title="Developer"
              description="PG App Team"
              left={(props) => <List.Icon {...props} icon="code-tags" />}
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Danger Zone</Title>
            <Button
              mode="contained"
              onPress={handleResetData}
              style={styles.resetButton}
              buttonColor="#F44336"
            >
              Reset All Data
            </Button>
            <Paragraph style={styles.warningText}>
              This will delete all expenses, members, groups, and settings. This
              action cannot be undone.
            </Paragraph>
          </Card.Content>
        </Card>
      </ScrollView>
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
  },
  content: {
    padding: 16,
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  resetButton: {
    marginTop: 8,
    marginBottom: 12,
  },
  warningText: {
    color: "#F44336",
    fontSize: 12,
    textAlign: "center",
  },
});
