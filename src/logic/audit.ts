export type ActivityLogEntry = {
  id: string;
  groupId: string;
  type: "expense_created" | "settlement_recorded" | "task_assigned" | "member_joined";
  entityId: string;
  timestamp: string;
};

export function logActivity(entry: Omit<ActivityLogEntry, "id" | "timestamp">): ActivityLogEntry {
  return {
    ...entry,
    id: Math.random().toString(36),
    timestamp: new Date().toISOString(),
  };
}