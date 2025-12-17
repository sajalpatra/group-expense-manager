import db from "../database/database";
import { Member } from "../types";

export const memberService = {
  getAllMembers(): Member[] {
    try {
      const members = db.getAllSync<Member>(
        "SELECT * FROM members ORDER BY createdAt ASC"
      );
      return members.map((m) => ({
        ...m,
        isActive: Boolean(m.isActive),
      }));
    } catch (error) {
      console.error("Error fetching members:", error);
      return [];
    }
  },

  getActiveMembers(): Member[] {
    try {
      const members = db.getAllSync<Member>(
        "SELECT * FROM members WHERE isActive = 1 ORDER BY name ASC"
      );
      return members.map((m) => ({
        ...m,
        isActive: Boolean(m.isActive),
      }));
    } catch (error) {
      console.error("Error fetching active members:", error);
      return [];
    }
  },

  getMemberById(id: string): Member | null {
    try {
      const member = db.getFirstSync<Member>(
        "SELECT * FROM members WHERE id = ?",
        [id]
      );
      return member ? { ...member, isActive: Boolean(member.isActive) } : null;
    } catch (error) {
      console.error("Error fetching member:", error);
      return null;
    }
  },

  addMember(name: string): Member {
    const id = `member_${Date.now()}_${Math.random()}`;
    const createdAt = new Date().toISOString();

    db.runSync(
      "INSERT INTO members (id, name, isActive, createdAt) VALUES (?, ?, 1, ?)",
      [id, name, createdAt]
    );

    return { id, name, isActive: true, createdAt };
  },

  updateMember(id: string, name: string): void {
    db.runSync("UPDATE members SET name = ? WHERE id = ?", [name, id]);
  },

  toggleMemberStatus(id: string, isActive: boolean): void {
    db.runSync("UPDATE members SET isActive = ? WHERE id = ?", [
      isActive ? 1 : 0,
      id,
    ]);
  },

  deleteMember(id: string): void {
    db.runSync("DELETE FROM members WHERE id = ?", [id]);
  },
};
