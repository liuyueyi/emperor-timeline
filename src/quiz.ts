import type {Emperor,Entity} from './history.ts'
import {allReigns,dateText,rulerTitle} from './centuries.ts'

// Curate discrete events. Avoid spans such as entire reigns and wars.
const pool={
 tang:['hulao','mie-dongtujue','gaochang','mie-xitujue','mie-gaogouli','daluosi','anshi-baofa','suiyang','shoufu','anshi-pingding','jingyuan','caizhou','ganlu','huangchao-changan'],
 ming:['feichu-chengxiang','lanyu-an','jinyiwei','qian-du','yingzhou-dajie','gengxu','longqing-heyi','tingji-an','sheli-xichang','taizhou','saerhu','ningyuan','longchang','renyin','zhenggong','caoshi'],
 qing:['1689','1793','1839','1842','1860','1898']
}
export function questionBank(roster:Emperor[],events:Entity[]){
 const reigns=allReigns(roster)
 return Object.entries(pool).flatMap(([scope,ids])=>ids.flatMap(key=>{
  const event=events.find(e=>e.id==='event:'+scope+(scope==='qing'?'-ev-':'-event-')+key)
  if(!event?.year||!event.title||event.approx||!event.description)return []
  const year=event.year
  const active=reigns.filter(r=>r.scope===scope&&r.year<=year&&r.endYear>=year)
  if(active.length!==1||active[0].approx)return []
  return [{event,year,ruler:active[0]}]
 }))
}
export type Bank=ReturnType<typeof questionBank>
export const personLabel=(r:Emperor)=>rulerTitle(r)+' · '+r.name
export function questions(bank:Bank,day:number){
 let state=day
 function shuffle<T>(items:T[]){
  const copy=items.slice()
  for(let i=copy.length-1;i>0;i--){
   state=(Math.imul(1664525,state)+1013904223)>>>0
   const j=Math.floor((state/4294967296)*(i+1))
   ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
 }
 const order=shuffle(['tang','ming','qing'])
 const selected:Bank=[]
 for(let i=0;i<5;i++){
  const candidates=bank.filter(q=>q.event.scope===order[i%3]&&!selected.includes(q))
  const pick=shuffle(candidates)[0]
  if(pick)selected.push(pick)
 }
 return selected.map((q,i)=>{
  const who=i%2===0
  const label=(v:Bank[number])=>who?personLabel(v.ruler):dateText(v.year)+' 年'
  const answer=label(q)
  const others=[...new Set(bank.filter(v=>v.event.scope===q.event.scope).map(label))].filter(a=>a!==answer)
  const choices=shuffle([answer,...shuffle(others).slice(0,3)])
  const prompt=who?dateText(q.year)+' 年，「'+q.event.title+'」发生时，谁在位？':'「'+q.event.title+'」发生在哪一年？'
  return {...q,prompt,choices,answer}
 })
}

export function quizDay(hash:string,fallback:number){
 const date=/^#quiz-(\d{4}-\d{2}-\d{2})$/.exec(hash)?.[1]
 if(!date)return fallback
 const t=Date.parse(date)
 return Number.isFinite(t)&&new Date(t).toISOString().startsWith(date)?t/86400000:fallback
}
export const quizDate=(day:number)=>new Date(day*86400000).toISOString().slice(0,10)
