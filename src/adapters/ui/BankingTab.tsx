import { useState, useEffect } from 'react';
import { complianceService, bankingService } from '../infrastructure/container';
import type { ComplianceBalance, BankingResult } from '../../core/domain/entities';
import { ArrowDown, ArrowUp, Banknote } from 'lucide-react';

const SHIPS = ['R001', 'R002', 'R003', 'R004', 'R005'];

export function BankingTab() {
  const [selectedShip, setSelectedShip] = useState(SHIPS[0]);
  const [year, setYear] = useState(2024);
  const [cb, setCb] = useState<ComplianceBalance | null>(null);
  const [result, setResult] = useState<BankingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchCB = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await complianceService.getComplianceBalance(selectedShip, year);
      setCb(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCB(); setResult(null); }, [selectedShip, year]);

  const handleBank = async () => {
    try {
      setError(null);
      const r = await bankingService.bankSurplus(selectedShip, year);
      setResult(r);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleApply = async () => {
    if (!cb) return;
    try {
      setError(null);
      const amount = Math.abs(cb.cbGco2eq);
      const r = await bankingService.applyBanked(selectedShip, year, amount);
      setResult(r);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const isSurplus = cb && cb.cbGco2eq > 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Banking</h2>
        <p className="text-sm text-muted-foreground">FuelEU Article 20 — Bank surplus compliance balance for future use</p>
      </div>

      {/* Ship/Year selector */}
      <div className="flex gap-3">
        <select
          value={selectedShip}
          onChange={e => setSelectedShip(e.target.value)}
          className="rounded-md border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          {SHIPS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={year}
          onChange={e => setYear(Number(e.target.value))}
          className="rounded-md border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value={2024}>2024</option>
          <option value={2025}>2025</option>
        </select>
      </div>

      {/* CB Display */}
      {loading ? (
        <div className="text-muted-foreground">Loading...</div>
      ) : cb && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <KpiCard
            label="Compliance Balance"
            value={`${(cb.cbGco2eq / 1e6).toFixed(2)} M gCO₂eq`}
            variant={cb.cbGco2eq > 0 ? 'success' : 'destructive'}
            icon={cb.cbGco2eq > 0 ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
          />
          <KpiCard label="GHG Intensity" value={`${cb.ghgIntensity.toFixed(1)} gCO₂e/MJ`} variant="default" />
          <KpiCard label="Energy in Scope" value={`${(cb.energyInScope / 1e6).toFixed(0)} M MJ`} variant="default" />
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={handleBank}
          disabled={!isSurplus}
          className="flex items-center gap-2 rounded-lg bg-gradient-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Banknote className="h-4 w-4" /> Bank Surplus
        </button>
        <button
          onClick={handleApply}
          disabled={isSurplus !== false || !cb}
          className="flex items-center gap-2 rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Apply Banked
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className="rounded-lg border border-border bg-card p-4 shadow-card">
          <h3 className="mb-3 text-sm font-semibold text-card-foreground">Banking Result</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xs text-muted-foreground">CB Before</p>
              <p className="font-mono text-lg text-card-foreground">{(result.cbBefore / 1e6).toFixed(2)}M</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Applied</p>
              <p className="font-mono text-lg text-primary">{(result.applied / 1e6).toFixed(2)}M</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">CB After</p>
              <p className="font-mono text-lg text-card-foreground">{(result.cbAfter / 1e6).toFixed(2)}M</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value, variant = 'default', icon }: {
  label: string;
  value: string;
  variant?: 'default' | 'success' | 'destructive';
  icon?: React.ReactNode;
}) {
  const borderClass = variant === 'success'
    ? 'border-success/30'
    : variant === 'destructive'
    ? 'border-destructive/30'
    : 'border-border';

  const valueClass = variant === 'success'
    ? 'text-success'
    : variant === 'destructive'
    ? 'text-destructive'
    : 'text-card-foreground';

  return (
    <div className={`rounded-lg border ${borderClass} bg-card p-4 shadow-card`}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        {icon && <span className={valueClass}>{icon}</span>}
        <p className={`font-mono text-xl font-bold ${valueClass}`}>{value}</p>
      </div>
    </div>
  );
}
