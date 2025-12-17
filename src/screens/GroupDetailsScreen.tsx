import React, { useEffect, useState } from "react";
import { View, ScrollView, StyleSheet, Alert, Share } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Card,
  Title,
  Paragraph,
  Button,
  List,
  IconButton,
  Dialog,
  Portal,
  TextInput,
  Chip,
} from "react-native-paper";
import { groupService } from "../services/groupService";
import { Group, GroupMember } from "../types";
import * as Clipboard from "expo-clipboard";
import { format } from "date-fns";

export default function GroupDetailsScreen({ route, navigation }: any) {
  const { groupId } = route.params;
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editDialogVisible, setEditDialogVisible] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");

  useEffect(() => {
    loadGroupData();
  }, []);

  const loadGroupData = async () => {
    const groupData = await groupService.getGroupById(groupId);
    const groupMembers = await groupService.getGroupMembers(groupId);
    const adminStatus = await groupService.isGroupAdmin(groupId);

    setGroup(groupData);
    setMembers(groupMembers);
    setIsAdmin(adminStatus);

    if (groupData) {
      setGroupName(groupData.name);
      setGroupDescription(groupData.description || "");
    }
  };

  const copyInviteCode = async () => {
    if (group) {
      await Clipboard.setStringAsync(group.inviteCode);
      Alert.alert(
        "Copied!",
        `Invite code "${group.inviteCode}" copied to clipboard`
      );
    }
  };

  const shareInviteCode = async () => {
    if (!group) return;

    try {
      await Share.share({
        message: `Join my expense group "${group.name}"!\n\nInvite Code: ${group.inviteCode}\n\nEnter this code in the app to join.`,
        title: `Join ${group.name}`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const regenerateCode = async () => {
    Alert.alert(
      "Regenerate Invite Code",
      "This will invalidate the current code. Members can still use the app but new members will need the new code to join.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Regenerate",
          style: "destructive",
          onPress: async () => {
            try {
              const newCode = await groupService.regenerateInviteCode(groupId);
              await loadGroupData();
              Alert.alert("Success", `New invite code: ${newCode}`);
            } catch (error: any) {
              Alert.alert("Error", error.message);
            }
          },
        },
      ]
    );
  };

  const handleUpdateGroup = async () => {
    if (!groupName.trim()) {
      Alert.alert("Error", "Group name cannot be empty");
      return;
    }

    try {
      await groupService.updateGroup(
        groupId,
        groupName.trim(),
        groupDescription.trim()
      );
      setEditDialogVisible(false);
      await loadGroupData();
      Alert.alert("Success", "Group updated successfully");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    }
  };

  const handleLeaveGroup = () => {
    Alert.alert(
      "Leave Group",
      isAdmin
        ? "As the admin, leaving will deactivate the group if you are the only member. Continue?"
        : "Are you sure you want to leave this group?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: async () => {
            try {
              await groupService.leaveGroup(groupId);
              navigation.goBack();
              Alert.alert("Success", "You have left the group");
            } catch (error: any) {
              Alert.alert("Error", error.message);
            }
          },
        },
      ]
    );
  };

  const handleRemoveMember = (member: GroupMember) => {
    Alert.alert("Remove Member", `Remove ${member.userName} from this group?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            await groupService.removeMember(groupId, member.userId);
            await loadGroupData();
            Alert.alert("Success", `${member.userName} has been removed`);
          } catch (error: any) {
            Alert.alert("Error", error.message);
          }
        },
      },
    ]);
  };

  if (!group) {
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
              <View style={styles.titleSection}>
                <Title style={styles.title}>{group.name}</Title>
                {group.description && (
                  <Paragraph style={styles.description}>
                    {group.description}
                  </Paragraph>
                )}
              </View>
              {isAdmin && (
                <IconButton
                  icon="pencil"
                  size={24}
                  onPress={() => setEditDialogVisible(true)}
                />
              )}
            </View>

            <View style={styles.infoRow}>
              <Paragraph style={styles.label}>Created:</Paragraph>
              <Paragraph style={styles.value}>
                {format(new Date(group.createdAt), "MMM dd, yyyy")}
              </Paragraph>
            </View>

            <View style={styles.infoRow}>
              <Paragraph style={styles.label}>Members:</Paragraph>
              <Paragraph style={styles.value}>{members.length}</Paragraph>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Invite Code</Title>
            <View style={styles.inviteSection}>
              <Chip
                style={styles.inviteCodeChip}
                textStyle={styles.inviteCodeText}
              >
                {group.inviteCode}
              </Chip>
              <View style={styles.inviteActions}>
                <IconButton
                  icon="content-copy"
                  size={20}
                  onPress={copyInviteCode}
                />
                <IconButton
                  icon="share-variant"
                  size={20}
                  onPress={shareInviteCode}
                />
              </View>
            </View>
            {isAdmin && (
              <Button
                mode="outlined"
                onPress={regenerateCode}
                style={styles.regenerateButton}
              >
                Regenerate Code
              </Button>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>
              Members ({members.length})
            </Title>
            {members.map((member) => (
              <List.Item
                key={member.id}
                title={member.userName}
                description={`Joined ${format(
                  new Date(member.joinedAt),
                  "MMM dd, yyyy"
                )}`}
                left={(props) => <List.Icon {...props} icon="account" />}
                right={(props) =>
                  member.isAdmin ? (
                    <Chip style={styles.adminChip}>Admin</Chip>
                  ) : isAdmin ? (
                    <IconButton
                      icon="close"
                      size={20}
                      onPress={() => handleRemoveMember(member)}
                    />
                  ) : null
                }
              />
            ))}
          </Card.Content>
        </Card>

        <Button
          mode="outlined"
          onPress={handleLeaveGroup}
          style={styles.leaveButton}
          textColor="#F44336"
        >
          Leave Group
        </Button>
      </ScrollView>

      {/* Edit Group Dialog */}
      <Portal>
        <Dialog
          visible={editDialogVisible}
          onDismiss={() => setEditDialogVisible(false)}
        >
          <Dialog.Title>Edit Group</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Group Name"
              value={groupName}
              onChangeText={setGroupName}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Description (Optional)"
              value={groupDescription}
              onChangeText={setGroupDescription}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEditDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleUpdateGroup}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
    elevation: 4,
    borderRadius: 16,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(124, 58, 237, 0.08)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  titleSection: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  description: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  label: {
    fontSize: 14,
    color: "#666",
  },
  value: {
    fontSize: 14,
    fontWeight: "500",
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  inviteSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F5F5F5",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  inviteCodeChip: {
    backgroundColor: "#7C3AED",
    elevation: 3,
    paddingVertical: 8,
  },
  inviteCodeText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 22,
    letterSpacing: 3,
  },
  inviteActions: {
    flexDirection: "row",
  },
  regenerateButton: {
    marginTop: 8,
  },
  adminChip: {
    backgroundColor: "#10B981",
    alignSelf: "center",
    elevation: 2,
  },
  leaveButton: {
    marginTop: 8,
    marginBottom: 32,
    borderColor: "#EF4444",
    borderWidth: 2,
    borderRadius: 12,
  },
  input: {
    marginBottom: 12,
  },
});
