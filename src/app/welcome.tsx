import React, { useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Title,
  Paragraph,
  Button,
  Card,
  TextInput,
  Dialog,
  Portal,
} from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import {
  Users,
  Receipt,
  TrendingUp,
  CheckCircle,
  Sparkles,
  Shield,
} from "lucide-react-native";
import { groupService } from "../services/groupService";
import { useRouter } from "expo-router";

export default function WelcomeScreen() {
  const router = useRouter();
  const [createDialogVisible, setCreateDialogVisible] = useState(false);
  const [joinDialogVisible, setJoinDialogVisible] = useState(false);
  const [userName, setUserName] = useState("");
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreateGroup = async () => {
    if (!userName.trim() || !groupName.trim()) {
      return;
    }

    try {
      setLoading(true);
      await groupService.updateCurrentUserName(userName.trim());
      await groupService.createGroup(groupName.trim(), groupDescription.trim());
      setCreateDialogVisible(false);
      router.replace("/(tabs)/groups");
    } catch (error) {
      console.error("Error creating group:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async () => {
    if (!userName.trim() || !inviteCode.trim()) {
      return;
    }

    try {
      setLoading(true);
      await groupService.updateCurrentUserName(userName.trim());
      await groupService.joinGroup(inviteCode.trim().toUpperCase());
      setJoinDialogVisible(false);
      router.replace("/(tabs)/groups");
    } catch (error: any) {
      alert(error.message || "Failed to join group");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <LinearGradient
        colors={["#7C3AED", "#A78BFA", "#C4B5FD"]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.heroSection}>
            <View style={styles.iconContainer}>
              <View style={styles.iconCircle}>
                <Users color="#7C3AED" size={56} />
              </View>
            </View>
            <Title style={styles.title}>Welcome to PG Split</Title>
            <Paragraph style={styles.subtitle}>
              Smart expense splitting and task management for your PG
            </Paragraph>
          </View>

          <View style={styles.featuresSection}>
            <Card style={styles.featureCard}>
              <Card.Content style={styles.featureContent}>
                <Receipt color="#7C3AED" size={32} />
                <Title style={styles.featureTitle}>Split Expenses</Title>
                <Paragraph style={styles.featureText}>
                  Track and split bills fairly among roommates
                </Paragraph>
              </Card.Content>
            </Card>

            <Card style={styles.featureCard}>
              <Card.Content style={styles.featureContent}>
                <TrendingUp color="#7C3AED" size={32} />
                <Title style={styles.featureTitle}>Track Analytics</Title>
                <Paragraph style={styles.featureText}>
                  Get insights on spending patterns
                </Paragraph>
              </Card.Content>
            </Card>

            <Card style={styles.featureCard}>
              <Card.Content style={styles.featureContent}>
                <CheckCircle color="#7C3AED" size={32} />
                <Title style={styles.featureTitle}>Manage Tasks</Title>
                <Paragraph style={styles.featureText}>
                  Rotate and assign household chores
                </Paragraph>
              </Card.Content>
            </Card>
          </View>

          <View style={styles.actionSection}>
            <Button
              mode="contained"
              onPress={() => setCreateDialogVisible(true)}
              style={styles.primaryButton}
              labelStyle={styles.buttonLabel}
            >
              Create New Group
            </Button>
            <Button
              mode="outlined"
              onPress={() => setJoinDialogVisible(true)}
              style={styles.secondaryButton}
              labelStyle={styles.secondaryButtonLabel}
            >
              Join Existing Group
            </Button>
          </View>
        </ScrollView>

        {/* Create Group Dialog */}
        <Portal>
          <Dialog
            visible={createDialogVisible}
            onDismiss={() => setCreateDialogVisible(false)}
          >
            <Dialog.Title>Create New Group</Dialog.Title>
            <Dialog.Content>
              <TextInput
                label="Your Name"
                value={userName}
                onChangeText={setUserName}
                style={styles.input}
                mode="outlined"
              />
              <TextInput
                label="Group Name"
                value={groupName}
                onChangeText={setGroupName}
                style={styles.input}
                mode="outlined"
              />
              <TextInput
                label="Description (Optional)"
                value={groupDescription}
                onChangeText={setGroupDescription}
                style={styles.input}
                mode="outlined"
                multiline
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setCreateDialogVisible(false)}>
                Cancel
              </Button>
              <Button onPress={handleCreateGroup} loading={loading}>
                Create
              </Button>
            </Dialog.Actions>
          </Dialog>

          <Dialog
            visible={joinDialogVisible}
            onDismiss={() => setJoinDialogVisible(false)}
          >
            <Dialog.Title>Join Group</Dialog.Title>
            <Dialog.Content>
              <TextInput
                label="Your Name"
                value={userName}
                onChangeText={setUserName}
                style={styles.input}
                mode="outlined"
              />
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
              <Button onPress={handleJoinGroup} loading={loading}>
                Join
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  heroSection: {
    alignItems: "center",
    marginTop: 40,
    marginBottom: 32,
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.9)",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  featuresSection: {
    marginBottom: 32,
  },
  featureCard: {
    marginBottom: 16,
    backgroundColor: "white",
  },
  featureContent: {
    alignItems: "center",
    padding: 16,
  },
  featureTitle: {
    fontSize: 18,
    marginTop: 12,
    marginBottom: 4,
  },
  featureText: {
    textAlign: "center",
    color: "#666",
  },
  actionSection: {
    marginBottom: 32,
  },
  primaryButton: {
    marginBottom: 12,
    backgroundColor: "white",
  },
  buttonLabel: {
    color: "#7C3AED",
    fontSize: 16,
    paddingVertical: 8,
  },
  secondaryButton: {
    borderColor: "white",
    borderWidth: 2,
  },
  secondaryButtonLabel: {
    color: "white",
    fontSize: 16,
    paddingVertical: 8,
  },
  input: {
    marginBottom: 12,
  },
});
