// Outbound ports — interfaces for external dependencies (DB/API)

import type {
  Route,
  ComparisonResult,
  ComplianceBalance,
  BankEntry,
  BankingResult,
  Pool,
  PoolMember,
} from '../domain/entities';

export interface RouteRepository {
  getAll(): Promise<Route[]>;
  getById(routeId: string): Promise<Route | null>;
  setBaseline(routeId: string): Promise<Route>;
  getComparison(): Promise<ComparisonResult[]>;
}

export interface ComplianceRepository {
  getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance>;
  getAllComplianceBalances(year: number): Promise<ComplianceBalance[]>;
}

export interface BankingRepository {
  getRecords(shipId: string, year: number): Promise<BankEntry[]>;
  bankSurplus(shipId: string, year: number): Promise<BankingResult>;
  applyBanked(shipId: string, year: number, amount: number): Promise<BankingResult>;
}

export interface PoolRepository {
  createPool(year: number, members: PoolMember[]): Promise<Pool>;
  getPools(year: number): Promise<Pool[]>;
}
