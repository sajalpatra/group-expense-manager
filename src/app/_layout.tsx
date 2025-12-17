import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { ActivityIndicator, Text } from "react-native-paper";
import { Stack, useRouter, useSegments } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "../theme/theme";
import { initDatabase } from "../database/database";
import { groupService } from "../services/groupService";
import * as SQLite from "expo-sqlite";

export default function RootLayout() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    async function initialize() {
      try {
        initDatabase();

        // Check if user should see welcome screen
        const user = groupService.getCurrentUser();
        const groups = groupService.getUserGroups();

        // Clean up orphaned members data if no groups exist
        if (groups.length === 0) {
          const db = SQLite.openDatabaseSync("expenseManager.db");
          db.execSync(`
            DELETE FROM settlements;
            DELETE FROM shares;
            DELETE FROM payments;
            DELETE FROM expenses;
            DELETE FROM members;
          `);
          setShowWelcome(true);
        }

        setIsLoading(false);
      } catch (err) {
        console.error("Failed to initialize database:", err);
        setError("Failed to initialize app");
        setIsLoading(false);
      }
    }
    initialize();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (showWelcome && segments[0] !== "welcome") {
        router.replace("/welcome");
      } else if (!showWelcome && segments[0] === "welcome") {
        router.replace("/(tabs)/groups");
      }
    }
  }, [isLoading, showWelcome, segments]);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Initializing...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="invite/[code]" />
          <Stack.Screen
            name="group/[id]/expenses"
            options={{ headerShown: true, title: "Expenses" }}
          />
          <Stack.Screen
            name="group/[id]/expense-new"
            options={{
              headerShown: true,
              title: "Add Expense",
              presentation: "modal",
            }}
          />
          <Stack.Screen
            name="group/[id]/settle"
            options={{ headerShown: true, title: "Settle Up" }}
          />
          <Stack.Screen
            name="group/[id]/tasks"
            options={{ headerShown: true, title: "Tasks" }}
          />
          <Stack.Screen
            name="group/[id]/task-new"
            options={{
              headerShown: true,
              title: "New Task",
              presentation: "modal",
            }}
          />
          <Stack.Screen
            name="settings"
            options={{ headerShown: true, title: "Settings" }}
          />
          <Stack.Screen
            name="members"
            options={{ headerShown: true, title: "Members" }}
          />
          <Stack.Screen
            name="add-expense"
            options={{
              headerShown: true,
              title: "Add Expense",
              presentation: "modal",
            }}
          />
          <Stack.Screen
            name="expense-detail"
            options={{ headerShown: true, title: "Expense Details" }}
          />
          <Stack.Screen
            name="member-profile"
            options={{ headerShown: true, title: "Member Profile" }}
          />
          <Stack.Screen
            name="group-details"
            options={{ headerShown: true, title: "Group Details" }}
          />
          <Stack.Screen
            name="analytics"
            options={{ headerShown: true, title: "Analytics" }}
          />
        </Stack>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorText: {
    fontSize: 16,
    color: "#B00020",
    textAlign: "center",
  },
});
