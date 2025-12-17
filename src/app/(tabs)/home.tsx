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
import { useRouter, useFocusEffect } from "expo-router";
import {
  ArrowUpCircle,
  ArrowDownCircle,
  DollarSign,
} from "lucide-react-native";
import { settlementService } from "../../services/settlementService";
import { MemberBalance, SettlementSuggestion } from "../../types";

export default function HomeScreen() {
  const router = useRouter();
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
                  onPress={() => router.push("/(tabs)/groups")}
                  style={styles.emptyButton}
                >
                  Go to Groups
                </Button>
              </Card.Content>
            </Card>
          ) : (
            <>
              <Card style={styles.card}>
                <Card.Content>
                  <Title style={styles.cardTitle}>Total Expenses</Title>
                  <View style={styles.totalRow}>
                    <DollarSign color={theme.colors.primary} size={32} />
                    <Title style={styles.totalAmount}>
                      ₹{totalExpenses.toFixed(2)}
                    </Title>
                  </View>
                </Card.Content>
              </Card>

              <Card style={styles.card}>
                <Card.Content>
                  <Title style={styles.cardTitle}>Member Balances</Title>
                  {balances.map((balance) => (
                    <View key={balance.memberId} style={styles.balanceRow}>
                      <Paragraph style={styles.memberName}>
                        {balance.memberName}
                      </Paragraph>
                      <View style={styles.balanceInfo}>
                        <Paragraph
                          style={[
                            styles.balanceAmount,
                            { color: getBalanceColor(balance.netBalance) },
                          ]}
                        >
                          ₹{Math.abs(balance.netBalance).toFixed(2)}
                        </Paragraph>
                        {balance.netBalance !== 0 &&
                          (balance.netBalance > 0 ? (
                            <ArrowUpCircle color="#4CAF50" size={20} />
                          ) : (
                            <ArrowDownCircle color="#F44336" size={20} />
                          ))}
                      </View>
                    </View>
                  ))}
                </Card.Content>
              </Card>

              {settlements.length > 0 && (
                <Card style={styles.card}>
                  <Card.Content>
                    <Title style={styles.cardTitle}>
                      Settlement Suggestions
                    </Title>
                    {settlements.map((settlement, index) => (
                      <View key={index} style={styles.settlementRow}>
                        <Paragraph>
                          <Paragraph style={styles.bold}>
                            {settlement.from.name}
                          </Paragraph>
                          {" pays "}
                          <Paragraph style={styles.bold}>
                            {settlement.to.name}
                          </Paragraph>
                        </Paragraph>
                        <Chip>₹{settlement.amount.toFixed(2)}</Chip>
                      </View>
                    ))}
                    <Button
                      mode="contained"
                      onPress={handleSettleAll}
                      style={styles.settleButton}
                    >
                      Settle All
                    </Button>
                  </Card.Content>
                </Card>
              )}
            </>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 80,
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
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#7C3AED",
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  memberName: {
    fontSize: 16,
  },
  balanceInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  balanceAmount: {
    fontSize: 16,
    fontWeight: "bold",
  },
  settlementRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  bold: {
    fontWeight: "bold",
  },
  settleButton: {
    marginTop: 16,
  },
  emptyTitle: {
    fontSize: 20,
    marginBottom: 8,
  },
  emptyText: {
    marginBottom: 16,
    color: "#666",
  },
  emptyButton: {
    marginTop: 8,
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 16,
    backgroundColor: "#7C3AED",
  },
});
