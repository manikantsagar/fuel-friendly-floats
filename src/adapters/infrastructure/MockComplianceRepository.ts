import type { ComplianceBalance } from '../../core/domain/entities';
import type { ComplianceRepository } from '../../core/ports/outbound';
import { getSeedComplianceBalances } from './seedData';
import { TARGET_INTENSITY_2025, FUEL_ENERGY_FACTOR } from '../../core/domain/entities';
import { SEED_ROUTES } from './seedData';

// Track applied bank amounts
const appliedBanks: Record<string, number> = {};

export class MockComplianceRepository implements ComplianceRepository {
  async getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance> {
    const route = SEED_ROUTES.find(r => r.routeId === shipId && r.year === year);
    if (!route) {
      // Return for any year
      const anyRoute = SEED_ROUTES.find(r => r.routeId === shipId);
      if (!anyRoute) throw new Error(`Ship ${shipId} not found`);
      const energy = anyRoute.fuelConsumption * FUEL_ENERGY_FACTOR;
      return {
        shipId,
        year,
        ghgIntensity: anyRoute.ghgIntensity,
        energyInScope: energy,
        cbGco2eq: (TARGET_INTENSITY_2025 - anyRoute.ghgIntensity) * energy,
      };
    }
    const energy = route.fuelConsumption * FUEL_ENERGY_FACTOR;
    return {
      shipId,
      year,
      ghgIntensity: route.ghgIntensity,
      energyInScope: energy,
      cbGco2eq: (TARGET_INTENSITY_2025 - route.ghgIntensity) * energy,
    };
  }

  async getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance> {
    const cb = await this.getComplianceBalance(shipId, year);
    const applied = appliedBanks[`${shipId}-${year}`] || 0;
    return { ...cb, cbGco2eq: cb.cbGco2eq + applied };
  }

  async getAllComplianceBalances(year: number): Promise<ComplianceBalance[]> {
    return getSeedComplianceBalances(year);
  }

  applyBank(shipId: string, year: number, amount: number): void {
    const key = `${shipId}-${year}`;
    appliedBanks[key] = (appliedBanks[key] || 0) + amount;
  }
}
