import React, { useEffect, useState, useCallback } from "react";
import { View, ScrollView, StyleSheet, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  List,
  FAB,
  Card,
  Paragraph,
  Button,
  IconButton,
  Dialog,
  Portal,
  TextInput,
} from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { UserPlus, UserMinus, Edit2 } from "lucide-react-native";
import { memberService } from "../services/memberService";
import { Member } from "../types";

export default function MembersScreen({ navigation }: any) {
  const [members, setMembers] = useState<Member[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [addDialogVisible, setAddDialogVisible] = useState(false);
  const [editDialogVisible, setEditDialogVisible] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [editName, setEditName] = useState("");

  const loadMembers = async () => {
    const allMembers = await memberService.getAllMembers();
    setMembers(allMembers);
  };

  useFocusEffect(
    useCallback(() => {
      loadMembers();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMembers();
    setRefreshing(false);
  };

  const handleAddMember = async () => {
    if (newMemberName.trim()) {
      await memberService.addMember(newMemberName.trim());
      setNewMemberName("");
      setAddDialogVisible(false);
      await loadMembers();
    }
  };

  const handleEditMember = async () => {
    if (editingMember && editName.trim()) {
      await memberService.updateMember(editingMember.id, editName.trim());
      setEditDialogVisible(false);
      setEditingMember(null);
      setEditName("");
      await loadMembers();
    }
  };

  const handleToggleStatus = async (member: Member) => {
    await memberService.toggleMemberStatus(member.id, !member.isActive);
    await loadMembers();
  };

  const openEditDialog = (member: Member) => {
    setEditingMember(member);
    setEditName(member.name);
    setEditDialogVisible(true);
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
          <Card style={styles.headerCard}>
            <Card.Content>
              <Paragraph style={styles.headerText}>
                Manage group members. You can add new members, rename them, or
                temporarily deactivate them.
              </Paragraph>
            </Card.Content>
          </Card>

          {members.map((member) => (
            <Card
              key={member.id}
              style={[
                styles.memberCard,
                !member.isActive && styles.inactiveCard,
              ]}
            >
              <Card.Content>
                <View style={styles.memberRow}>
                  <View style={styles.memberInfo}>
                    <Paragraph
                      style={[
                        styles.memberName,
                        !member.isActive && styles.inactiveText,
                      ]}
                    >
                      {member.name}
                    </Paragraph>
                    <Paragraph style={styles.memberStatus}>
                      {member.isActive ? "Active" : "Inactive"}
                    </Paragraph>
                  </View>
                  <View style={styles.actions}>
                    <IconButton
                      icon="pencil"
                      size={20}
                      onPress={() => openEditDialog(member)}
                    />
                    <IconButton
                      icon={member.isActive ? "account-off" : "account-check"}
                      size={20}
                      onPress={() => handleToggleStatus(member)}
                    />
                    <IconButton
                      icon="account"
                      size={20}
                      onPress={() =>
                        navigation.navigate("MemberProfile", {
                          memberId: member.id,
                        })
                      }
                    />
                  </View>
                </View>
              </Card.Content>
            </Card>
          ))}
        </ScrollView>

        <FAB
          style={styles.fab}
          icon="plus"
          label="Add Member"
          onPress={() => setAddDialogVisible(true)}
        />

        {/* Add Member Dialog */}
        <Portal>
          <Dialog
            visible={addDialogVisible}
            onDismiss={() => setAddDialogVisible(false)}
          >
            <Dialog.Title>Add New Member</Dialog.Title>
            <Dialog.Content>
              <TextInput
                label="Member Name"
                value={newMemberName}
                onChangeText={setNewMemberName}
                mode="outlined"
                autoFocus
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setAddDialogVisible(false)}>Cancel</Button>
              <Button onPress={handleAddMember}>Add</Button>
            </Dialog.Actions>
          </Dialog>

          {/* Edit Member Dialog */}
          <Dialog
            visible={editDialogVisible}
            onDismiss={() => setEditDialogVisible(false)}
          >
            <Dialog.Title>Edit Member Name</Dialog.Title>
            <Dialog.Content>
              <TextInput
                label="Member Name"
                value={editName}
                onChangeText={setEditName}
                mode="outlined"
                autoFocus
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setEditDialogVisible(false)}>
                Cancel
              </Button>
              <Button onPress={handleEditMember}>Save</Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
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
  headerCard: {
    marginBottom: 16,
    backgroundColor: "#E3F2FD",
  },
  headerText: {
    fontSize: 14,
  },
  memberCard: {
    marginBottom: 12,
    elevation: 2,
  },
  inactiveCard: {
    opacity: 0.6,
    backgroundColor: "#F5F5F5",
  },
  memberRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  inactiveText: {
    textDecorationLine: "line-through",
  },
  memberStatus: {
    fontSize: 12,
    color: "#666",
  },
  actions: {
    flexDirection: "row",
  },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
