import React, { useEffect, useState, useCallback } from "react";
import { View, ScrollView, StyleSheet, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Card,
  Title,
  Paragraph,
  Button,
  FAB,
  useTheme,
  Chip,
} from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import {
  ArrowUpCircle,
  ArrowDownCircle,
  DollarSign,
} from "lucide-react-native";
import { settlementService } from "../services/settlementService";
import { MemberBalance, SettlementSuggestion } from "../types";

export default function HomeScreen({ navigation }: any) {
  const theme = useTheme();
  const [balances, setBalances] = useState<MemberBalance[]>([]);
  const [settlements, setSettlements] = useState<SettlementSuggestion[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [hasNoData, setHasNoData] = useState(false);

  const loadData = async () => {
    try {
      const memberBalances = await settlementService.getMemberBalances();
      const optimalSettlements =
        await settlementService.getOptimalSettlements();

      setBalances(memberBalances);
      setSettlements(optimalSettlements);
      setHasNoData(memberBalances.length === 0);

      // Calculate total expenses
      const total = memberBalances.reduce((sum, b) => sum + b.totalPaid, 0);
      setTotalExpenses(total);
    } catch (error) {
      console.error("Error loading data:", error);
      setHasNoData(true);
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

  const handleSettleAll = async () => {
    try {
      await settlementService.settleAll();
      await loadData();
    } catch (error) {
      console.error("Error settling all:", error);
    }
  };

  const getBalanceColor = (balance: number) => {
    if (balance > 0) return "#4CAF50";
    if (balance < 0) return "#F44336";
    return "#666";
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.scrollContent}
        >
          <Title style={styles.header}>Group Expense Manager</Title>

          {hasNoData ? (
            <Card style={styles.card}>
              <Card.Content>
                <Title style={styles.emptyTitle}>No Data Available</Title>
                <Paragraph style={styles.emptyText}>
                  Start by adding members and recording your first expense, or
                  join a group to get started.
                </Paragraph>
                <Button
                  mode="contained"
                  onPress={() => navigation.navigate("Groups")}
                  style={styles.emptyButton}
                >
                  Go to Groups
                </Button>
              </Card.Content>
            </Card>
          ) : (
            <>
              {/* Summary Card */}
              <Card style={styles.card}>
                <Card.Content>
                  <View style={styles.summaryRow}>
                    <View style={styles.summaryItem}>
                      <DollarSign color={theme.colors.primary} size={24} />
                      <Paragraph style={styles.summaryLabel}>
                        Total Spent
                      </Paragraph>
                      <Title style={styles.summaryValue}>
                        ₹{totalExpenses.toFixed(2)}
                      </Title>
                    </View>
                    <View style={styles.summaryItem}>
                      <ArrowUpCircle color="#4CAF50" size={24} />
                      <Paragraph style={styles.summaryLabel}>
                        To Receive
                      </Paragraph>
                      <Title
                        style={[styles.summaryValue, { color: "#4CAF50" }]}
                      >
                        ₹
                        {balances
                          .filter((b) => b.netBalance > 0)
                          .reduce((sum, b) => sum + b.netBalance, 0)
                          .toFixed(2)}
                      </Title>
                    </View>
                    <View style={styles.summaryItem}>
                      <ArrowDownCircle color="#F44336" size={24} />
                      <Paragraph style={styles.summaryLabel}>To Pay</Paragraph>
                      <Title
                        style={[styles.summaryValue, { color: "#F44336" }]}
                      >
                        ₹
                        {Math.abs(
                          balances
                            .filter((b) => b.netBalance < 0)
                            .reduce((sum, b) => sum + b.netBalance, 0)
                        ).toFixed(2)}
                      </Title>
                    </View>
                  </View>
                </Card.Content>
              </Card>

              {/* Settlements Needed */}
              {settlements.length > 0 && (
                <Card style={styles.card}>
                  <Card.Title title="Settlements Needed" />
                  <Card.Content>
                    {settlements.map((settlement, index) => (
                      <View key={index} style={styles.settlementRow}>
                        <Paragraph style={styles.settlementText}>
                          <Paragraph style={styles.boldText}>
                            {settlement.from.name}
                          </Paragraph>
                          {" → "}
                          <Paragraph style={styles.boldText}>
                            {settlement.to.name}
                          </Paragraph>
                        </Paragraph>
                        <Chip style={styles.amountChip}>
                          ₹{settlement.amount.toFixed(2)}
                        </Chip>
                      </View>
                    ))}
                  </Card.Content>
                  <Card.Actions>
                    <Button mode="contained" onPress={handleSettleAll}>
                      Settle All
                    </Button>
                  </Card.Actions>
                </Card>
              )}

              {/* Member Balances */}
              <Card style={styles.card}>
                <Card.Title title="Member Balances" />
                <Card.Content>
                  {balances.map((balance) => (
                    <View
                      key={balance.memberId}
                      style={[
                        styles.balanceRow,
                        {
                          borderLeftColor: getBalanceColor(balance.netBalance),
                        },
                      ]}
                    >
                      <View>
                        <Paragraph style={styles.memberName}>
                          {balance.memberName}
                        </Paragraph>
                        <Paragraph style={styles.balanceDetails}>
                          Paid: ₹{balance.totalPaid.toFixed(2)} | Owed: ₹
                          {balance.totalOwed.toFixed(2)}
                        </Paragraph>
                      </View>
                      <Title
                        style={[
                          styles.balanceAmount,
                          { color: getBalanceColor(balance.netBalance) },
                        ]}
                      >
                        {balance.netBalance > 0 ? "+" : ""}₹
                        {balance.netBalance.toFixed(2)}
                      </Title>
                    </View>
                  ))}
                </Card.Content>
              </Card>

              {/* Quick Actions */}
              <Card style={styles.card}>
                <Card.Title title="Quick Actions" />
                <Card.Content>
                  <Button
                    mode="outlined"
                    onPress={() => navigation.navigate("Expenses")}
                    style={styles.actionButton}
                  >
                    View All Expenses
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={() => navigation.navigate("Analytics")}
                    style={styles.actionButton}
                  >
                    View Analytics
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={() => navigation.navigate("Members")}
                    style={styles.actionButton}
                  >
                    Manage Members
                  </Button>
                </Card.Content>
              </Card>
            </>
          )}
        </ScrollView>

        {!hasNoData && (
          <FAB
            style={styles.fab}
            icon="plus"
            label="Add Expense"
            onPress={() => navigation.navigate("AddExpense")}
          />
        )}
      </View>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 3,
    borderRadius: 16,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  summaryItem: {
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 12,
    marginTop: 4,
    color: "#666",
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 4,
  },
  settlementRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  settlementText: {
    flex: 1,
  },
  boldText: {
    fontWeight: "bold",
  },
  amountChip: {
    backgroundColor: "#EDE9FE",
    elevation: 1,
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderLeftWidth: 4,
    marginBottom: 8,
    backgroundColor: "#F5F5F5",
    borderRadius: 4,
  },
  memberName: {
    fontSize: 16,
    fontWeight: "bold",
  },
  balanceDetails: {
    fontSize: 12,
    color: "#666",
  },
  balanceAmount: {
    fontSize: 18,
    fontWeight: "bold",
  },
  actionButton: {
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 12,
    color: "#374151",
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
    color: "#6B7280",
    marginBottom: 24,
    lineHeight: 24,
  },
  emptyButton: {
    marginTop: 8,
  },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
