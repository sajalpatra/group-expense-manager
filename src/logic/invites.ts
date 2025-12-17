export function generateInviteCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export function buildInviteLink(code: string): string {
  return `pgsplit://invite/${code}`;
}