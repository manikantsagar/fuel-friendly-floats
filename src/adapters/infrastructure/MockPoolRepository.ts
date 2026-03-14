import type { Pool, PoolMember } from '../../core/domain/entities';
import type { PoolRepository } from '../../core/ports/outbound';

const pools: Pool[] = [];

export class MockPoolRepository implements PoolRepository {
  async createPool(year: number, members: PoolMember[]): Promise<Pool> {
    // Greedy allocation: sort desc by CB, transfer surplus to deficits
    const sorted = [...members].sort((a, b) => b.cbBefore - a.cbBefore);
    const allocated = sorted.map(m => ({ ...m, cbAfter: m.cbBefore }));

    // Transfer surplus to deficits
    for (let i = 0; i < allocated.length; i++) {
      if (allocated[i].cbAfter <= 0) continue;
      for (let j = allocated.length - 1; j > i; j--) {
        if (allocated[j].cbAfter >= 0) continue;
        const deficit = Math.abs(allocated[j].cbAfter);
        const available = allocated[i].cbAfter;
        const transfer = Math.min(available, deficit);

        allocated[i].cbAfter -= transfer;
        allocated[j].cbAfter += transfer;

        // Surplus ship cannot exit negative
        if (allocated[i].cbAfter < 0) {
          allocated[i].cbAfter += transfer;
          allocated[j].cbAfter -= transfer;
        }
      }
    }

    const pool: Pool = {
      id: crypto.randomUUID(),
      year,
      createdAt: new Date().toISOString(),
      members: allocated,
    };

    pools.push(pool);
    return pool;
  }

  async getPools(year: number): Promise<Pool[]> {
    return pools.filter(p => p.year === year);
  }
}
