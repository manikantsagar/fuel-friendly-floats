// Mock data seed — implements the assignment's KPI dataset

import type { Route, ComplianceBalance, BankEntry } from '../../core/domain/entities';
import { TARGET_INTENSITY_2025, FUEL_ENERGY_FACTOR } from '../../core/domain/entities';

export const SEED_ROUTES: Route[] = [
  { id: '1', routeId: 'R001', vesselType: 'Container', fuelType: 'HFO', year: 2024, ghgIntensity: 91.0, fuelConsumption: 5000, distance: 12000, totalEmissions: 4500, isBaseline: true },
  { id: '2', routeId: 'R002', vesselType: 'BulkCarrier', fuelType: 'LNG', year: 2024, ghgIntensity: 88.0, fuelConsumption: 4800, distance: 11500, totalEmissions: 4200, isBaseline: false },
  { id: '3', routeId: 'R003', vesselType: 'Tanker', fuelType: 'MGO', year: 2024, ghgIntensity: 93.5, fuelConsumption: 5100, distance: 12500, totalEmissions: 4700, isBaseline: false },
  { id: '4', routeId: 'R004', vesselType: 'RoRo', fuelType: 'HFO', year: 2025, ghgIntensity: 89.2, fuelConsumption: 4900, distance: 11800, totalEmissions: 4300, isBaseline: false },
  { id: '5', routeId: 'R005', vesselType: 'Container', fuelType: 'LNG', year: 2025, ghgIntensity: 90.5, fuelConsumption: 4950, distance: 11900, totalEmissions: 4400, isBaseline: false },
];

function computeCB(ghgIntensity: number, fuelConsumption: number): number {
  const energyInScope = fuelConsumption * FUEL_ENERGY_FACTOR;
  return (TARGET_INTENSITY_2025 - ghgIntensity) * energyInScope;
}

export function getSeedComplianceBalances(year: number): ComplianceBalance[] {
  return SEED_ROUTES.filter(r => r.year === year).map(r => ({
    shipId: r.routeId,
    year: r.year,
    ghgIntensity: r.ghgIntensity,
    energyInScope: r.fuelConsumption * FUEL_ENERGY_FACTOR,
    cbGco2eq: computeCB(r.ghgIntensity, r.fuelConsumption),
  }));
}

export function getSeedBankEntries(): BankEntry[] {
  return [];
}
