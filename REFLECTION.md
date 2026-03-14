# Reflection

## What I Learned Using AI Agents

Working with Lovable's AI agent for this FuelEU Maritime project demonstrated how domain-specific regulation software benefits enormously from AI-assisted development. The agent could rapidly scaffold a hexagonal architecture pattern that would have taken significant manual effort to set up consistently.

The most valuable aspect was the agent's ability to maintain architectural consistency across many files — ensuring that port interfaces, service implementations, and mock repositories all aligned correctly. This is precisely where manual coding often introduces subtle inconsistencies.

## Efficiency Gains vs Manual Coding

The biggest time savings came from:
1. **Boilerplate generation** (~60% faster) — Entity types, repository interfaces, and service classes follow predictable patterns that AI generates accurately.
2. **Design system setup** (~70% faster) — CSS custom properties, Tailwind configuration, and consistent component styling across the entire app.
3. **Chart integration** — Recharts configuration with proper theming took minutes instead of the usual trial-and-error approach.

Where AI was less efficient: domain-specific business logic (pool allocation algorithm, banking validation) required careful manual review to ensure compliance with Articles 20-21.

## Improvements I'd Make Next Time

1. **Add a proper state management layer** — The current mock repositories use module-level state. A Zustand or Redux store would provide better reactivity and debugging.
2. **Integration tests** — While the architecture supports testability (ports are easily mockable), I would prioritize writing Vitest tests for each use case.
3. **Real backend** — Replace mock adapters with actual API clients pointing to a Node.js/PostgreSQL backend, demonstrating the hexagonal architecture's adaptability.
4. **More granular AI prompts** — Breaking the task into smaller, more specific prompts would yield more precise outputs requiring less correction.
