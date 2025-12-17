import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { ActivityIndicator, Text } from "react-native-paper";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  Home,
  Receipt,
  TrendingUp,
  Users,
  Settings,
} from "lucide-react-native";
import { ThemeProvider } from "./src/theme/theme";
import { initDatabase } from "./src/database/database";
import * as SQLite from 'expo-sqlite';

// Screens
import WelcomeScreen from "./src/screens/WelcomeScreen";
import HomeScreen from "./src/screens/HomeScreen";
import ExpensesScreen from "./src/screens/ExpensesScreen";
import AnalyticsScreen from "./src/screens/AnalyticsScreen";
import MembersScreen from "./src/screens/MembersScreen";
import GroupsScreen from "./src/screens/GroupsScreen";
import GroupDetailsScreen from "./src/screens/GroupDetailsScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import AddExpenseScreen from "./src/screens/AddExpenseScreen";
import ExpenseDetailScreen from "./src/screens/ExpenseDetailScreen";
import MemberProfileScreen from "./src/screens/MemberProfileScreen";
import { groupService } from "./src/services/groupService";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabNavigator() {
  const insets = useSafeAreaInsets();
  
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { 
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        tabBarActiveTintColor: "#7C3AED",
        tabBarInactiveTintColor: "#6B7280",
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Expenses"
        component={ExpensesScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Receipt color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <TrendingUp color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Groups"
        component={GroupsScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Settings color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    async function initialize() {
      try {
        await initDatabase();
        
        // Always check if user should see welcome screen
        const user = await groupService.getCurrentUser();
        const groups = await groupService.getUserGroups();
        
        // Clean up orphaned members data if no groups exist
        if (groups.length === 0) {
          const db = await SQLite.openDatabaseAsync('expenseManager.db');
          await db.execAsync(`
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

  const handleWelcomeComplete = async () => {
    // Verify a group was actually created/joined before dismissing welcome
    const groups = await groupService.getUserGroups();
    if (groups.length > 0) {
      setShowWelcome(false);
    }
  };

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

  if (showWelcome) {
    return (
      <ThemeProvider>
        <WelcomeScreen onComplete={handleWelcomeComplete} />
      </ThemeProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen
              name="AddExpense"
              component={AddExpenseScreen}
              options={{
                presentation: "modal",
                headerShown: true,
                title: "Add Expense",
              }}
            />
            <Stack.Screen
              name="ExpenseDetail"
              component={ExpenseDetailScreen}
              options={{ headerShown: true, title: "Expense Details" }}
            />
            <Stack.Screen
              name="MemberProfile"
              component={MemberProfileScreen}
              options={{ headerShown: true, title: "Member Profile" }}
            />
            <Stack.Screen
              name="GroupDetails"
              component={GroupDetailsScreen}
              options={{ headerShown: true, title: "Group Details" }}
            />
            <Stack.Screen
              name="Members"
              component={MembersScreen}
              options={{ headerShown: true, title: "Members" }}
            />
          </Stack.Navigator>
        </NavigationContainer>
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
