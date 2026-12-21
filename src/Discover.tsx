import {earliestYear} from './range.ts'
import type {Emperor,Entity} from './history.ts'
import {allReigns,dateText,rulerTitle,tickOf} from './centuries.ts'

type Props={roster:Emperor[],events:Entity[],cases:Entity[],read:(row:Entity)=>void,jump:(year:number,id?:string)=>void,year:number}
export function Discover({roster,events,cases,read,jump,year}:Props){
 const reigns=allReigns(roster)
 const spans=new Map<string,number>()
 for(const r of reigns)spans.set(r.id,(spans.get(r.id)??0)+tickOf(r.endYear)-tickOf(r.year))
 const known=roster.filter(r=>!r.approx&&r.birthYear&&!r.raw.alternateBirth&&r.year&&r.birthYear<=r.year)
 const ranks:[string,Emperor[],(r:Emperor)=>number,number][]=[
  ['在位年差最长',roster.filter(r=>!r.approx&&!r.raw.attested),r=>spans.get(r.id)??0,-1],
  ['即位年差最小',known,r=>tickOf(r.year!)-tickOf(r.birthYear!),1],
  ['生卒年差最长',known.filter(r=>r.deathYear&&!r.raw.alternateDeath),r=>tickOf(r.deathYear!)-tickOf(r.birthYear!),-1]
 ]
 const choices=[...new Set(events.flatMap(e=>e.year&&e.year!==year&&e.year>=earliestYear&&e.year<=1912?[e.year]:[]))]
 const groups=new Map<string,typeof reigns>()
 for(const r of reigns)if(r.polityId){
  const rows=groups.get(r.polityId)??[]
  rows.push(r);groups.set(r.polityId,rows)
 }
 return <section className="discover">
 <h3>探索发现</h3>
 <button className="wander" disabled={!choices.length} onClick={()=>jump(choices[Math.floor(Math.random()*choices.length)])}>随机穿越　↗<small>从另 {choices.length} 个有事件记录的年份中选取</small></button>
 <details><summary>帝王之最</summary>
 <small>仅比较已收录记录。按起止年份相减，复位分段相加，非实际周岁或精确任期。生卒有异说者不参与相应排名。</small>
 {ranks.map(([title,rows,measure,order])=><section key={title}><h4>{title}</h4>
 {[...rows].sort((a,b)=>order*(measure(a)-measure(b))).slice(0,5).map(r=><button key={r.id} className="entry" onClick={()=>read(r)}>{rulerTitle(r)} · {r.name}　{measure(r)} 年 ›</button>)}</section>)}
 </details>
 <details><summary>王朝兴替 · 首末在位记录</summary>
 {[...groups].map(([id,rows])=>{
  const first=rows[0],last=rows.at(-1)!
  return <div className="bookends" key={id}><strong>{first.polityName??rulerTitle(first)}</strong>
  <button onClick={()=>jump(first.year,first.id)}>{dateText(first.year)} · {first.name}</button>
  <button onClick={()=>jump(last.endYear,last.id)}>{dateText(last.endYear)} · {last.name}</button></div>
 })}</details>
 <details><summary>人物相遇 · 同场事件</summary>
 <small>按事件参与者索引，共同参与不代表当面相见。</small>
 {events.filter(e=>Array.isArray(e.raw.participants)&&e.raw.participants.length>=2).sort((a,b)=>a.year!-b.year!).map(e=><button key={e.id} className="entry" onClick={()=>read(e)}>{dateText(e.year)} · {e.title}　{(e.raw.participants as string[]).slice(0,3).join('、')} ›</button>)}
 </details>
 <details><summary>千古疑案 · {cases.length}</summary>{cases.map(c=><button className="entry" key={c.id} onClick={()=>read(c)}>{c.title} ›</button>)}</details>
 </section>
}
