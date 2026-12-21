import type {Emperor,Biography} from './history.ts'
import {tickOf} from './centuries.ts'
export function lifeNodes(ruler:Emperor,spans:Emperor[],records:Biography[]){
 const nodes=new Map<number,Set<string>>()
 function add(year:number|undefined,label:string){
  if(!year)return
  if(!nodes.has(year))nodes.set(year,new Set())
  nodes.get(year)!.add(label)
 }
 add(ruler.birthYear,ruler.raw.alternateBirth?'出生（一说）':'出生')
 for(const [i,r] of spans.entries()){
  if(r.raw.attested)continue
  add(r.year,i?'复位':'即位')
  if(r.endYear!==ruler.deathYear)add(r.endYear,'在位结束')
 }
 for(const b of records)if(b.personId===ruler.id&&b.title)add(b.year,b.title)
 add(ruler.deathYear,ruler.raw.alternateDeath?'去世（一说）':'去世')
 return [...nodes].sort(([a],[b])=>a-b).map(([year,events])=>{
  const age=ruler.birthYear&&!ruler.raw.alternateBirth?tickOf(year)-tickOf(ruler.birthYear):undefined
  const reign=spans.some(r=>r.year!<=year&&r.endYear!>=year)
  const phase=ruler.raw.attested?'见载':reign?'在位':year<spans[0].year!?'即位前':year>spans.at(-1)!.endYear!?'离位后':'两次在位之间'
  return {year,phase,age,events:[...events]}
 })
}
