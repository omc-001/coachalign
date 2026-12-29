import type { CoachLayout } from './coach';
export interface ParsedPassenger { id: string; name: string; currentBerth: number; needsLower: boolean }
export interface ParseResult { passengers: ParsedPassenger[]; layout: CoachLayout; coach: string | null; warnings: string[]; note: string | null }
const titleCase = (s: string) => s.trim().replace(/\b\w/g, c => c.toUpperCase());
export function parsePassengers(input: string, fallback: CoachLayout = 'SL_72'): ParseResult {
  const warnings: string[] = []; const coachMatches = [...input.matchAll(/\b([SBMA])\s*[-/]?\s*(\d{1,2})?\b/gi)];
  const uniqueCoaches = [...new Set(coachMatches.map(m => `${m[1]!.toUpperCase()}${m[2] ?? ''}`))];
  if (uniqueCoaches.length > 1) warnings.push('Multiple coaches found — optimizing for the primary coach only.');
  const coach = uniqueCoaches[0] ?? null; let layout = fallback;
  if (coach?.startsWith('S')) layout = 'SL_72'; else if (coach?.startsWith('B')) layout = '3A_72';
  else if (coach && /^[MA]/.test(coach)) warnings.push(`Coach ${coach} isn't supported yet — CoachAlign currently supports Sleeper (S) and 3AC (B) coaches.`);
  const segments = input.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean); const passengers: ParsedPassenger[] = []; const seen = new Set<number>();
  for (const segment of segments) {
    // Strip the coach designator before reading berth numbers: in "S4 9",
    // the 4 is a coach number, not a berth.
    const berthText = segment.replace(/\b[SBMA]\s*\d{1,2}(?=[\s/:,-]|$)/gi, ' ');
    const numberMatches = [...berthText.matchAll(/(?:^|[^\d])(\d{1,2})(?=$|[^\d])/g)];
    let n: number | undefined;
    for (const m of numberMatches) { const value = Number(m[1]); if (value >= 1 && value <= 80) { n = value; break; } }
    if (n === undefined || seen.has(n)) continue; seen.add(n);
    const name = titleCase(segment.replace(/\b[SBMA]\s*[-/]?\s*\d{0,2}\b/gi, '').replace(/\d{1,2}\s*(?:\/\s*(?:LB|MB|UB|SL|SU))?/gi, '').replace(/\bneeds?\s*lower\b/gi, '').replace(/[^a-zA-Z ]/g, ' ')) || `Passenger ${passengers.length + 1}`;
    passengers.push({ id: `p${passengers.length + 1}`, name, currentBerth: n, needsLower: /needs?\s*lower/i.test(segment) });
  }
  if (passengers.some(p => p.currentBerth > 72) && layout === 'SL_72') layout = 'SL_80';
  const note = passengers.length > 6 ? 'Showing the first 6 passengers to keep the plan manageable.' : null;
  return { passengers: passengers.slice(0, 6), layout, coach, warnings, note };
}
