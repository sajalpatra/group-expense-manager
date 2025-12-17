import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Title, Paragraph, DataTable, Chip } from 'react-native-paper';
import { memberService } from '../services/memberService';
import { expenseService } from '../services/expenseService';
import { settlementService } from '../services/settlementService';
import { Member, Expense, Payment, Share } from '../types';
import { format } from 'date-fns';

export default function MemberProfileScreen({ route }: any) {
  const { memberId } = route.params;
  const [member, setMember] = useState<Member | null>(null);
  const [memberExpenses, setMemberExpenses] = useState<Expense[]>([]);
  const [totalPaid, setTotalPaid] = useState(0);
  const [totalOwed, setTotalOwed] = useState(0);
  const [netBalance, setNetBalance] = useState(0);

  useEffect(() => {
    loadMemberData();
  }, []);

  const loadMemberData = async () => {
    try {
      const memberData = await memberService.getMemberById(memberId);
      setMember(memberData);

      // Get all expenses
      const allExpenses = await expenseService.getAllExpenses();
      
      // Filter expenses where member is involved
      const involvedExpenses: Expense[] = [];
      let paid = 0;
      let owed = 0;

      for (const expense of allExpenses) {
        const payments = await expenseService.getPaymentsForExpense(expense.id);
        const shares = await expenseService.getSharesForExpense(expense.id);

        const memberPayment = payments.find(p => p.memberId === memberId);
        const memberShare = shares.find(s => s.memberId === memberId);

        if (memberPayment || memberShare) {
          involvedExpenses.push(expense);
          paid += memberPayment?.amountPaid || 0;
          owed += memberShare?.amountOwed || 0;
        }
      }

      setMemberExpenses(involvedExpenses);
      setTotalPaid(paid);
      setTotalOwed(owed);
      setNetBalance(paid - owed);
    } catch (error) {
      console.error('Error loading member data:', error);
    }
  };

  if (!member) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.memberName}>{member.name}</Title>
          <Paragraph style={styles.status}>
            {member.isActive ? '✅ Active' : '❌ Inactive'}
          </Paragraph>
        </Card.Content>
      </Card>

      <View style={styles.balanceRow}>
        <Card style={styles.balanceCard}>
          <Card.Content>
            <Paragraph style={styles.balanceLabel}>Total Paid</Paragraph>
            <Title style={[styles.balanceValue, { color: '#2196F3' }]}>
              ₹{totalPaid.toFixed(2)}
            </Title>
          </Card.Content>
        </Card>

        <Card style={styles.balanceCard}>
          <Card.Content>
            <Paragraph style={styles.balanceLabel}>Total Owed</Paragraph>
            <Title style={[styles.balanceValue, { color: '#FF9800' }]}>
              ₹{totalOwed.toFixed(2)}
            </Title>
          </Card.Content>
        </Card>
      </View>

      <Card style={styles.netBalanceCard}>
        <Card.Content>
          <Paragraph style={styles.balanceLabel}>Net Balance</Paragraph>
          <Title style={[
            styles.netBalanceValue,
            { color: netBalance >= 0 ? '#4CAF50' : '#F44336' }
          ]}>
            {netBalance >= 0 ? '+' : ''}₹{netBalance.toFixed(2)}
          </Title>
          <Paragraph style={styles.balanceDescription}>
            {netBalance > 0 
              ? `${member.name} should receive this amount`
              : netBalance < 0
              ? `${member.name} needs to pay this amount`
              : 'All settled up!'}
          </Paragraph>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Transaction History</Title>
          <Paragraph style={styles.hint}>
            Showing {memberExpenses.length} expense{memberExpenses.length !== 1 ? 's' : ''}
          </Paragraph>

          <DataTable>
            <DataTable.Header>
              <DataTable.Title>Date</DataTable.Title>
              <DataTable.Title>Expense</DataTable.Title>
              <DataTable.Title numeric>Amount</DataTable.Title>
            </DataTable.Header>

            {memberExpenses.slice(0, 10).map((expense) => (
              <DataTable.Row key={expense.id}>
                <DataTable.Cell>{format(new Date(expense.date), 'MMM dd')}</DataTable.Cell>
                <DataTable.Cell>{expense.title}</DataTable.Cell>
                <DataTable.Cell numeric>₹{expense.totalAmount.toFixed(2)}</DataTable.Cell>
              </DataTable.Row>
            ))}
          </DataTable>

          {memberExpenses.length === 0 && (
            <Paragraph style={styles.emptyText}>No transactions yet</Paragraph>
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
    backgroundColor: '#fff',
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
  memberName: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  status: {
    textAlign: 'center',
    fontSize: 16,
    marginTop: 8,
  },
  balanceRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  balanceCard: {
    flex: 1,
    elevation: 2,
  },
  balanceLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  balanceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 4,
  },
  netBalanceCard: {
    marginBottom: 16,
    elevation: 4,
    backgroundColor: '#F5F5F5',
  },
  netBalanceValue: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 4,
  },
  balanceDescription: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 16,
  },
});
