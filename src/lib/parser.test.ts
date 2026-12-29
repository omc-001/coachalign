import { describe, expect, it } from 'vitest';
import { parsePassengers } from './parser';
const berths=(s:string)=>parsePassengers(s).passengers.map(p=>p.currentBerth);
describe('ticket text parsing',()=>{
 it('reads bare berth numbers',()=>expect(berths('9 12 35 62')).toEqual([9,12,35,62]));
 it('handles dashed coach labels',()=>expect(berths('S-4 9, S-4 12')).toEqual([9,12]));
 it('strips ticket metadata and dates',()=>expect(berths('PNR:4521234567, TRN:12301, DOJ:29-12-26, S4, 9, 12, 35')).toEqual([9,12,35]));
 it('does not treat lone B as a coach',()=>expect(berths('Rahul B 12, Neha 14')).toEqual([12,14]));
 it('chooses the primary coach and warns about the other',()=>{const r=parsePassengers('S4 9, S5 12, S4 14');expect(r.passengers.map(p=>p.currentBerth)).toEqual([9,14]);expect(r.warnings.join(' ')).toContain('Left out: S5 12')});
 it('warns for duplicate and invalid berths',()=>{const r=parsePassengers('papa 9, mummy 9, me 85');expect(r.passengers.map(p=>p.currentBerth)).toEqual([9]);expect(r.warnings).toHaveLength(2)});
 it('keeps a lower berth need',()=>{const p=parsePassengers('Papa S4 9 needs a lower berth').passengers[0]!;expect(p.name).toBe('Papa');expect(p.needsLower).toBe(true)});
 it('returns no passengers for unrelated text',()=>expect(berths('hello')).toEqual([]));
});
