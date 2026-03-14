// Service container — wires up hexagonal architecture

import { RouteService } from '../../core/application/RouteService';
import { ComplianceService } from '../../core/application/ComplianceService';
import { BankingService } from '../../core/application/BankingService';
import { PoolingService } from '../../core/application/PoolingService';
import { MockRouteRepository } from './MockRouteRepository';
import { MockComplianceRepository } from './MockComplianceRepository';
import { MockBankingRepository } from './MockBankingRepository';
import { MockPoolRepository } from './MockPoolRepository';

// Instantiate repositories (outbound adapters)
const routeRepo = new MockRouteRepository();
const complianceRepo = new MockComplianceRepository();
const bankingRepo = new MockBankingRepository();
const poolRepo = new MockPoolRepository();

// Instantiate services (application layer) injecting ports
export const routeService = new RouteService(routeRepo);
export const complianceService = new ComplianceService(complianceRepo);
export const bankingService = new BankingService(bankingRepo);
export const poolingService = new PoolingService(poolRepo);
