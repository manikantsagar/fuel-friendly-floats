import type { ComplianceBalance } from '../domain/entities';
import type { ComplianceUseCases } from '../ports/inbound';
import type { ComplianceRepository } from '../ports/outbound';

export class ComplianceService implements ComplianceUseCases {
  constructor(private readonly repo: ComplianceRepository) {}

  async getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance> {
    return this.repo.getComplianceBalance(shipId, year);
  }

  async getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance> {
    return this.repo.getAdjustedCB(shipId, year);
  }

  async getAllComplianceBalances(year: number): Promise<ComplianceBalance[]> {
    return this.repo.getAllComplianceBalances(year);
  }
}
