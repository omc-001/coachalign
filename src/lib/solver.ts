import { berthType, comfort, layoutInfo, type BerthType, type CoachLayout } from './coach';
import type { ParsedPassenger } from './parser';

export type AskKind = 'Sweet Deal' | 'Fair Trade' | 'Tough Ask';
export interface Ask { offeredBerth: number; targetBerth: number; delta: number; cost: number; kind: AskKind; reason: string }
export interface Plan { bay: number | null; berths: number[]; assignments: Record<string, number>; asks: Ask[]; totalCost: number; empty: boolean; internalSwaps: boolean }
export interface SolveInput { passengers: ParsedPassenger[]; layout: CoachLayout; blockedBerths?: Set<number>; lockedBay?: number | null }

const reasonFor = (offered: BerthType, target: BerthType, delta: number): string => {
  if (delta > 0) return `Upgrade for them — they trade ${target} for your ${offered}.`;
  if (delta === 0 && offered === target) return `Exact same berth type (${offered} ⇄ ${target}) — zero downgrade.`;
  if (delta === 0) return `Similar comfort level (${offered} ⇄ ${target}).`;
  return `Tougher ask — they give up ${target} for ${offered}. Ask politely or tap 'They said No' for Plan B.`;
};
function makeAsk(offeredBerth: number, targetBerth: number): Ask {
  const offered = berthType(offeredBerth), target = berthType(targetBerth);
  const delta = comfort[offered] - comfort[target];
  return { offeredBerth, targetBerth, delta, cost: delta > 0 ? 1 : delta === 0 ? 2 : 5 + Math.abs(delta), kind: delta > 0 ? 'Sweet Deal' : delta === 0 ? 'Fair Trade' : 'Tough Ask', reason: reasonFor(offered, target, delta) };
}
function combinations(values: number[], count: number): number[][] {
  const result: number[][] = [];
  function visit(at: number, chosen: number[]) {
    if (chosen.length === count) { result.push(chosen); return; }
    for (let i = at; i <= values.length - (count - chosen.length); i++) visit(i + 1, [...chosen, values[i]!]);
  }
  visit(0, []);
  return result;
}
function match(offered: number[], targets: number[]): Ask[] {
  if (!offered.length) return [];
  let best: Ask[] | null = null;
  let bestCost = Infinity;
  function visit(index: number, left: number[], pairs: Ask[]) {
    if (index === offered.length) {
      const sorted = [...pairs].sort((a, b) => a.offeredBerth - b.offeredBerth || a.targetBerth - b.targetBerth);
      const cost = sorted.reduce((sum, ask) => sum + ask.cost, 0);
      const signature = sorted.map(a => `${String(a.offeredBerth).padStart(2, '0')}-${String(a.targetBerth).padStart(2, '0')}`).join(',');
      const bestSignature = best?.map(a => `${String(a.offeredBerth).padStart(2, '0')}-${String(a.targetBerth).padStart(2, '0')}`).join(',') ?? '';
      if (cost < bestCost || (cost === bestCost && signature < bestSignature)) { best = sorted; bestCost = cost; }
      return;
    }
    left.forEach((target, i) => visit(index + 1, left.filter((_, j) => j !== i), [...pairs, makeAsk(offered[index]!, target)]));
  }
  visit(0, targets, []);
  return best ?? [];
}
const askOrder: Record<AskKind, number> = { 'Sweet Deal': 0, 'Fair Trade': 1, 'Tough Ask': 2 };
const sideCount = (berths: number[]) => berths.filter(n => n % 8 === 7 || n % 8 === 0).length;
function compareBerths(a: number[], b: number[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i]! - b[i]!;
  return a.length - b.length;
}

export function solve({ passengers, layout, blockedBerths = new Set(), lockedBay = null }: SolveInput): Plan {
  const maxBerths = layoutInfo[layout].maxBerths;
  const family = new Set(passengers.map(p => p.currentBerth));
  const lowerCount = passengers.filter(p => p.needsLower).length;
  const bays = lockedBay ? [lockedBay] : Array.from({ length: maxBerths / 8 }, (_, i) => i + 1);
  const plans: Plan[] = [];
  for (const bay of bays) {
    const available = Array.from({ length: 8 }, (_, i) => (bay - 1) * 8 + i + 1).filter(n => n <= maxBerths && !blockedBerths.has(n));
    for (const set of combinations(available, passengers.length)) {
      if (set.filter(n => ['LB', 'SL'].includes(berthType(n))).length < lowerCount) continue;
      const targets = set.filter(n => !family.has(n));
      const offered = [...family].filter(n => !set.includes(n)).sort((a, b) => a - b);
      const asks = match(offered, targets).sort((a, b) => askOrder[a.kind] - askOrder[b.kind] || a.targetBerth - b.targetBerth);
      const assignments: Record<string, number> = {};
      passengers.filter(p => set.includes(p.currentBerth)).forEach(p => { assignments[p.id] = p.currentBerth; });
      const remaining = set.filter(n => !Object.values(assignments).includes(n));
      for (const p of passengers.filter(p => assignments[p.id] === undefined)) {
        let index = p.needsLower ? remaining.findIndex(n => ['LB', 'SL'].includes(berthType(n))) : 0;
        if (index < 0) index = 0;
        assignments[p.id] = remaining.splice(index, 1)[0]!;
      }
      plans.push({ bay, berths: set, assignments, asks, totalCost: asks.reduce((sum, ask) => sum + ask.cost, 0), empty: false, internalSwaps: false });
    }
  }
  plans.sort((a, b) => a.asks.length - b.asks.length || a.totalCost - b.totalCost || sideCount(a.berths) - sideCount(b.berths) || compareBerths(a.berths, b.berths));
  return plans[0] ?? { bay: null, berths: [], assignments: {}, asks: [], totalCost: 0, empty: true, internalSwaps: false };
}
