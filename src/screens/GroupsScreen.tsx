import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Share,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Card,
  Title,
  Paragraph,
  FAB,
  Button,
  IconButton,
  Dialog,
  Portal,
  TextInput,
  Chip,
  List,
} from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { Users, Copy, Share2 } from "lucide-react-native";
import { groupService } from "../services/groupService";
import { Group } from "../types";
import * as Clipboard from "expo-clipboard";

export default function GroupsScreen({ navigation }: any) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [createDialogVisible, setCreateDialogVisible] = useState(false);
  const [joinDialogVisible, setJoinDialogVisible] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDescription, setNewGroupDescription] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const loadData = async () => {
    const user = await groupService.getCurrentUser();
    setCurrentUser(user);
    const userGroups = await groupService.getUserGroups();
    setGroups(userGroups);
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

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) {
      Alert.alert("Error", "Please enter a group name");
      return;
    }

    try {
      await groupService.createGroup(
        newGroupName.trim(),
        newGroupDescription.trim()
      );
      setNewGroupName("");
      setNewGroupDescription("");
      setCreateDialogVisible(false);
      await loadData();
      Alert.alert("Success", "Group created successfully!");
    } catch (error) {
      Alert.alert("Error", "Failed to create group");
    }
  };

  const handleJoinGroup = async () => {
    if (!inviteCode.trim()) {
      Alert.alert("Error", "Please enter an invite code");
      return;
    }

    try {
      const group = await groupService.joinGroup(
        inviteCode.trim().toUpperCase()
      );
      setInviteCode("");
      setJoinDialogVisible(false);
      await loadData();
      Alert.alert("Success", `You joined "${group.name}"!`);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to join group");
    }
  };

  const copyInviteCode = async (code: string) => {
    await Clipboard.setStringAsync(code);
    Alert.alert("Copied!", `Invite code "${code}" copied to clipboard`);
  };

  const shareInviteCode = async (group: Group) => {
    try {
      await Share.share({
        message: `Join my expense group "${group.name}"!\n\nInvite Code: ${group.inviteCode}\n\nEnter this code in the app to join.`,
        title: `Join ${group.name}`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const viewGroupDetails = (group: Group) => {
    navigation.navigate("GroupDetails", { groupId: group.id });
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
          <View style={styles.header}>
            <Title style={styles.title}>My Groups</Title>
            <Paragraph style={styles.subtitle}>
              {currentUser?.name} • {groups.length} group
              {groups.length !== 1 ? "s" : ""}
            </Paragraph>
          </View>

          {groups.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Paragraph style={styles.emptyText}>No groups yet</Paragraph>
                <Paragraph style={styles.emptySubtext}>
                  Create a group or join one using an invite code
                </Paragraph>
                <View style={styles.emptyButtons}>
                  <Button
                    mode="contained"
                    onPress={() => setCreateDialogVisible(true)}
                    style={styles.emptyButton}
                  >
                    Create Group
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={() => setJoinDialogVisible(true)}
                    style={styles.emptyButton}
                  >
                    Join Group
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ) : (
            groups.map((group) => (
              <Card
                key={group.id}
                style={styles.groupCard}
                onPress={() => viewGroupDetails(group)}
              >
                <Card.Content>
                  <View style={styles.groupHeader}>
                    <View style={styles.groupInfo}>
                      <Title style={styles.groupName}>{group.name}</Title>
                      {group.description && (
                        <Paragraph style={styles.groupDescription}>
                          {group.description}
                        </Paragraph>
                      )}
                    </View>
                    <IconButton
                      icon="chevron-right"
                      size={24}
                      onPress={() => viewGroupDetails(group)}
                    />
                  </View>

                  <View style={styles.inviteSection}>
                    <View style={styles.inviteCodeContainer}>
                      <Paragraph style={styles.inviteLabel}>
                        Invite Code:
                      </Paragraph>
                      <Chip
                        style={styles.inviteCodeChip}
                        textStyle={styles.inviteCodeText}
                      >
                        {group.inviteCode}
                      </Chip>
                    </View>
                    <View style={styles.inviteActions}>
                      <IconButton
                        icon="content-copy"
                        size={20}
                        onPress={() => copyInviteCode(group.inviteCode)}
                      />
                      <IconButton
                        icon="share-variant"
                        size={20}
                        onPress={() => shareInviteCode(group)}
                      />
                    </View>
                  </View>
                </Card.Content>
              </Card>
            ))
          )}
        </ScrollView>

        <FAB.Group
          open={false}
          visible
          icon="plus"
          actions={[
            {
              icon: "account-multiple-plus",
              label: "Join Group",
              onPress: () => setJoinDialogVisible(true),
            },
            {
              icon: "plus",
              label: "Create Group",
              onPress: () => setCreateDialogVisible(true),
            },
          ]}
          onStateChange={() => {}}
          onPress={() => {
            setCreateDialogVisible(true);
          }}
          style={styles.fab}
        />

        {/* Create Group Dialog */}
        <Portal>
          <Dialog
            visible={createDialogVisible}
            onDismiss={() => setCreateDialogVisible(false)}
          >
            <Dialog.Title>Create New Group</Dialog.Title>
            <Dialog.Content>
              <TextInput
                label="Group Name"
                value={newGroupName}
                onChangeText={setNewGroupName}
                mode="outlined"
                style={styles.input}
              />
              <TextInput
                label="Description (Optional)"
                value={newGroupDescription}
                onChangeText={setNewGroupDescription}
                mode="outlined"
                multiline
                numberOfLines={3}
                style={styles.input}
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setCreateDialogVisible(false)}>
                Cancel
              </Button>
              <Button onPress={handleCreateGroup}>Create</Button>
            </Dialog.Actions>
          </Dialog>

          {/* Join Group Dialog */}
          <Dialog
            visible={joinDialogVisible}
            onDismiss={() => setJoinDialogVisible(false)}
          >
            <Dialog.Title>Join Group</Dialog.Title>
            <Dialog.Content>
              <Paragraph style={styles.dialogText}>
                Enter the invite code shared by the group admin
              </Paragraph>
              <TextInput
                label="Invite Code"
                value={inviteCode}
                onChangeText={(text) => setInviteCode(text.toUpperCase())}
                mode="outlined"
                autoCapitalize="characters"
                maxLength={8}
                style={styles.input}
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setJoinDialogVisible(false)}>
                Cancel
              </Button>
              <Button onPress={handleJoinGroup}>Join</Button>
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
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  emptyCard: {
    marginTop: 40,
    elevation: 4,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#EDE9FE",
  },
  emptyText: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  emptyButtons: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
  },
  emptyButton: {
    flex: 1,
  },
  groupCard: {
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
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 20,
    fontWeight: "bold",
  },
  groupDescription: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  inviteSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    padding: 12,
    borderRadius: 8,
  },
  inviteCodeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  inviteLabel: {
    fontSize: 14,
    color: "#666",
  },
  inviteCodeChip: {
    backgroundColor: "#7C3AED",
    elevation: 2,
  },
  inviteCodeText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 17,
    letterSpacing: 2,
  },
  inviteActions: {
    flexDirection: "row",
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 16,
  },
  input: {
    marginBottom: 12,
  },
  dialogText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
  },
});
