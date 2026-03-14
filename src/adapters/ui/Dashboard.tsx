import { useState } from 'react';
import { RoutesTab } from './RoutesTab';
import { CompareTab } from './CompareTab';
import { BankingTab } from './BankingTab';
import { PoolingTab } from './PoolingTab';
import { Ship, BarChart3, Landmark, Users } from 'lucide-react';

const TABS = [
  { id: 'routes', label: 'Routes', icon: Ship },
  { id: 'compare', label: 'Compare', icon: BarChart3 },
  { id: 'banking', label: 'Banking', icon: Landmark },
  { id: 'pooling', label: 'Pooling', icon: Users },
] as const;

type TabId = typeof TABS[number]['id'];

export function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabId>('routes');

  return (
    <div className="min-h-screen bg-background bg-gradient-glow">
      {/* Header */}
      <header className="border-b border-border px-6 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-primary">
              <Ship className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">FuelEU Maritime</h1>
              <p className="text-xs text-muted-foreground">Compliance Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse-glow" />
            <span className="text-xs text-muted-foreground">System Online</span>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="border-b border-border px-6">
        <div className="container mx-auto flex gap-1">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all relative ${
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-primary rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Content */}
      <main className="container mx-auto p-6 animate-fade-in" key={activeTab}>
        {activeTab === 'routes' && <RoutesTab />}
        {activeTab === 'compare' && <CompareTab />}
        {activeTab === 'banking' && <BankingTab />}
        {activeTab === 'pooling' && <PoolingTab />}
      </main>
    </div>
  );
}
