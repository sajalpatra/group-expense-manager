import React, { useEffect, useState } from "react";
import { View, ScrollView, StyleSheet, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Card,
  Title,
  Paragraph,
  useTheme,
  DataTable,
  Chip,
} from "react-native-paper";
import { PieChart, BarChart } from "react-native-gifted-charts";
import { settlementService } from "../services/settlementService";
import { expenseService } from "../services/expenseService";
import { memberService } from "../services/memberService";
import { MemberBalance, Expense } from "../types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function AnalyticsScreen() {
  const theme = useTheme();
  const [balances, setBalances] = useState<MemberBalance[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [memberSpendingData, setMemberSpendingData] = useState<any[]>([]);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const memberBalances = await settlementService.getMemberBalances();
      const allExpenses = await expenseService.getAllExpenses();
      const members = await memberService.getAllMembers();

      setBalances(memberBalances);
      setExpenses(allExpenses);

      // Calculate category-wise spending
      const categoryTotals: Record<string, number> = {};
      allExpenses.forEach((expense) => {
        categoryTotals[expense.category] =
          (categoryTotals[expense.category] || 0) + expense.totalAmount;
      });

      const pieData = Object.entries(categoryTotals).map(
        ([category, value], index) => ({
          value,
          label: category,
          color: getCategoryColor(index),
          text: `₹${value.toFixed(0)}`,
        })
      );
      setCategoryData(pieData);

      // Member spending bar chart
      const barData = memberBalances.map((balance, index) => ({
        value: balance.totalPaid,
        label: balance.memberName.substring(0, 3),
        frontColor: balance.netBalance >= 0 ? "#4CAF50" : "#F44336",
      }));
      setMemberSpendingData(barData);
    } catch (error) {
      console.error("Error loading analytics:", error);
    }
  };

  const getCategoryColor = (index: number) => {
    const colors = [
      "#FF6384",
      "#36A2EB",
      "#FFCE56",
      "#4BC0C0",
      "#9966FF",
      "#FF9F40",
      "#FF6384",
      "#C9CBCF",
    ];
    return colors[index % colors.length];
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + e.totalAmount, 0);
  const avgExpense = expenses.length > 0 ? totalExpenses / expenses.length : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <Title style={styles.header}>Analytics & Insights</Title>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <Card style={styles.summaryCard}>
            <Card.Content>
              <Paragraph style={styles.summaryLabel}>Total Expenses</Paragraph>
              <Title style={styles.summaryValue}>
                ₹{totalExpenses.toFixed(2)}
              </Title>
            </Card.Content>
          </Card>

          <Card style={styles.summaryCard}>
            <Card.Content>
              <Paragraph style={styles.summaryLabel}>Avg. Expense</Paragraph>
              <Title style={styles.summaryValue}>
                ₹{avgExpense.toFixed(2)}
              </Title>
            </Card.Content>
          </Card>
        </View>

        <View style={styles.summaryRow}>
          <Card style={styles.summaryCard}>
            <Card.Content>
              <Paragraph style={styles.summaryLabel}>Total Entries</Paragraph>
              <Title style={styles.summaryValue}>{expenses.length}</Title>
            </Card.Content>
          </Card>

          <Card style={styles.summaryCard}>
            <Card.Content>
              <Paragraph style={styles.summaryLabel}>Active Members</Paragraph>
              <Title style={styles.summaryValue}>{balances.length}</Title>
            </Card.Content>
          </Card>
        </View>

        {/* Category Distribution */}
        {categoryData.length > 0 && (
          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.cardTitle}>Spending by Category</Title>
              <View style={styles.chartContainer}>
                <PieChart
                  data={categoryData}
                  donut
                  radius={90}
                  innerRadius={50}
                  centerLabelComponent={() => (
                    <View style={styles.centerLabel}>
                      <Title style={styles.centerLabelText}>
                        ₹{totalExpenses.toFixed(0)}
                      </Title>
                      <Paragraph style={styles.centerLabelSubtext}>
                        Total
                      </Paragraph>
                    </View>
                  )}
                />
              </View>
              <View style={styles.legend}>
                {categoryData.map((item, index) => (
                  <View key={index} style={styles.legendItem}>
                    <View
                      style={[
                        styles.legendColor,
                        { backgroundColor: item.color },
                      ]}
                    />
                    <Paragraph style={styles.legendText}>
                      {item.label}: ₹{item.value.toFixed(2)}
                    </Paragraph>
                  </View>
                ))}
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Member Spending */}
        {memberSpendingData.length > 0 && (
          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.cardTitle}>Member Contributions</Title>
              <View style={styles.barChartContainer}>
                <BarChart
                  data={memberSpendingData}
                  width={SCREEN_WIDTH - 80}
                  height={200}
                  barWidth={40}
                  noOfSections={4}
                  yAxisThickness={0}
                  xAxisThickness={1}
                  xAxisColor="#E0E0E0"
                  yAxisTextStyle={{ color: "#666" }}
                  showGradient
                />
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Net Balance Table */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Net Balance Summary</Title>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title>Member</DataTable.Title>
                <DataTable.Title numeric>Paid</DataTable.Title>
                <DataTable.Title numeric>Owed</DataTable.Title>
                <DataTable.Title numeric>Balance</DataTable.Title>
              </DataTable.Header>

              {balances.map((balance) => (
                <DataTable.Row key={balance.memberId}>
                  <DataTable.Cell>{balance.memberName}</DataTable.Cell>
                  <DataTable.Cell numeric>
                    ₹{balance.totalPaid.toFixed(2)}
                  </DataTable.Cell>
                  <DataTable.Cell numeric>
                    ₹{balance.totalOwed.toFixed(2)}
                  </DataTable.Cell>
                  <DataTable.Cell numeric>
                    <Chip
                      style={{
                        backgroundColor:
                          balance.netBalance >= 0 ? "#E8F5E9" : "#FFEBEE",
                      }}
                      textStyle={{
                        color: balance.netBalance >= 0 ? "#4CAF50" : "#F44336",
                        fontWeight: "bold",
                      }}
                    >
                      {balance.netBalance >= 0 ? "+" : ""}₹
                      {balance.netBalance.toFixed(2)}
                    </Chip>
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable>
          </Card.Content>
        </Card>

        {/* Insights */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Insights</Title>
            {balances.length > 0 && (
              <>
                <Paragraph style={styles.insight}>
                  💰 Top Spender:{" "}
                  <Paragraph style={styles.boldText}>
                    {
                      balances.reduce((max, b) =>
                        b.totalPaid > max.totalPaid ? b : max
                      ).memberName
                    }
                  </Paragraph>{" "}
                  with ₹
                  {balances
                    .reduce((max, b) => (b.totalPaid > max.totalPaid ? b : max))
                    .totalPaid.toFixed(2)}
                </Paragraph>

                <Paragraph style={styles.insight}>
                  📊 Most Common Category:{" "}
                  <Paragraph style={styles.boldText}>
                    {categoryData.length > 0
                      ? categoryData.reduce((max, c) =>
                          c.value > max.value ? c : max
                        ).label
                      : "N/A"}
                  </Paragraph>
                </Paragraph>

                <Paragraph style={styles.insight}>
                  🔢 Total Transactions:{" "}
                  <Paragraph style={styles.boldText}>
                    {expenses.length}
                  </Paragraph>
                </Paragraph>
              </>
            )}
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
  summaryRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  summaryCard: {
    flex: 1,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#666",
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 4,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: "center",
    marginVertical: 16,
  },
  centerLabel: {
    alignItems: "center",
  },
  centerLabelText: {
    fontSize: 20,
    fontWeight: "bold",
  },
  centerLabelSubtext: {
    fontSize: 12,
    color: "#666",
  },
  legend: {
    marginTop: 16,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
  },
  barChartContainer: {
    marginVertical: 16,
    alignItems: "center",
  },
  insight: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 22,
  },
  boldText: {
    fontWeight: "bold",
  },
});
