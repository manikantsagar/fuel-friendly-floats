// Route application service implementing inbound port

import type { Route, ComparisonResult } from '../domain/entities';
import type { RouteUseCases, RouteFilters } from '../ports/inbound';
import type { RouteRepository } from '../ports/outbound';

export class RouteService implements RouteUseCases {
  constructor(private readonly repo: RouteRepository) {}

  async getAllRoutes(filters?: RouteFilters): Promise<Route[]> {
    const routes = await this.repo.getAll();
    if (!filters) return routes;

    return routes.filter((r) => {
      if (filters.vesselType && r.vesselType !== filters.vesselType) return false;
      if (filters.fuelType && r.fuelType !== filters.fuelType) return false;
      if (filters.year && r.year !== filters.year) return false;
      return true;
    });
  }

  async setBaseline(routeId: string): Promise<Route> {
    return this.repo.setBaseline(routeId);
  }

  async getComparison(): Promise<ComparisonResult[]> {
    return this.repo.getComparison();
  }
}
