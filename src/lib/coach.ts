export type CoachLayout = 'SL_72' | 'SL_80' | '3A_72';
export type BerthType = 'LB' | 'MB' | 'UB' | 'SL' | 'SU';
export const layoutInfo: Record<CoachLayout, { label: string; maxBerths: number; coachClass: 'SL' | '3A' }> = {
  SL_72: { label: 'SL 72', maxBerths: 72, coachClass: 'SL' }, SL_80: { label: 'SL 80 LHB', maxBerths: 80, coachClass: 'SL' }, '3A_72': { label: '3A 72', maxBerths: 72, coachClass: '3A' },
};
const types: BerthType[] = ['LB', 'MB', 'UB', 'LB', 'MB', 'UB', 'SL', 'SU'];
export function berthType(n: number): BerthType { if (!Number.isInteger(n) || n < 1) throw new RangeError('Berth number must be a positive integer'); return types[(n - 1) % 8]!; }
export function berthPosition(n: number) { return { bay: Math.ceil(n / 8), pos: ((n - 1) % 8) + 1, type: berthType(n), area: n % 8 === 7 || n % 8 === 0 ? 'side' as const : 'main' as const }; }
export const comfort: Record<BerthType, number> = { LB: 4, SL: 3, UB: 2, SU: 2, MB: 1 };
