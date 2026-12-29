import type { CoachLayout } from './coach';
export interface ParsedPassenger { id: string; name: string; currentBerth: number; needsLower: boolean }
export interface ParseResult { passengers: ParsedPassenger[]; layout: CoachLayout; coach: string | null; warnings: string[]; note: string | null }

// A coach needs its number attached: S4, S-4, B2. A lone letter is not a coach.
const COACH = /\b(HA|H|A|B|M|S)-?(\d{1,2})(?!\d)/gi;
const NOISE = [
  /\b(PNR|TRN|DOJ)\b\s*(NO\.?)?\s*[:#-]\s*[\w./-]*/gi,
  /\b\d{1,2}[-/.]\d{1,2}[-/.](20)?2\d\b/g,
  /\b\d{1,2}:\d{2}\b/g,
  /\bage\s*:?\s*\d{1,3}\b|\b\d{1,3}\s*(yrs?|years?)\b/gi,
  /\b\d+\s*(pax|passengers?|people|adults?|tickets?|seats)\b/gi,
  /\d{3,}/g,
];
const FILLER = /\b(coach|berth|seat|no|number|needs?|wants?|lower|only|please|senior|a|an|the|and|is|in|at|has|cnf|rac|wl|lb|mb|ub|sl|su)\b/gi;
const LOWER = /\b(needs?|wants?)\b[^,;\n]{0,15}\blower\b|\blower\s+(only|needed|please)\b|\(\s*lower\s*\)|\bsenior\b/i;
const cleanName = (s: string) => s.replace(/['’]s\b/gi, '').replace(FILLER, ' ').replace(/[^\p{L}\p{M} ]/gu, ' ').replace(/\s+/g, ' ').trim().replace(/(^| )\p{L}/gu, c => c.toUpperCase());

export function parsePassengers(input: string, fallback: CoachLayout = 'SL_72'): ParseResult {
  const found: { name: string; berth: number; lower: boolean; coach: string | null }[] = [];
  let current: string | null = null; let mixedLine = false;
  for (const raw of input.split(/[\n,;]+/)) {
    let segment = raw;
    const coaches = [...segment.matchAll(COACH)].map(m => `${m[1]!.toUpperCase()}${m[2]}`);
    if (coaches.length) current = coaches[0]!;
    if (new Set(coaches).size > 1) mixedLine = true;
    segment = segment.replace(COACH, ' ');
    for (const rx of NOISE) segment = segment.replace(rx, ' ');
    const parts = segment.split(/(?<!\d)(\d{1,2})(?!\d)/);
    for (let i = 1; i < parts.length; i += 2) {
      const before = parts[i - 1] ?? '', after = parts[i + 1] ?? '';
      const name = cleanName(before) || (i + 2 >= parts.length ? cleanName(after) : '');
      found.push({ name, berth: Number(parts[i]), lower: LOWER.test(after) || (i === 1 && LOWER.test(before)), coach: current });
    }
  }
  const warnings: string[] = mixedLine ? ['Two coaches on one line — put each coach on its own line.'] : [];
  const unsupported = found.find(f => f.coach && !/^[SB]\d/.test(f.coach))?.coach;
  if (unsupported) return { passengers: [], layout: fallback, coach: unsupported, note: null, warnings: [`Coach ${unsupported} isn't supported yet — CoachAlign currently supports Sleeper (S) and 3AC (B) coaches.`] };
  const counts = new Map<string, number>();
  for (const f of found) if (f.coach) counts.set(f.coach, (counts.get(f.coach) ?? 0) + 1);
  const coach = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const outside = found.filter(f => f.coach && f.coach !== coach);
  if (outside.length) warnings.push(`Multiple coaches found — planning ${coach} only. Left out: ${outside.map(f => `${f.coach} ${f.berth}`).join(', ')}.`);
  let layout: CoachLayout = coach?.startsWith('B') ? '3A_72' : coach?.startsWith('S') ? (fallback === 'SL_80' ? 'SL_80' : 'SL_72') : fallback;
  const max = layout === '3A_72' ? 72 : 80; const seen = new Set<number>(); const passengers: ParsedPassenger[] = [];
  for (const f of found) {
    if (f.coach && f.coach !== coach) continue;
    if (f.berth < 1 || f.berth > max) { warnings.push(`Berth ${f.berth} doesn't exist in this coach — skipped.`); continue; }
    if (seen.has(f.berth)) { warnings.push(`Berth ${f.berth} appears twice — added once.`); continue; }
    seen.add(f.berth); passengers.push({ id: `p${passengers.length + 1}`, name: f.name || `Passenger ${passengers.length + 1}`, currentBerth: f.berth, needsLower: f.lower });
  }
  if (layout === 'SL_72' && passengers.some(p => p.currentBerth > 72)) layout = 'SL_80';
  return { passengers: passengers.slice(0, 6), layout, coach, warnings, note: passengers.length > 6 ? 'Showing the first 6 passengers to keep the plan manageable.' : null };
}
