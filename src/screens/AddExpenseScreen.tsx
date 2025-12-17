import React, { useState, useEffect } from "react";
import { View, ScrollView, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  Chip,
  RadioButton,
  SegmentedButtons,
  useTheme,
} from "react-native-paper";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { memberService } from "../services/memberService";
import { expenseService } from "../services/expenseService";
import { Member, ExpenseCategory } from "../types";
import { format } from "date-fns";

const expenseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  totalAmount: z.string().min(1, "Amount is required"),
  category: z.string().min(1, "Category is required"),
  distributionType: z.enum(["equal", "custom"]),
  notes: z.string().optional(),
});

type ExpenseFormData = z.infer<typeof expenseSchema>;

const CATEGORIES: ExpenseCategory[] = [
  "Vegetables",
  "Fruits",
  "Dairy",
  "Snacks",
  "Beverages",
  "Groceries",
  "Meat",
  "Other",
];

export default function AddExpenseScreen({ navigation }: any) {
  const theme = useTheme();
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedPayers, setSelectedPayers] = useState<Record<string, string>>(
    {}
  );
  const [selectedParticipants, setSelectedParticipants] = useState<Set<string>>(
    new Set()
  );
  const [customShares, setCustomShares] = useState<Record<string, string>>({});

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: "",
      totalAmount: "",
      category: "Groceries",
      distributionType: "equal",
      notes: "",
    },
  });

  const distributionType = watch("distributionType");
  const totalAmount = parseFloat(watch("totalAmount")) || 0;

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    const activeMembers = await memberService.getActiveMembers();
    setMembers(activeMembers);
    // Select all members by default
    setSelectedParticipants(new Set(activeMembers.map((m) => m.id)));
  };

  const togglePayer = (memberId: string, amount: string) => {
    const newPayers = { ...selectedPayers };
    if (newPayers[memberId]) {
      delete newPayers[memberId];
    } else {
      newPayers[memberId] = amount;
    }
    setSelectedPayers(newPayers);
  };

  const toggleParticipant = (memberId: string) => {
    const newParticipants = new Set(selectedParticipants);
    if (newParticipants.has(memberId)) {
      newParticipants.delete(memberId);
    } else {
      newParticipants.add(memberId);
    }
    setSelectedParticipants(newParticipants);
  };

  const handleReset = () => {
    Alert.alert("Reset Form", "Are you sure you want to clear all fields?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: () => {
          reset();
          setSelectedPayers({});
          setSelectedParticipants(new Set(members.map((m) => m.id)));
          setCustomShares({});
        },
      },
    ]);
  };

  const onSubmit = async (data: ExpenseFormData) => {
    try {
      const amount = parseFloat(data.totalAmount);

      // Validate payers
      const payers = Object.entries(selectedPayers);
      if (payers.length === 0) {
        Alert.alert("Error", "Please select at least one payer");
        return;
      }

      const totalPaid = payers.reduce(
        (sum, [_, amt]) => sum + parseFloat(amt),
        0
      );
      if (Math.abs(totalPaid - amount) > 0.01) {
        Alert.alert(
          "Error",
          `Paid amount (₹${totalPaid.toFixed(
            2
          )}) must equal total amount (₹${amount.toFixed(2)})`
        );
        return;
      }

      // Validate participants
      if (selectedParticipants.size === 0) {
        Alert.alert("Error", "Please select at least one participant");
        return;
      }

      // Calculate shares
      let shares: { memberId: string; amountOwed: number }[] = [];

      if (distributionType === "equal") {
        const perPerson = amount / selectedParticipants.size;
        shares = Array.from(selectedParticipants).map((memberId) => ({
          memberId,
          amountOwed: perPerson,
        }));
      } else {
        // Custom distribution
        shares = Object.entries(customShares)
          .filter(([memberId]) => selectedParticipants.has(memberId))
          .map(([memberId, amt]) => ({
            memberId,
            amountOwed: parseFloat(amt) || 0,
          }));

        const totalShares = shares.reduce((sum, s) => sum + s.amountOwed, 0);
        if (Math.abs(totalShares - amount) > 0.01) {
          Alert.alert(
            "Error",
            `Custom shares (₹${totalShares.toFixed(
              2
            )}) must equal total amount (₹${amount.toFixed(2)})`
          );
          return;
        }
      }

      // Add expense
      await expenseService.addExpense(
        {
          title: data.title,
          totalAmount: amount,
          date: new Date().toISOString(),
          category: data.category as ExpenseCategory,
          distributionType: distributionType,
          notes: data.notes,
        },
        payers.map(([memberId, amt]) => ({
          memberId,
          amountPaid: parseFloat(amt),
        })),
        shares
      );

      Alert.alert("Success", "Expense added successfully");
      navigation.goBack();
    } catch (error) {
      console.error("Error adding expense:", error);
      Alert.alert("Error", "Failed to add expense");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <Card style={styles.card}>
          <Card.Content>
            <Title>Expense Details</Title>

            <Controller
              control={control}
              name="title"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="Title *"
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  error={!!errors.title}
                  style={styles.input}
                />
              )}
            />
            {errors.title && (
              <Paragraph style={styles.errorText}>
                {errors.title.message}
              </Paragraph>
            )}

            <Controller
              control={control}
              name="totalAmount"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="Total Amount (₹) *"
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  keyboardType="decimal-pad"
                  error={!!errors.totalAmount}
                  style={styles.input}
                />
              )}
            />
            {errors.totalAmount && (
              <Paragraph style={styles.errorText}>
                {errors.totalAmount.message}
              </Paragraph>
            )}

            <Controller
              control={control}
              name="notes"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="Notes (optional)"
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  multiline
                  numberOfLines={3}
                  style={styles.input}
                />
              )}
            />

            <Paragraph style={styles.sectionTitle}>Category</Paragraph>
            <View style={styles.chipContainer}>
              <Controller
                control={control}
                name="category"
                render={({ field: { onChange, value } }) => (
                  <>
                    {CATEGORIES.map((category) => (
                      <Chip
                        key={category}
                        selected={value === category}
                        onPress={() => onChange(category)}
                        style={styles.chip}
                      >
                        {category}
                      </Chip>
                    ))}
                  </>
                )}
              />
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>Who Paid?</Title>
            <Paragraph style={styles.hint}>
              Select members and enter the amount each paid
            </Paragraph>

            {members.map((member) => (
              <View key={member.id} style={styles.memberRow}>
                <Chip
                  selected={!!selectedPayers[member.id]}
                  onPress={() =>
                    togglePayer(member.id, selectedPayers[member.id] || "")
                  }
                  style={styles.memberChip}
                >
                  {member.name}
                </Chip>
                {selectedPayers[member.id] !== undefined && (
                  <TextInput
                    value={selectedPayers[member.id]}
                    onChangeText={(text) =>
                      setSelectedPayers({
                        ...selectedPayers,
                        [member.id]: text,
                      })
                    }
                    mode="outlined"
                    keyboardType="decimal-pad"
                    dense
                    style={styles.amountInput}
                    placeholder="₹0"
                  />
                )}
              </View>
            ))}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>Distribution Type</Title>

            <Controller
              control={control}
              name="distributionType"
              render={({ field: { onChange, value } }) => (
                <SegmentedButtons
                  value={value}
                  onValueChange={onChange}
                  buttons={[
                    { value: "equal", label: "Equal Split" },
                    { value: "custom", label: "Custom" },
                  ]}
                  style={styles.segmented}
                />
              )}
            />

            <Paragraph style={styles.sectionTitle}>Split Among</Paragraph>
            <View style={styles.chipContainer}>
              {members.map((member) => (
                <Chip
                  key={member.id}
                  selected={selectedParticipants.has(member.id)}
                  onPress={() => toggleParticipant(member.id)}
                  style={styles.chip}
                >
                  {member.name}
                  {distributionType === "equal" &&
                  selectedParticipants.has(member.id) &&
                  totalAmount > 0
                    ? ` (₹${(totalAmount / selectedParticipants.size).toFixed(
                        2
                      )})`
                    : ""}
                </Chip>
              ))}
            </View>

            {distributionType === "custom" && (
              <View style={styles.customShares}>
                <Paragraph style={styles.sectionTitle}>
                  Custom Amounts
                </Paragraph>
                {members
                  .filter((m) => selectedParticipants.has(m.id))
                  .map((member) => (
                    <View key={member.id} style={styles.customShareRow}>
                      <Paragraph style={styles.memberName}>
                        {member.name}
                      </Paragraph>
                      <TextInput
                        value={customShares[member.id] || ""}
                        onChangeText={(text) =>
                          setCustomShares({
                            ...customShares,
                            [member.id]: text,
                          })
                        }
                        mode="outlined"
                        keyboardType="decimal-pad"
                        dense
                        style={styles.customInput}
                        placeholder="₹0"
                      />
                    </View>
                  ))}
              </View>
            )}
          </Card.Content>
        </Card>

        <View style={styles.buttonContainer}>
          <Button
            mode="outlined"
            onPress={handleReset}
            style={styles.resetButton}
          >
            Reset
          </Button>
          <Button
            mode="contained"
            onPress={handleSubmit(onSubmit)}
            style={styles.submitButton}
          >
            Add Expense
          </Button>
        </View>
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
    paddingBottom: 40,
  },
  card: {
    marginBottom: 16,
  },
  input: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 8,
  },
  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  memberChip: {
    flex: 1,
  },
  amountInput: {
    width: 100,
    marginLeft: 8,
  },
  segmented: {
    marginVertical: 8,
  },
  customShares: {
    marginTop: 16,
  },
  customShareRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  memberName: {
    flex: 1,
    fontSize: 16,
  },
  customInput: {
    width: 120,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    marginBottom: 32,
  },
  resetButton: {
    flex: 1,
  },
  submitButton: {
    flex: 1,
  },
  errorText: {
    color: "#B00020",
    fontSize: 12,
    marginTop: 4,
  },
  hint: {
    fontSize: 12,
    color: "#666",
    marginBottom: 8,
  },
});
