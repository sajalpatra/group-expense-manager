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
import { initDatabase } from "../database/database";
import { CommonActions } from "@react-navigation/native";

export default function SettingsScreen({ navigation }: any) {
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
              const db = await SQLite.openDatabaseAsync("expenseManager.db");

              // Drop all tables
              await db.execAsync(`
                DROP TABLE IF EXISTS settlements;
                DROP TABLE IF EXISTS shares;
                DROP TABLE IF EXISTS payments;
                DROP TABLE IF EXISTS expenses;
                DROP TABLE IF EXISTS group_members;
                DROP TABLE IF EXISTS groups;
                DROP TABLE IF EXISTS current_user;
                DROP TABLE IF EXISTS members;
              `);

              // Reinitialize database
              await initDatabase();

              Alert.alert(
                "Success",
                "All data has been reset. The app will restart.",
                [
                  {
                    text: "OK",
                    onPress: () => {
                      // This will trigger a reload by navigating to a non-existent route and back
                      // In a production app, you might want to use a proper app restart mechanism
                      if (typeof window !== "undefined" && window.location) {
                        window.location.reload();
                      }
                    },
                  },
                ]
              );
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
              description="Get notified about new expenses and settlements"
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
            <Title style={styles.cardTitle}>Data & Privacy</Title>
            <List.Item
              title="Export Data"
              description="Export all expenses as CSV or PDF"
              left={(props) => <List.Icon {...props} icon="download" />}
              onPress={() => {}}
            />
            <List.Item
              title="Backup Data"
              description="Create a backup of all your data"
              left={(props) => <List.Icon {...props} icon="backup-restore" />}
              onPress={() => {}}
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>About</Title>
            <Paragraph>Group Expense Manager</Paragraph>
            <Paragraph style={styles.version}>Version 1.0.0</Paragraph>
            <Paragraph style={styles.description}>
              Manage group expenses, split bills, and track settlements with
              ease.
            </Paragraph>
          </Card.Content>
        </Card>

        <Card style={[styles.card, styles.dangerCard]}>
          <Card.Content>
            <Title style={[styles.cardTitle, styles.dangerText]}>
              Danger Zone
            </Title>
            <Paragraph style={styles.dangerDescription}>
              This action will permanently delete all expenses, members, and
              settlements. This cannot be undone.
            </Paragraph>
            <Button
              mode="contained"
              onPress={handleResetData}
              buttonColor="#F44336"
              style={styles.resetButton}
            >
              Reset All Data
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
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
    marginBottom: 8,
  },
  version: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  description: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
  },
  dangerCard: {
    borderColor: "#F44336",
    borderWidth: 1,
  },
  dangerText: {
    color: "#F44336",
  },
  dangerDescription: {
    fontSize: 14,
    color: "#666",
    marginVertical: 12,
  },
  resetButton: {
    marginTop: 8,
  },
});
