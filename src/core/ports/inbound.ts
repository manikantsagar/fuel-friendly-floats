// Inbound ports — application use case interfaces

import type {
  Route,
  ComparisonResult,
  ComplianceBalance,
  BankEntry,
  BankingResult,
  Pool,
  PoolMember,
} from '../domain/entities';

export interface RouteUseCases {
  getAllRoutes(filters?: RouteFilters): Promise<Route[]>;
  setBaseline(routeId: string): Promise<Route>;
  getComparison(): Promise<ComparisonResult[]>;
}

export interface ComplianceUseCases {
  getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance>;
  getAllComplianceBalances(year: number): Promise<ComplianceBalance[]>;
}

export interface BankingUseCases {
  getRecords(shipId: string, year: number): Promise<BankEntry[]>;
  bankSurplus(shipId: string, year: number): Promise<BankingResult>;
  applyBanked(shipId: string, year: number, amount: number): Promise<BankingResult>;
}

export interface PoolingUseCases {
  createPool(year: number, members: PoolMember[]): Promise<Pool>;
  getPools(year: number): Promise<Pool[]>;
  validatePool(members: PoolMember[]): PoolValidation;
}

export interface RouteFilters {
  vesselType?: string;
  fuelType?: string;
  year?: number;
}

export interface PoolValidation {
  valid: boolean;
  totalCB: number;
  errors: string[];
}
