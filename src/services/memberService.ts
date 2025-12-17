import db from '../database/database';
import { Member } from '../types';

export const memberService = {
  async getAllMembers(): Promise<Member[]> {
    try {
      const members = await db.getAllAsync<Member>('SELECT * FROM members ORDER BY createdAt ASC');
      return members.map(m => ({
        ...m,
        isActive: Boolean(m.isActive)
      }));
    } catch (error) {
      console.error('Error fetching members:', error);
      return [];
    }
  },

  async getActiveMembers(): Promise<Member[]> {
    try {
      const members = await db.getAllAsync<Member>('SELECT * FROM members WHERE isActive = 1 ORDER BY name ASC');
      return members.map(m => ({
        ...m,
        isActive: Boolean(m.isActive)
      }));
    } catch (error) {
      console.error('Error fetching active members:', error);
      return [];
    }
  },

  async getMemberById(id: string): Promise<Member | null> {
    try {
      const member = await db.getFirstAsync<Member>('SELECT * FROM members WHERE id = ?', [id]);
      return member ? { ...member, isActive: Boolean(member.isActive) } : null;
    } catch (error) {
      console.error('Error fetching member:', error);
      return null;
    }
  },

  async addMember(name: string): Promise<Member> {
    const id = `member_${Date.now()}_${Math.random()}`;
    const createdAt = new Date().toISOString();
    
    await db.runAsync(
      'INSERT INTO members (id, name, isActive, createdAt) VALUES (?, ?, 1, ?)',
      [id, name, createdAt]
    );
    
    return { id, name, isActive: true, createdAt };
  },

  async updateMember(id: string, name: string): Promise<void> {
    await db.runAsync('UPDATE members SET name = ? WHERE id = ?', [name, id]);
  },

  async toggleMemberStatus(id: string, isActive: boolean): Promise<void> {
    await db.runAsync('UPDATE members SET isActive = ? WHERE id = ?', [isActive ? 1 : 0, id]);
  },

  async deleteMember(id: string): Promise<void> {
    await db.runAsync('DELETE FROM members WHERE id = ?', [id]);
  },
};
