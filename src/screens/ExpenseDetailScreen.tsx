import React, { useEffect, useState } from "react";
import { View, ScrollView, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Card,
  Title,
  Paragraph,
  Button,
  Divider,
  Chip,
} from "react-native-paper";
import { format } from "date-fns";
import { expenseService } from "../services/expenseService";
import { memberService } from "../services/memberService";
import { Expense, Payment, Share, Member } from "../types";

export default function ExpenseDetailScreen({ route, navigation }: any) {
  const { expenseId } = route.params;
  const [expense, setExpense] = useState<Expense | null>(null);
  const [payments, setPayments] = useState<(Payment & { member: Member })[]>(
    []
  );
  const [shares, setShares] = useState<(Share & { member: Member })[]>([]);

  useEffect(() => {
    loadExpenseDetails();
  }, []);

  const loadExpenseDetails = async () => {
    try {
      const exp = await expenseService.getExpenseById(expenseId);
      if (!exp) {
        Alert.alert("Error", "Expense not found");
        navigation.goBack();
        return;
      }

      const paymentsData = await expenseService.getPaymentsForExpense(
        expenseId
      );
      const sharesData = await expenseService.getSharesForExpense(expenseId);

      const paymentsWithMembers = await Promise.all(
        paymentsData.map(async (p) => {
          const member = await memberService.getMemberById(p.memberId);
          return { ...p, member: member! };
        })
      );

      const sharesWithMembers = await Promise.all(
        sharesData.map(async (s) => {
          const member = await memberService.getMemberById(s.memberId);
          return { ...s, member: member! };
        })
      );

      setExpense(exp);
      setPayments(paymentsWithMembers);
      setShares(sharesWithMembers);
    } catch (error) {
      console.error("Error loading expense details:", error);
      Alert.alert("Error", "Failed to load expense details");
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Expense",
      "Are you sure you want to delete this expense?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await expenseService.deleteExpense(expenseId);
              navigation.goBack();
            } catch (error) {
              Alert.alert("Error", "Failed to delete expense");
            }
          },
        },
      ]
    );
  };

  if (!expense) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.header}>
              <Title style={styles.title}>{expense.title}</Title>
              <Title style={styles.amount}>
                ₹{expense.totalAmount.toFixed(2)}
              </Title>
            </View>

            <View style={styles.metaRow}>
              <Chip style={styles.categoryChip}>{expense.category}</Chip>
              <Paragraph style={styles.date}>
                {format(new Date(expense.date), "MMMM dd, yyyy")}
              </Paragraph>
            </View>

            {expense.notes && (
              <View style={styles.notesSection}>
                <Paragraph style={styles.sectionLabel}>Notes:</Paragraph>
                <Paragraph style={styles.notes}>{expense.notes}</Paragraph>
              </View>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Who Paid</Title>
            {payments.map((payment) => (
              <View key={payment.id} style={styles.row}>
                <Paragraph style={styles.memberName}>
                  {payment.member.name}
                </Paragraph>
                <Chip style={styles.amountChip}>
                  ₹{payment.amountPaid.toFixed(2)}
                </Chip>
              </View>
            ))}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>
              Split Details (
              {expense.distributionType === "equal" ? "Equal" : "Custom"})
            </Title>
            {shares.map((share) => (
              <View key={share.id} style={styles.row}>
                <Paragraph style={styles.memberName}>
                  {share.member.name}
                </Paragraph>
                <Chip style={styles.amountChip}>
                  ₹{share.amountOwed.toFixed(2)}
                </Chip>
              </View>
            ))}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Summary</Title>

            {payments.map((payment) => {
              const shareForMember = shares.find(
                (s) => s.memberId === payment.memberId
              );
              const balance =
                payment.amountPaid - (shareForMember?.amountOwed || 0);

              if (Math.abs(balance) < 0.01) return null;

              return (
                <View key={payment.id} style={styles.summaryRow}>
                  <Paragraph style={styles.memberName}>
                    {payment.member.name}
                  </Paragraph>
                  <Paragraph
                    style={[
                      styles.balanceText,
                      { color: balance > 0 ? "#4CAF50" : "#F44336" },
                    ]}
                  >
                    {balance > 0 ? "Gets back" : "Owes"} ₹
                    {Math.abs(balance).toFixed(2)}
                  </Paragraph>
                </View>
              );
            })}
          </Card.Content>
        </Card>

        <Button
          mode="outlined"
          onPress={handleDelete}
          style={styles.deleteButton}
          textColor="#F44336"
        >
          Delete Expense
        </Button>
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
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  amount: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#6200EE",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryChip: {
    backgroundColor: "#E3F2FD",
  },
  date: {
    fontSize: 14,
    color: "#666",
  },
  notesSection: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#666",
    marginBottom: 4,
  },
  notes: {
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  memberName: {
    fontSize: 16,
    flex: 1,
  },
  amountChip: {
    backgroundColor: "#E8F5E9",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  balanceText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  deleteButton: {
    marginTop: 8,
    marginBottom: 32,
  },
});
