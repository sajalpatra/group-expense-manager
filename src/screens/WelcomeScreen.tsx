import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Image } from "react-native";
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

interface WelcomeScreenProps {
  onComplete: () => void;
}

export default function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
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

      // Update user name
      await groupService.updateCurrentUserName(userName.trim());

      // Create group
      await groupService.createGroup(groupName.trim(), groupDescription.trim());

      setCreateDialogVisible(false);
      onComplete();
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

      // Update user name
      await groupService.updateCurrentUserName(userName.trim());

      // Join group
      await groupService.joinGroup(inviteCode.trim().toUpperCase());

      setJoinDialogVisible(false);
      onComplete();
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
          {/* Hero Section */}
          <View style={styles.heroSection}>
            <View style={styles.iconContainer}>
              <View style={styles.iconCircle}>
                <Users color="#7C3AED" size={56} />
              </View>
              <View style={styles.sparkle1}>
                <Sparkles color="#FFD700" size={20} />
              </View>
              <View style={styles.sparkle2}>
                <Sparkles color="#FFD700" size={16} />
              </View>
            </View>
            <Title style={styles.heroTitle}>SplitWise Pro</Title>
            <Paragraph style={styles.heroSubtitle}>
              Smart expense tracking for modern groups
            </Paragraph>
            <View style={styles.badgeContainer}>
              <View style={styles.badge}>
                <Shield color="#10B981" size={16} />
                <Paragraph style={styles.badgeText}>Secure</Paragraph>
              </View>
              <View style={styles.badge}>
                <Sparkles color="#F59E0B" size={16} />
                <Paragraph style={styles.badgeText}>Smart</Paragraph>
              </View>
            </View>
          </View>

          {/* Features */}
          <View style={styles.featuresContainer}>
            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Receipt color="#7C3AED" size={36} />
              </View>
              <View style={styles.featureText}>
                <Title style={styles.featureTitle}>Track Expenses</Title>
                <Paragraph style={styles.featureDescription}>
                  Record and manage all group expenses in one place
                </Paragraph>
              </View>
            </View>

            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <TrendingUp color="#06B6D4" size={36} />
              </View>
              <View style={styles.featureText}>
                <Title style={styles.featureTitle}>Smart Analytics</Title>
                <Paragraph style={styles.featureDescription}>
                  View insights and spending patterns with charts
                </Paragraph>
              </View>
            </View>

            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <CheckCircle color="#10B981" size={36} />
              </View>
              <View style={styles.featureText}>
                <Title style={styles.featureTitle}>Easy Settlements</Title>
                <Paragraph style={styles.featureDescription}>
                  Calculate who owes what with optimal settlement suggestions
                </Paragraph>
              </View>
            </View>
          </View>

          {/* Call to Action */}
          <View style={styles.ctaContainer}>
            <Card style={styles.ctaCard}>
              <Card.Content>
                <Title style={styles.ctaTitle}>Get Started</Title>
                <Paragraph style={styles.ctaDescription}>
                  Create a new group or join an existing one with an invite code
                </Paragraph>

                <Button
                  mode="contained"
                  onPress={() => setCreateDialogVisible(true)}
                  style={styles.primaryButton}
                  icon="plus-circle"
                >
                  Create New Group
                </Button>

                <Button
                  mode="outlined"
                  onPress={() => setJoinDialogVisible(true)}
                  style={styles.secondaryButton}
                  textColor="#6200EE"
                >
                  Join with Invite Code
                </Button>
              </Card.Content>
            </Card>
          </View>
        </ScrollView>

        {/* Create Group Dialog */}
        <Portal>
          <Dialog
            visible={createDialogVisible}
            onDismiss={() => setCreateDialogVisible(false)}
          >
            <Dialog.Title>Create Your Group</Dialog.Title>
            <Dialog.Content>
              <TextInput
                label="Your Name"
                value={userName}
                onChangeText={setUserName}
                mode="outlined"
                style={styles.input}
                placeholder="Enter your name"
              />
              <TextInput
                label="Group Name"
                value={groupName}
                onChangeText={setGroupName}
                mode="outlined"
                style={styles.input}
                placeholder="e.g., Roommates 2025"
              />
              <TextInput
                label="Description (Optional)"
                value={groupDescription}
                onChangeText={setGroupDescription}
                mode="outlined"
                multiline
                numberOfLines={2}
                style={styles.input}
                placeholder="What's this group for?"
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button
                onPress={() => setCreateDialogVisible(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                onPress={handleCreateGroup}
                disabled={!userName.trim() || !groupName.trim() || loading}
                loading={loading}
              >
                Create
              </Button>
            </Dialog.Actions>
          </Dialog>

          {/* Join Group Dialog */}
          <Dialog
            visible={joinDialogVisible}
            onDismiss={() => setJoinDialogVisible(false)}
          >
            <Dialog.Title>Join a Group</Dialog.Title>
            <Dialog.Content>
              <TextInput
                label="Your Name"
                value={userName}
                onChangeText={setUserName}
                mode="outlined"
                style={styles.input}
                placeholder="Enter your name"
              />
              <TextInput
                label="Invite Code"
                value={inviteCode}
                onChangeText={(text) => setInviteCode(text.toUpperCase())}
                mode="outlined"
                autoCapitalize="characters"
                maxLength={8}
                style={styles.input}
                placeholder="e.g., ABC12345"
              />
              <Paragraph style={styles.hintText}>
                Enter the 8-character code shared by your group admin
              </Paragraph>
            </Dialog.Content>
            <Dialog.Actions>
              <Button
                onPress={() => setJoinDialogVisible(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                onPress={handleJoinGroup}
                disabled={!userName.trim() || !inviteCode.trim() || loading}
                loading={loading}
              >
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
    flexGrow: 1,
    paddingBottom: 40,
  },
  heroSection: {
    alignItems: "center",
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  iconContainer: {
    position: "relative",
    marginBottom: 28,
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 4,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  sparkle1: {
    position: "absolute",
    top: 0,
    right: -5,
  },
  sparkle2: {
    position: "absolute",
    bottom: 10,
    left: -5,
  },
  badgeContainer: {
    flexDirection: "row",
    marginTop: 16,
    gap: 12,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  badgeText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
    marginBottom: 12,
    letterSpacing: 0.5,
    textShadowColor: "rgba(0, 0, 0, 0.2)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  heroSubtitle: {
    fontSize: 18,
    color: "rgba(255, 255, 255, 0.95)",
    textAlign: "center",
    lineHeight: 26,
    fontWeight: "500",
  },
  featuresContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  featureRow: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    alignItems: "center",
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: "rgba(124, 58, 237, 0.1)",
  },
  featureIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#EDE9FE",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
    color: "#1F1F1F",
  },
  featureDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  ctaContainer: {
    paddingHorizontal: 20,
  },
  ctaCard: {
    backgroundColor: "#FFFFFF",
    elevation: 8,
    borderRadius: 24,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(124, 58, 237, 0.1)",
  },
  ctaTitle: {
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 10,
    color: "#111827",
  },
  ctaDescription: {
    fontSize: 16,
    textAlign: "center",
    color: "#6B7280",
    marginBottom: 28,
    lineHeight: 24,
    paddingHorizontal: 8,
  },
  primaryButton: {
    marginBottom: 12,
    paddingVertical: 8,
    borderRadius: 12,
    elevation: 2,
  },
  secondaryButton: {
    borderColor: "#7C3AED",
    borderWidth: 2,
    paddingVertical: 8,
    borderRadius: 12,
  },
  input: {
    marginBottom: 16,
  },
  hintText: {
    fontSize: 13,
    color: "#666",
    fontStyle: "italic",
  },
});
