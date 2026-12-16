// SOLUTION 3 — complete corrected code for Exercise 3.
export class BonusService {
  private readonly claimed = new Set<string>();

  async claim(userId: string, bonusType: string): Promise<boolean> {
    const key = `${userId}:${bonusType}`;
    if (this.claimed.has(key)) return false;

    // Mark BEFORE awaiting. If we awaited here, ten callers would all pass
    // the check and the one-per-user rule would evaporate.
    this.claimed.add(key);

    await this.persist(key);
    return true;
  }

  // Stands in for a durable UNIQUE(user_id, bonus_type) insert.
  private async persist(_key: string): Promise<void> {
    await Promise.resolve();
  }
}
