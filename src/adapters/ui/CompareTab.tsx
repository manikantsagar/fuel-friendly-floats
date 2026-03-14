import { useState, useEffect } from 'react';
import { routeService } from '../infrastructure/container';
import type { ComparisonResult } from '../../core/domain/entities';
import { TARGET_INTENSITY_2025 } from '../../core/domain/entities';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer, Cell } from 'recharts';
import { CheckCircle2, XCircle } from 'lucide-react';

export function CompareTab() {
  const [data, setData] = useState<ComparisonResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const result = await routeService.getComparison();
        setData(result);
        setError(null);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const chartData = data.map(d => ({
    routeId: d.routeId,
    baseline: d.baselineGhgIntensity,
    comparison: d.comparisonGhgIntensity,
    target: TARGET_INTENSITY_2025,
    compliant: d.compliant,
  }));

  if (loading) return <div className="py-12 text-center text-muted-foreground">Loading...</div>;
  if (error) return <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-destructive">{error}</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Compliance Comparison</h2>
        <p className="text-sm text-muted-foreground">
          Target: <span className="font-mono text-primary">{TARGET_INTENSITY_2025} gCO₂e/MJ</span> (2% below 91.16)
        </p>
      </div>

      {/* Chart */}
      <div className="rounded-lg border border-border bg-card p-6 shadow-card">
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={chartData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 16% 22%)" />
            <XAxis dataKey="routeId" stroke="hsl(215 15% 55%)" fontSize={12} />
            <YAxis stroke="hsl(215 15% 55%)" fontSize={12} domain={[80, 100]} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(220 22% 14%)',
                border: '1px solid hsl(220 16% 22%)',
                borderRadius: '8px',
                color: 'hsl(210 20% 92%)',
                fontSize: 12,
              }}
            />
            <Legend />
            <ReferenceLine y={TARGET_INTENSITY_2025} stroke="hsl(174 62% 47%)" strokeDasharray="5 5" label={{ value: 'Target', fill: 'hsl(174 62% 47%)', fontSize: 11 }} />
            <Bar dataKey="baseline" name="Baseline" radius={[4, 4, 0, 0]} fill="hsl(215 15% 55%)" />
            <Bar dataKey="comparison" name="Comparison" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.compliant ? 'hsl(152 60% 45%)' : 'hsl(0 72% 51%)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border shadow-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-secondary">
              <th className="px-4 py-3 text-left font-semibold text-secondary-foreground">Route</th>
              <th className="px-4 py-3 text-right font-semibold text-secondary-foreground">Baseline GHG</th>
              <th className="px-4 py-3 text-right font-semibold text-secondary-foreground">Comparison GHG</th>
              <th className="px-4 py-3 text-right font-semibold text-secondary-foreground">% Difference</th>
              <th className="px-4 py-3 text-center font-semibold text-secondary-foreground">Compliant</th>
            </tr>
          </thead>
          <tbody>
            {data.map(d => (
              <tr key={d.routeId} className="border-t border-border bg-card">
                <td className="px-4 py-3 font-mono text-primary">{d.routeId}</td>
                <td className="px-4 py-3 text-right font-mono text-card-foreground">{d.baselineGhgIntensity.toFixed(1)}</td>
                <td className="px-4 py-3 text-right font-mono text-card-foreground">{d.comparisonGhgIntensity.toFixed(1)}</td>
                <td className={`px-4 py-3 text-right font-mono ${d.percentDiff > 0 ? 'text-destructive' : 'text-success'}`}>
                  {d.percentDiff > 0 ? '+' : ''}{d.percentDiff.toFixed(2)}%
                </td>
                <td className="px-4 py-3 text-center">
                  {d.compliant ? (
                    <CheckCircle2 className="inline h-5 w-5 text-success" />
                  ) : (
                    <XCircle className="inline h-5 w-5 text-destructive" />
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
