import db from '../database/database';
import { Group, GroupMember } from '../types';

const generateInviteCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

export const groupService = {
  // Get current user
  async getCurrentUser(): Promise<{ id: string; name: string } | null> {
    const result = await db.getFirstAsync<{ id: string; name: string }>(
      'SELECT * FROM current_user LIMIT 1'
    );
    return result || null;
  },

  // Update current user name
  async updateCurrentUserName(name: string): Promise<void> {
    const user = await this.getCurrentUser();
    if (user) {
      await db.runAsync('UPDATE current_user SET name = ? WHERE id = ?', [name, user.id]);
    }
  },

  // Get all groups the current user is a member of
  async getUserGroups(): Promise<Group[]> {
    const user = await this.getCurrentUser();
    if (!user) return [];

    const groups = await db.getAllAsync<Group>(
      `SELECT DISTINCT g.* FROM groups g
       INNER JOIN group_members gm ON g.id = gm.groupId
       WHERE gm.userId = ? AND g.isActive = 1
       ORDER BY g.createdAt DESC`,
      [user.id]
    );
    return groups;
  },

  // Get a specific group by ID
  async getGroupById(groupId: string): Promise<Group | null> {
    const group = await db.getFirstAsync<Group>(
      'SELECT * FROM groups WHERE id = ?',
      [groupId]
    );
    return group || null;
  },

  // Get a group by invite code
  async getGroupByInviteCode(inviteCode: string): Promise<Group | null> {
    const group = await db.getFirstAsync<Group>(
      'SELECT * FROM groups WHERE inviteCode = ? AND isActive = 1',
      [inviteCode.toUpperCase()]
    );
    return group || null;
  },

  // Create a new group
  async createGroup(name: string, description?: string): Promise<Group> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('No current user found');

    const groupId = `group_${Date.now()}`;
    const inviteCode = generateInviteCode();
    const now = new Date().toISOString();

    await db.runAsync(
      'INSERT INTO groups (id, name, description, inviteCode, adminId, createdAt, isActive) VALUES (?, ?, ?, ?, ?, ?, 1)',
      [groupId, name, description || '', inviteCode, user.id, now]
    );

    // Add creator as admin member
    const membershipId = `gm_${Date.now()}`;
    await db.runAsync(
      'INSERT INTO group_members (id, groupId, userId, userName, joinedAt, isAdmin) VALUES (?, ?, ?, ?, ?, 1)',
      [membershipId, groupId, user.id, user.name, now]
    );

    const group = await this.getGroupById(groupId);
    if (!group) throw new Error('Failed to create group');
    return group;
  },

  // Join a group using invite code
  async joinGroup(inviteCode: string): Promise<Group> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('No current user found');

    const group = await this.getGroupByInviteCode(inviteCode);
    if (!group) throw new Error('Invalid invite code');

    // Check if already a member
    const existingMember = await db.getFirstAsync<GroupMember>(
      'SELECT * FROM group_members WHERE groupId = ? AND userId = ?',
      [group.id, user.id]
    );

    if (existingMember) {
      throw new Error('You are already a member of this group');
    }

    // Add user to group
    const membershipId = `gm_${Date.now()}`;
    const now = new Date().toISOString();
    await db.runAsync(
      'INSERT INTO group_members (id, groupId, userId, userName, joinedAt, isAdmin) VALUES (?, ?, ?, ?, ?, 0)',
      [membershipId, group.id, user.id, user.name, now]
    );

    return group;
  },

  // Get all members of a group
  async getGroupMembers(groupId: string): Promise<GroupMember[]> {
    const members = await db.getAllAsync<GroupMember>(
      'SELECT * FROM group_members WHERE groupId = ? ORDER BY isAdmin DESC, joinedAt ASC',
      [groupId]
    );
    return members;
  },

  // Check if current user is admin of a group
  async isGroupAdmin(groupId: string): Promise<boolean> {
    const user = await this.getCurrentUser();
    if (!user) return false;

    const member = await db.getFirstAsync<{ isAdmin: number }>(
      'SELECT isAdmin FROM group_members WHERE groupId = ? AND userId = ?',
      [groupId, user.id]
    );

    return member?.isAdmin === 1;
  },

  // Leave a group
  async leaveGroup(groupId: string): Promise<void> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('No current user found');

    const isAdmin = await this.isGroupAdmin(groupId);
    if (isAdmin) {
      const members = await this.getGroupMembers(groupId);
      if (members.length === 1) {
        // Last member, deactivate group
        await db.runAsync('UPDATE groups SET isActive = 0 WHERE id = ?', [groupId]);
      } else {
        throw new Error('Transfer admin rights before leaving');
      }
    }

    await db.runAsync(
      'DELETE FROM group_members WHERE groupId = ? AND userId = ?',
      [groupId, user.id]
    );
  },

  // Regenerate invite code
  async regenerateInviteCode(groupId: string): Promise<string> {
    const isAdmin = await this.isGroupAdmin(groupId);
    if (!isAdmin) throw new Error('Only admins can regenerate invite codes');

    const newCode = generateInviteCode();
    await db.runAsync('UPDATE groups SET inviteCode = ? WHERE id = ?', [newCode, groupId]);
    return newCode;
  },

  // Update group details
  async updateGroup(groupId: string, name: string, description?: string): Promise<void> {
    const isAdmin = await this.isGroupAdmin(groupId);
    if (!isAdmin) throw new Error('Only admins can update group details');

    await db.runAsync(
      'UPDATE groups SET name = ?, description = ? WHERE id = ?',
      [name, description || '', groupId]
    );
  },

  // Remove member from group (admin only)
  async removeMember(groupId: string, userId: string): Promise<void> {
    const isAdmin = await this.isGroupAdmin(groupId);
    if (!isAdmin) throw new Error('Only admins can remove members');

    await db.runAsync(
      'DELETE FROM group_members WHERE groupId = ? AND userId = ?',
      [groupId, userId]
    );
  },
};
