import type { BankEntry, BankingResult } from '../../core/domain/entities';
import type { BankingRepository } from '../../core/ports/outbound';
import { MockComplianceRepository } from './MockComplianceRepository';

const bankedEntries: BankEntry[] = [];
const complianceRepo = new MockComplianceRepository();

export class MockBankingRepository implements BankingRepository {
  async getRecords(shipId: string, year: number): Promise<BankEntry[]> {
    return bankedEntries.filter(e => e.shipId === shipId && e.year === year);
  }

  async bankSurplus(shipId: string, year: number): Promise<BankingResult> {
    const cb = await complianceRepo.getComplianceBalance(shipId, year);
    if (cb.cbGco2eq <= 0) throw new Error('No surplus to bank');

    const cbBefore = cb.cbGco2eq;
    bankedEntries.push({
      id: crypto.randomUUID(),
      shipId,
      year,
      amountGco2eq: cbBefore,
    });

    return { cbBefore, applied: 0, cbAfter: 0 };
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<BankingResult> {
    const available = bankedEntries
      .filter(e => e.shipId === shipId)
      .reduce((sum, e) => sum + e.amountGco2eq, 0);

    if (amount > available) throw new Error(`Insufficient banked surplus. Available: ${available.toFixed(0)}`);

    const cb = await complianceRepo.getComplianceBalance(shipId, year);
    const cbBefore = cb.cbGco2eq;

    // Apply bank
    complianceRepo.applyBank(shipId, year, amount);

    // Reduce banked entries
    bankedEntries.push({
      id: crypto.randomUUID(),
      shipId,
      year,
      amountGco2eq: -amount,
    });

    return { cbBefore, applied: amount, cbAfter: cbBefore + amount };
  }
}
