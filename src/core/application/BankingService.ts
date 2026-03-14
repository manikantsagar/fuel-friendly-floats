import type { BankEntry, BankingResult } from '../domain/entities';
import type { BankingUseCases } from '../ports/inbound';
import type { BankingRepository } from '../ports/outbound';

export class BankingService implements BankingUseCases {
  constructor(private readonly repo: BankingRepository) {}

  async getRecords(shipId: string, year: number): Promise<BankEntry[]> {
    return this.repo.getRecords(shipId, year);
  }

  async bankSurplus(shipId: string, year: number): Promise<BankingResult> {
    return this.repo.bankSurplus(shipId, year);
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<BankingResult> {
    if (amount <= 0) throw new Error('Amount must be positive');
    return this.repo.applyBanked(shipId, year, amount);
  }
}
