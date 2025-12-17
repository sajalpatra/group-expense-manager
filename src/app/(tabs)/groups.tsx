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
import { useRouter, useFocusEffect } from "expo-router";
import { Users, Copy, Share2 } from "lucide-react-native";
import { groupService } from "../../services/groupService";
import { Group } from "../../types";
import * as Clipboard from "expo-clipboard";

export default function GroupsScreen() {
  const router = useRouter();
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

  const loadData = () => {
    const user = groupService.getCurrentUser();
    setCurrentUser(user);
    const userGroups = groupService.getUserGroups();
    setGroups(userGroups);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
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
    } catch (error) {
      console.error("Error creating group:", error);
      Alert.alert("Error", "Failed to create group");
    }
  };

  const handleJoinGroup = async () => {
    if (!inviteCode.trim()) {
      Alert.alert("Error", "Please enter an invite code");
      return;
    }

    try {
      await groupService.joinGroup(inviteCode.trim().toUpperCase());
      setInviteCode("");
      setJoinDialogVisible(false);
      await loadData();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to join group");
    }
  };

  const handleCopyInviteCode = async (code: string) => {
    await Clipboard.setStringAsync(code);
    Alert.alert("Copied", "Invite code copied to clipboard");
  };

  const handleShareInviteCode = async (code: string, groupName: string) => {
    try {
      await Share.share({
        message: `Join our group "${groupName}" on PG Split! Use invite code: ${code}`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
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
          <Title style={styles.header}>My Groups</Title>

          {groups.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Paragraph style={styles.emptyText}>
                  You haven't joined any groups yet
                </Paragraph>
                <Button
                  mode="contained"
                  onPress={() => setCreateDialogVisible(true)}
                  style={styles.emptyButton}
                >
                  Create Your First Group
                </Button>
              </Card.Content>
            </Card>
          ) : (
            groups.map((group) => (
              <Card
                key={group.id}
                style={styles.groupCard}
                onPress={() => router.push(`/group/${group.id}/expenses`)}
              >
                <Card.Content>
                  <View style={styles.groupHeader}>
                    <Users color="#7C3AED" size={24} />
                    <Title style={styles.groupName}>{group.name}</Title>
                  </View>
                  {group.description && (
                    <Paragraph style={styles.description}>
                      {group.description}
                    </Paragraph>
                  )}
                  <View style={styles.inviteSection}>
                    <Chip icon="ticket" style={styles.inviteChip}>
                      {group.inviteCode}
                    </Chip>
                    <IconButton
                      icon="content-copy"
                      size={20}
                      onPress={() => handleCopyInviteCode(group.inviteCode)}
                    />
                    <IconButton
                      icon="share-variant"
                      size={20}
                      onPress={() =>
                        handleShareInviteCode(group.inviteCode, group.name)
                      }
                    />
                  </View>
                </Card.Content>
              </Card>
            ))
          )}
        </ScrollView>

        <FAB
          icon="plus"
          style={styles.fab}
          onPress={() => setCreateDialogVisible(true)}
          label="Create Group"
        />

        <FAB
          icon="account-plus"
          style={styles.joinFab}
          onPress={() => setJoinDialogVisible(true)}
          small
        />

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
                style={styles.input}
                mode="outlined"
              />
              <TextInput
                label="Description (Optional)"
                value={newGroupDescription}
                onChangeText={setNewGroupDescription}
                style={styles.input}
                mode="outlined"
                multiline
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setCreateDialogVisible(false)}>
                Cancel
              </Button>
              <Button onPress={handleCreateGroup}>Create</Button>
            </Dialog.Actions>
          </Dialog>

          <Dialog
            visible={joinDialogVisible}
            onDismiss={() => setJoinDialogVisible(false)}
          >
            <Dialog.Title>Join Group</Dialog.Title>
            <Dialog.Content>
              <TextInput
                label="Invite Code"
                value={inviteCode}
                onChangeText={setInviteCode}
                style={styles.input}
                mode="outlined"
                autoCapitalize="characters"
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
    backgroundColor: "#F5F5F5",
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
  emptyCard: {
    marginBottom: 16,
  },
  emptyText: {
    textAlign: "center",
    marginBottom: 16,
    color: "#666",
  },
  emptyButton: {
    marginTop: 8,
  },
  groupCard: {
    marginBottom: 16,
    elevation: 2,
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  groupName: {
    fontSize: 20,
  },
  description: {
    color: "#666",
    marginBottom: 12,
  },
  inviteSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  inviteChip: {
    flex: 1,
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 16,
    backgroundColor: "#7C3AED",
  },
  joinFab: {
    position: "absolute",
    right: 16,
    bottom: 88,
    backgroundColor: "#A78BFA",
  },
  input: {
    marginBottom: 12,
  },
});
