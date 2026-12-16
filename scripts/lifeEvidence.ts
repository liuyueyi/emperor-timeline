import {readFileSync} from 'node:fs'
import type {Biography,Emperor} from '../src/history.ts'

type Evidence={birth?:number,death?:number,birthBio?:string,bio?:string,ref?:string,note?:string,evidence?:string,alternateDeath?:number}

// Each entry identifies reviewed evidence. Never infer a death from reign end.
export function applyLifeEvidence(roster:Emperor[],bios:Biography[]){
 const entries:Record<string,Evidence>=JSON.parse(readFileSync('data/local/life-evidence.json','utf8'))
 const index=new Map(bios.map(b=>[b.id,b]))
 for(const [id,x] of Object.entries(entries)){
  const e=roster.find(p=>p.id===id)
  if(!e)throw Error('生卒依据找不到人物 '+id)
  const notes:string[]=[]
  function record(key:string){
   const b=index.get(key)
   if(!b||b.personId!==id||!b.year||b.approx||b.endYear&&!(x.bio===key&&b.description?.includes(String(x.death))))throw Error('生卒依据需复核 '+key)
   notes.push(b.title+' · '+b.origin)
   return b
  }
  if(x.birthBio)e.birthYear??=record(x.birthBio).year
  if(x.bio){
   const b=record(x.bio)
   if(b.year!==x.death&&!b.description?.includes(String(x.death)))throw Error('卒年缺少依据 '+id)
  }
  if(x.evidence){
   if(!String(e.raw.intro).includes(x.evidence)||!x.evidence.startsWith(x.death+' 年'))throw Error('政权小传变更 '+id)
   notes.push(e.origin.replace(/kings\/\d+$/,'bios/'+e.name)+' · '+x.evidence)
  }
  if(x.death&&!x.bio&&!x.evidence&&!x.ref)throw Error('卒年来源缺失 '+id)
  e.birthYear??=x.birth
  e.deathYear??=x.death
  Object.assign(e.raw,{lifeNote:x.note,lifeRecords:notes,alternateDeath:x.alternateDeath})
  if(x.ref)Object.assign(e.raw,{lifeSource:'https://zh.wikipedia.org/wiki/'+x.ref,lifeTitle:x.ref})
 }
 const han=roster.find(p=>p.id==='person:xihan-emp-gaozu')
 const king=roster.find(p=>p.id==='person:polity:hanwang:-206:刘邦')
 if(han&&king){
  king.birthYear=han.birthYear
  king.deathYear=han.deathYear
  king.raw.lifeRecords=han.raw.lifeRecords
 }
}
