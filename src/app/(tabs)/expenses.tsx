import React, { useEffect, useState, useCallback } from "react";
import { View, ScrollView, StyleSheet, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Card,
  Title,
  Paragraph,
  Chip,
  Searchbar,
  Button,
  FAB,
} from "react-native-paper";
import { useRouter, useFocusEffect } from "expo-router";
import { format } from "date-fns";
import { expenseService } from "../../services/expenseService";
import { memberService } from "../../services/memberService";
import { Expense, Member, Payment, Share } from "../../types";

interface ExpenseWithDetails extends Expense {
  payments: (Payment & { memberName: string })[];
  shares: (Share & { memberName: string })[];
}

export default function ExpensesScreen() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<ExpenseWithDetails[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<
    ExpenseWithDetails[]
  >([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [members, setMembers] = useState<Record<string, Member>>({});

  const loadData = async () => {
    try {
      const allExpenses = await expenseService.getAllExpenses();
      const allMembers = await memberService.getAllMembers();
      const memberMap: Record<string, Member> = {};
      allMembers.forEach((m) => (memberMap[m.id] = m));
      setMembers(memberMap);

      const expensesWithDetails: ExpenseWithDetails[] = await Promise.all(
        allExpenses.map(async (expense) => {
          const payments = await expenseService.getPaymentsForExpense(
            expense.id
          );
          const shares = await expenseService.getSharesForExpense(expense.id);

          return {
            ...expense,
            payments: payments.map((p) => ({
              ...p,
              memberName: memberMap[p.memberId]?.name || "Unknown",
            })),
            shares: shares.map((s) => ({
              ...s,
              memberName: memberMap[s.memberId]?.name || "Unknown",
            })),
          };
        })
      );

      setExpenses(expensesWithDetails);
      setFilteredExpenses(expensesWithDetails);
    } catch (error) {
      console.error("Error loading expenses:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === "") {
      setFilteredExpenses(expenses);
    } else {
      const filtered = expenses.filter(
        (expense) =>
          expense.title.toLowerCase().includes(query.toLowerCase()) ||
          expense.category.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredExpenses(filtered);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Vegetables: "#4CAF50",
      Fruits: "#FF9800",
      Dairy: "#2196F3",
      Snacks: "#9C27B0",
      Beverages: "#00BCD4",
      Groceries: "#795548",
      Meat: "#F44336",
      Other: "#607D8B",
    };
    return colors[category] || "#666";
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        <Searchbar
          placeholder="Search expenses..."
          onChangeText={handleSearch}
          value={searchQuery}
          style={styles.searchBar}
        />

        <ScrollView
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.scrollContent}
        >
          {filteredExpenses.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Paragraph style={styles.emptyText}>
                  No expenses found
                </Paragraph>
                <Button
                  mode="contained"
                  onPress={() => router.push("/add-expense")}
                  style={styles.addButton}
                >
                  Add Your First Expense
                </Button>
              </Card.Content>
            </Card>
          ) : (
            filteredExpenses.map((expense) => (
              <Card
                key={expense.id}
                style={styles.expenseCard}
                onPress={() =>
                  router.push({
                    pathname: "/expense-detail",
                    params: { expenseId: expense.id },
                  })
                }
              >
                <Card.Content>
                  <View style={styles.header}>
                    <Title style={styles.title}>{expense.title}</Title>
                    <Title style={styles.amount}>
                      ₹{expense.totalAmount.toFixed(2)}
                    </Title>
                  </View>

                  <View style={styles.metaRow}>
                    <Chip
                      style={[
                        styles.categoryChip,
                        {
                          backgroundColor:
                            getCategoryColor(expense.category) + "33",
                        },
                      ]}
                      textStyle={{ color: getCategoryColor(expense.category) }}
                    >
                      {expense.category}
                    </Chip>
                    <Paragraph style={styles.date}>
                      {format(new Date(expense.date), "MMM dd, yyyy")}
                    </Paragraph>
                  </View>

                  <View style={styles.detailsRow}>
                    <Paragraph style={styles.label}>Paid by:</Paragraph>
                    <Paragraph style={styles.detail}>
                      {expense.payments
                        .map(
                          (p) => `${p.memberName} (₹${p.amountPaid.toFixed(2)})`
                        )
                        .join(", ")}
                    </Paragraph>
                  </View>

                  <View style={styles.detailsRow}>
                    <Paragraph style={styles.label}>Split: </Paragraph>
                    <Paragraph style={styles.detail}>
                      {expense.distributionType === "equal"
                        ? "Equal"
                        : "Custom"}{" "}
                      • {expense.shares.length} members
                    </Paragraph>
                  </View>
                </Card.Content>
              </Card>
            ))
          )}
        </ScrollView>

        <FAB
          icon="plus"
          style={styles.fab}
          onPress={() => router.push("/add-expense")}
        />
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
  },
  searchBar: {
    margin: 16,
    elevation: 2,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 80,
  },
  emptyCard: {
    marginTop: 20,
  },
  emptyText: {
    textAlign: "center",
    marginBottom: 16,
    color: "#666",
  },
  addButton: {
    marginTop: 8,
  },
  expenseCard: {
    marginBottom: 12,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    flex: 1,
  },
  amount: {
    fontSize: 20,
    color: "#7C3AED",
    fontWeight: "bold",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  categoryChip: {
    marginRight: 8,
  },
  date: {
    color: "#666",
    fontSize: 14,
  },
  detailsRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  label: {
    fontWeight: "bold",
    marginRight: 4,
  },
  detail: {
    flex: 1,
    color: "#666",
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 16,
    backgroundColor: "#7C3AED",
  },
});
