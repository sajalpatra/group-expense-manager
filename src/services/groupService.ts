import db from "../database/database";
import { Group, GroupMember } from "../types";

const generateInviteCode = (): string => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

export const groupService = {
  // Get current user
  getCurrentUser(): { id: string; name: string } | null {
    const result = db.getFirstSync<{ id: string; name: string }>(
      "SELECT * FROM current_user LIMIT 1"
    );
    return result || null;
  },

  // Update current user name
  updateCurrentUserName(name: string): void {
    const user = this.getCurrentUser();
    if (user) {
      db.runSync("UPDATE current_user SET name = ? WHERE id = ?", [
        name,
        user.id,
      ]);
    }
  },

  // Get all groups the current user is a member of
  getUserGroups(): Group[] {
    const user = this.getCurrentUser();
    if (!user) return [];

    const groups = db.getAllSync<Group>(
      `SELECT DISTINCT g.* FROM groups g
       INNER JOIN group_members gm ON g.id = gm.groupId
       WHERE gm.userId = ? AND g.isActive = 1
       ORDER BY g.createdAt DESC`,
      [user.id]
    );
    return groups;
  },

  // Get a specific group by ID
  getGroupById(groupId: string): Group | null {
    const group = db.getFirstSync<Group>("SELECT * FROM groups WHERE id = ?", [
      groupId,
    ]);
    return group || null;
  },

  // Get a group by invite code
  getGroupByInviteCode(inviteCode: string): Group | null {
    const group = db.getFirstSync<Group>(
      "SELECT * FROM groups WHERE inviteCode = ? AND isActive = 1",
      [inviteCode.toUpperCase()]
    );
    return group || null;
  },

  // Create a new group
  createGroup(name: string, description?: string): Group {
    const user = this.getCurrentUser();
    if (!user) throw new Error("No current user found");

    const groupId = `group_${Date.now()}`;
    const inviteCode = generateInviteCode();
    const now = new Date().toISOString();

    db.runSync(
      "INSERT INTO groups (id, name, description, inviteCode, adminId, createdAt, isActive) VALUES (?, ?, ?, ?, ?, ?, 1)",
      [groupId, name, description || "", inviteCode, user.id, now]
    );

    // Add creator as admin member
    const membershipId = `gm_${Date.now()}`;
    db.runSync(
      "INSERT INTO group_members (id, groupId, userId, userName, joinedAt, isAdmin) VALUES (?, ?, ?, ?, ?, 1)",
      [membershipId, groupId, user.id, user.name, now]
    );

    const group = this.getGroupById(groupId);
    if (!group) throw new Error("Failed to create group");
    return group;
  },

  // Join a group using invite code
  joinGroup(inviteCode: string): Group {
    const user = this.getCurrentUser();
    if (!user) throw new Error("No current user found");

    const group = this.getGroupByInviteCode(inviteCode);
    if (!group) throw new Error("Invalid invite code");

    // Check if already a member
    const existingMember = db.getFirstSync<GroupMember>(
      "SELECT * FROM group_members WHERE groupId = ? AND userId = ?",
      [group.id, user.id]
    );

    if (existingMember) {
      throw new Error("You are already a member of this group");
    }

    // Add user to group
    const membershipId = `gm_${Date.now()}`;
    const now = new Date().toISOString();
    db.runSync(
      "INSERT INTO group_members (id, groupId, userId, userName, joinedAt, isAdmin) VALUES (?, ?, ?, ?, ?, 0)",
      [membershipId, group.id, user.id, user.name, now]
    );

    return group;
  },

  // Get all members of a group
  getGroupMembers(groupId: string): GroupMember[] {
    const members = db.getAllSync<GroupMember>(
      "SELECT * FROM group_members WHERE groupId = ? ORDER BY isAdmin DESC, joinedAt ASC",
      [groupId]
    );
    return members;
  },

  // Check if current user is admin of a group
  isGroupAdmin(groupId: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const member = db.getFirstSync<{ isAdmin: number }>(
      "SELECT isAdmin FROM group_members WHERE groupId = ? AND userId = ?",
      [groupId, user.id]
    );

    return member?.isAdmin === 1;
  },

  // Leave a group
  leaveGroup(groupId: string): void {
    const user = this.getCurrentUser();
    if (!user) throw new Error("No current user found");

    const isAdmin = this.isGroupAdmin(groupId);
    if (isAdmin) {
      const members = this.getGroupMembers(groupId);
      if (members.length === 1) {
        // Last member, deactivate group
        db.runSync("UPDATE groups SET isActive = 0 WHERE id = ?", [groupId]);
      } else {
        throw new Error("Transfer admin rights before leaving");
      }
    }

    db.runSync("DELETE FROM group_members WHERE groupId = ? AND userId = ?", [
      groupId,
      user.id,
    ]);
  },

  // Regenerate invite code
  regenerateInviteCode(groupId: string): string {
    const isAdmin = this.isGroupAdmin(groupId);
    if (!isAdmin) throw new Error("Only admins can regenerate invite codes");

    const newCode = generateInviteCode();
    db.runSync("UPDATE groups SET inviteCode = ? WHERE id = ?", [
      newCode,
      groupId,
    ]);
    return newCode;
  },

  // Update group details
  updateGroup(groupId: string, name: string, description?: string): void {
    const isAdmin = this.isGroupAdmin(groupId);
    if (!isAdmin) throw new Error("Only admins can update group details");

    db.runSync("UPDATE groups SET name = ?, description = ? WHERE id = ?", [
      name,
      description || "",
      groupId,
    ]);
  },

  // Remove member from group (admin only)
  removeMember(groupId: string, userId: string): void {
    const isAdmin = this.isGroupAdmin(groupId);
    if (!isAdmin) throw new Error("Only admins can remove members");

    db.runSync("DELETE FROM group_members WHERE groupId = ? AND userId = ?", [
      groupId,
      userId,
    ]);
  },
};
