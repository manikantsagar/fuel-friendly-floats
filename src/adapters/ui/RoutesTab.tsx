import { useState, useEffect } from 'react';
import { routeService } from '../infrastructure/container';
import type { Route } from '../../core/domain/entities';
import type { RouteFilters } from '../../core/ports/inbound';
import { Crosshair, Filter } from 'lucide-react';

export function RoutesTab() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [filters, setFilters] = useState<RouteFilters>({});
  const [loading, setLoading] = useState(true);

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const data = await routeService.getAllRoutes(filters);
      setRoutes(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRoutes(); }, [filters]);

  const handleSetBaseline = async (routeId: string) => {
    await routeService.setBaseline(routeId);
    fetchRoutes();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Routes</h2>
        <div className="flex items-center gap-3">
          <FilterSelect
            label="Vessel"
            value={filters.vesselType || ''}
            options={['', 'Container', 'BulkCarrier', 'Tanker', 'RoRo']}
            onChange={v => setFilters(f => ({ ...f, vesselType: v || undefined }))}
          />
          <FilterSelect
            label="Fuel"
            value={filters.fuelType || ''}
            options={['', 'HFO', 'LNG', 'MGO']}
            onChange={v => setFilters(f => ({ ...f, fuelType: v || undefined }))}
          />
          <FilterSelect
            label="Year"
            value={filters.year?.toString() || ''}
            options={['', '2024', '2025']}
            onChange={v => setFilters(f => ({ ...f, year: v ? Number(v) : undefined }))}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border shadow-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-secondary">
              <th className="px-4 py-3 text-left font-semibold text-secondary-foreground">Route ID</th>
              <th className="px-4 py-3 text-left font-semibold text-secondary-foreground">Vessel Type</th>
              <th className="px-4 py-3 text-left font-semibold text-secondary-foreground">Fuel Type</th>
              <th className="px-4 py-3 text-left font-semibold text-secondary-foreground">Year</th>
              <th className="px-4 py-3 text-right font-semibold text-secondary-foreground">GHG Intensity</th>
              <th className="px-4 py-3 text-right font-semibold text-secondary-foreground">Fuel (t)</th>
              <th className="px-4 py-3 text-right font-semibold text-secondary-foreground">Distance (km)</th>
              <th className="px-4 py-3 text-right font-semibold text-secondary-foreground">Emissions (t)</th>
              <th className="px-4 py-3 text-center font-semibold text-secondary-foreground">Baseline</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
            ) : routes.map(r => (
              <tr key={r.routeId} className="border-t border-border bg-card hover:bg-secondary/50 transition-colors">
                <td className="px-4 py-3 font-mono text-primary">{r.routeId}</td>
                <td className="px-4 py-3 text-card-foreground">{r.vesselType}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                    {r.fuelType}
                  </span>
                </td>
                <td className="px-4 py-3 text-card-foreground">{r.year}</td>
                <td className="px-4 py-3 text-right font-mono text-card-foreground">{r.ghgIntensity.toFixed(1)}</td>
                <td className="px-4 py-3 text-right font-mono text-card-foreground">{r.fuelConsumption.toLocaleString()}</td>
                <td className="px-4 py-3 text-right font-mono text-card-foreground">{r.distance.toLocaleString()}</td>
                <td className="px-4 py-3 text-right font-mono text-card-foreground">{r.totalEmissions.toLocaleString()}</td>
                <td className="px-4 py-3 text-center">
                  {r.isBaseline ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-medium text-primary">
                      <Crosshair className="h-3 w-3" /> Baseline
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSetBaseline(r.routeId)}
                      className="rounded-md border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      Set Baseline
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, options, onChange }: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Filter className="h-3.5 w-3.5 text-muted-foreground" />
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-card-foreground focus:outline-none focus:ring-1 focus:ring-ring"
      >
        <option value="">All {label}s</option>
        {options.filter(Boolean).map(o => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}
