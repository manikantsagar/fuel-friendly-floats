import { useState, useEffect, useMemo } from 'react';
import { complianceService, poolingService } from '../infrastructure/container';
import type { ComplianceBalance, Pool, PoolMember } from '../../core/domain/entities';
import { Users, Plus, CheckCircle2, XCircle } from 'lucide-react';

export function PoolingTab() {
  const [year, setYear] = useState(2024);
  const [balances, setBalances] = useState<ComplianceBalance[]>([]);
  const [selectedShips, setSelectedShips] = useState<Set<string>>(new Set());
  const [pools, setPools] = useState<Pool[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const cbs = await complianceService.getAllComplianceBalances(year);
        setBalances(cbs);
        const p = await poolingService.getPools(year);
        setPools(p);
      } finally {
        setLoading(false);
      }
    })();
  }, [year]);

  const toggleShip = (shipId: string) => {
    setSelectedShips(prev => {
      const next = new Set(prev);
      if (next.has(shipId)) next.delete(shipId);
      else next.add(shipId);
      return next;
    });
  };

  const poolMembers: PoolMember[] = useMemo(() =>
    balances
      .filter(b => selectedShips.has(b.shipId))
      .map(b => ({ shipId: b.shipId, cbBefore: b.cbGco2eq, cbAfter: b.cbGco2eq })),
    [balances, selectedShips]
  );

  const validation = useMemo(() =>
    poolingService.validatePool(poolMembers),
    [poolMembers]
  );

  const totalCB = validation.totalCB;
  const isPoolValid = validation.valid && poolMembers.length >= 2;

  const handleCreatePool = async () => {
    try {
      setError(null);
      const pool = await poolingService.createPool(year, poolMembers);
      setPools(prev => [...prev, pool]);
      setSelectedShips(new Set());
    } catch (e: any) {
      setError(e.message);
    }
  };

  if (loading) return <div className="py-12 text-center text-muted-foreground">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Pooling</h2>
          <p className="text-sm text-muted-foreground">FuelEU Article 21 — Pool ships to balance compliance</p>
        </div>
        <select
          value={year}
          onChange={e => setYear(Number(e.target.value))}
          className="rounded-md border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value={2024}>2024</option>
          <option value={2025}>2025</option>
        </select>
      </div>

      {/* Ship Selection */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {balances.map(b => {
          const selected = selectedShips.has(b.shipId);
          const isSurplus = b.cbGco2eq > 0;
          return (
            <button
              key={b.shipId}
              onClick={() => toggleShip(b.shipId)}
              className={`rounded-lg border p-4 text-left transition-all ${
                selected
                  ? 'border-primary bg-primary/10 shadow-glow'
                  : 'border-border bg-card hover:border-muted-foreground/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-card-foreground">{b.shipId}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  isSurplus ? 'bg-success/15 text-success' : 'bg-destructive/15 text-destructive'
                }`}>
                  {isSurplus ? 'Surplus' : 'Deficit'}
                </span>
              </div>
              <p className={`mt-2 font-mono text-lg font-bold ${isSurplus ? 'text-success' : 'text-destructive'}`}>
                {(b.cbGco2eq / 1e6).toFixed(2)} M gCO₂eq
              </p>
              <p className="text-xs text-muted-foreground">{b.ghgIntensity.toFixed(1)} gCO₂e/MJ</p>
            </button>
          );
        })}
      </div>

      {/* Pool Sum Indicator */}
      {poolMembers.length > 0 && (
        <div className={`flex items-center justify-between rounded-lg border p-4 ${
          totalCB >= 0 ? 'border-success/30 bg-success/5' : 'border-destructive/30 bg-destructive/5'
        }`}>
          <div className="flex items-center gap-2">
            {totalCB >= 0
              ? <CheckCircle2 className="h-5 w-5 text-success" />
              : <XCircle className="h-5 w-5 text-destructive" />
            }
            <span className="text-sm font-medium text-card-foreground">
              Pool Sum: <span className="font-mono">{(totalCB / 1e6).toFixed(2)} M gCO₂eq</span>
            </span>
          </div>
          <button
            onClick={handleCreatePool}
            disabled={!isPoolValid}
            className="flex items-center gap-2 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" /> Create Pool
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
      )}

      {/* Validation Errors */}
      {validation.errors.length > 0 && (
        <div className="space-y-1">
          {validation.errors.map((e, i) => (
            <p key={i} className="text-xs text-destructive">⚠ {e}</p>
          ))}
        </div>
      )}

      {/* Created Pools */}
      {pools.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Created Pools</h3>
          {pools.map(pool => (
            <div key={pool.id} className="rounded-lg border border-border bg-card p-4 shadow-card">
              <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                Pool {pool.id.slice(0, 8)} — {pool.year}
              </div>
              <div className="overflow-hidden rounded-md border border-border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-secondary">
                      <th className="px-3 py-2 text-left font-semibold text-secondary-foreground">Ship</th>
                      <th className="px-3 py-2 text-right font-semibold text-secondary-foreground">CB Before</th>
                      <th className="px-3 py-2 text-right font-semibold text-secondary-foreground">CB After</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pool.members.map(m => (
                      <tr key={m.shipId} className="border-t border-border">
                        <td className="px-3 py-2 font-mono text-primary">{m.shipId}</td>
                        <td className={`px-3 py-2 text-right font-mono ${m.cbBefore > 0 ? 'text-success' : 'text-destructive'}`}>
                          {(m.cbBefore / 1e6).toFixed(2)}M
                        </td>
                        <td className={`px-3 py-2 text-right font-mono ${m.cbAfter > 0 ? 'text-success' : m.cbAfter === 0 ? 'text-card-foreground' : 'text-destructive'}`}>
                          {(m.cbAfter / 1e6).toFixed(2)}M
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
