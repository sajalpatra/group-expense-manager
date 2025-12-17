export type Member = { id: string; available?: boolean };

export class RoundRobin {
  private index = 0;
  constructor(private members: Member[]) {}
  next(): string | null {
    const n = this.members.length;
    if (n === 0) return null;
    for (let k = 0; k < n; k++) {
      const i = (this.index + k) % n;
      if (this.members[i].available !== false) {
        this.index = (i + 1) % n;
        return this.members[i].id;
      }
    }
    return null;
  }
}
