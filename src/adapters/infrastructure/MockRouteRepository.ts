// Mock route repository implementing outbound port

import type { Route, ComparisonResult } from '../../core/domain/entities';
import type { RouteRepository } from '../../core/ports/outbound';
import { SEED_ROUTES } from './seedData';
import { TARGET_INTENSITY_2025 } from '../../core/domain/entities';

let routes = [...SEED_ROUTES];

export class MockRouteRepository implements RouteRepository {
  async getAll(): Promise<Route[]> {
    return [...routes];
  }

  async getById(routeId: string): Promise<Route | null> {
    return routes.find(r => r.routeId === routeId) ?? null;
  }

  async setBaseline(routeId: string): Promise<Route> {
    routes = routes.map(r => ({
      ...r,
      isBaseline: r.routeId === routeId,
    }));
    const route = routes.find(r => r.routeId === routeId);
    if (!route) throw new Error(`Route ${routeId} not found`);
    return route;
  }

  async getComparison(): Promise<ComparisonResult[]> {
    const baseline = routes.find(r => r.isBaseline);
    if (!baseline) throw new Error('No baseline set');

    return routes
      .filter(r => !r.isBaseline)
      .map(r => {
        const percentDiff = ((r.ghgIntensity / baseline.ghgIntensity) - 1) * 100;
        return {
          routeId: r.routeId,
          baselineGhgIntensity: baseline.ghgIntensity,
          comparisonGhgIntensity: r.ghgIntensity,
          percentDiff,
          compliant: r.ghgIntensity <= TARGET_INTENSITY_2025,
        };
      });
  }
}
