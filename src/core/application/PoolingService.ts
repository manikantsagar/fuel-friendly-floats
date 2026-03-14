import type { Pool, PoolMember } from '../domain/entities';
import type { PoolingUseCases, PoolValidation } from '../ports/inbound';
import type { PoolRepository } from '../ports/outbound';

export class PoolingService implements PoolingUseCases {
  constructor(private readonly repo: PoolRepository) {}

  validatePool(members: PoolMember[]): PoolValidation {
    const errors: string[] = [];
    const totalCB = members.reduce((sum, m) => sum + m.cbBefore, 0);

    if (totalCB < 0) {
      errors.push('Pool total compliance balance must be ≥ 0');
    }

    for (const m of members) {
      // Deficit ship cannot exit worse
      if (m.cbBefore < 0 && m.cbAfter < m.cbBefore) {
        errors.push(`Ship ${m.shipId}: deficit ship cannot exit worse`);
      }
      // Surplus ship cannot exit negative
      if (m.cbBefore > 0 && m.cbAfter < 0) {
        errors.push(`Ship ${m.shipId}: surplus ship cannot exit negative`);
      }
    }

    return { valid: errors.length === 0, totalCB, errors };
  }

  async createPool(year: number, members: PoolMember[]): Promise<Pool> {
    const validation = this.validatePool(members);
    if (!validation.valid) {
      throw new Error(validation.errors.join('; '));
    }
    return this.repo.createPool(year, members);
  }

  async getPools(year: number): Promise<Pool[]> {
    return this.repo.getPools(year);
  }
}
