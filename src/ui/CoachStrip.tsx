import type { CSSProperties } from 'react';
import type { ParsedPassenger } from '../lib/parser';
import type { Plan } from '../lib/solver';
export function CoachStrip({people,plan,aligned,maxBerths,blocked}:{people:ParsedPassenger[];plan:Plan;aligned:boolean;maxBerths:number;blocked:Set<number>}) {
 const rows=maxBerths/8;
 const style=(n:number):CSSProperties=>{const col=(n-1)%8,row=Math.floor((n-1)/8);return {left:`calc(36px + (100% - 46px) * ${col} / 8 + ${col>=6?10:0}px)`,width:'calc((100% - 46px) / 8 - 2px)',top:`${row*34}px`,height:'32px'}};
 return <section className="coach-strip"><h2>{people.length} {people.length===1?'person':'people'}, {aligned&&plan.bay?`1 bay. ${plan.asks.length} ${plan.asks.length===1?'ask':'asks'}.`:`${new Set(people.map(p=>Math.ceil(p.currentBerth/8))).size} ${new Set(people.map(p=>Math.ceil(p.currentBerth/8))).size===1?'bay':'bays'}`}</h2><div className="strip-rows" style={{height:`${rows*34}px`}}>
 {Array.from({length:rows},(_,r)=><div key={`bay-${r}`} className={`strip-background ${aligned&&plan.bay===r+1?'strip-target':''}`} style={{top:`${r*34}px`}}><b>{String(r+1).padStart(2,'0')}</b></div>)}
 {Array.from({length:maxBerths},(_,i)=>i+1).map(n=><span key={`seat-${n}`} className={`strip-berth ${blocked.has(n)?'strip-refused':''}`} style={style(n)}>{n}{blocked.has(n)&&<i>×</i>}</span>)}
 {people.map(p=>{const n=aligned?(plan.assignments[p.id]??p.currentBerth):p.currentBerth;return <span key={p.id} className="strip-token" style={style(n)}><b>{p.name.split(/\s+/)[0]}</b><small>{n}</small></span>})}</div></section>;
}
