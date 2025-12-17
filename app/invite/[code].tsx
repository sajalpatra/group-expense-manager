import React, { useEffect, useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Card,
  Title,
  Paragraph,
  Button,
  ActivityIndicator,
} from "react-native-paper";
import { groupService } from "../../src/services/groupService";

export default function Invite() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [group, setGroup] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadGroupInfo();
  }, [code]);

  const loadGroupInfo = async () => {
    try {
      if (!code) {
        setError("No invite code provided");
        setLoading(false);
        return;
      }

      const groupData = await groupService.getGroupByInviteCode(
        code.toUpperCase()
      );
      if (!groupData) {
        setError("Invalid invite code");
      } else {
        setGroup(groupData);
      }
    } catch (error) {
      setError("Failed to load group information");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async () => {
    if (!code) return;

    try {
      setLoading(true);
      await groupService.joinGroup(code.toUpperCase());
      Alert.alert("Success", `You joined "${group.name}"!`, [
        {
          text: "OK",
          onPress: () => router.replace("/(tabs)/groups"),
        },
      ]);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to join group");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" />
            <Paragraph style={styles.loadingText}>
              Loading group info...
            </Paragraph>
          </View>
        ) : error ? (
          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.errorTitle}>❌ {error}</Title>
              <Paragraph style={styles.errorText}>
                Please check the invite code and try again.
              </Paragraph>
              <Button
                mode="contained"
                onPress={() => router.replace("/(tabs)/groups")}
                style={styles.button}
              >
                Go to Groups
              </Button>
            </Card.Content>
          </Card>
        ) : (
          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.title}>Join Group</Title>
              <View style={styles.groupInfo}>
                <Paragraph style={styles.label}>Group Name:</Paragraph>
                <Title style={styles.groupName}>{group?.name}</Title>
              </View>
              {group?.description && (
                <View style={styles.groupInfo}>
                  <Paragraph style={styles.label}>Description:</Paragraph>
                  <Paragraph style={styles.description}>
                    {group.description}
                  </Paragraph>
                </View>
              )}
              <View style={styles.codeContainer}>
                <Paragraph style={styles.label}>Invite Code:</Paragraph>
                <Title style={styles.code}>{code}</Title>
              </View>
              <Button
                mode="contained"
                onPress={handleJoinGroup}
                style={styles.button}
                loading={loading}
              >
                Join Group
              </Button>
              <Button
                mode="outlined"
                onPress={() => router.replace("/(tabs)/groups")}
                style={styles.button}
              >
                Cancel
              </Button>
            </Card.Content>
          </Card>
        )}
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
    justifyContent: "center",
    padding: 16,
  },
  loadingContainer: {
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  card: {
    elevation: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 24,
  },
  groupInfo: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  groupName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#6200EE",
  },
  description: {
    fontSize: 16,
  },
  codeContainer: {
    backgroundColor: "#F5F5F5",
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
    alignItems: "center",
  },
  code: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#6200EE",
    letterSpacing: 4,
  },
  button: {
    marginTop: 8,
  },
  errorTitle: {
    fontSize: 24,
    textAlign: "center",
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
    color: "#666",
    marginBottom: 24,
  },
});
