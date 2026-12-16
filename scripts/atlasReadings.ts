import {readFileSync} from 'node:fs'
import type {Emperor} from '../src/history.ts'
import {dateText} from '../src/centuries.ts'

type Reading={id:string,alias?:string,source:string,reign:string,eras:string[],bio:string,birth?:number,death?:number}
export function applyAtlasReadings(roster:Emperor[]){
 const path='data/local/atlas-readings.json'
 const records:Record<string,Reading>=JSON.parse(readFileSync(path,'utf8'))
 for(const [name,entry] of Object.entries(records)){
  const r=roster.find(p=>p.id===entry.id)
  if(!r||r.name!==name||!entry.bio)throw Error('人物档案未匹配 '+name)
  const url='https://atlas.dezhonger.com/china/'+entry.source+'/'
  const title='历史图志 · '+r.polityName+'君主登记册'
  const source={title,url}
  const base=[...new Set([r.year,r.endYear])].map(dateText).join('–')
  const difference=base===entry.reign?'':'在位纪年异说：本站取 '+base+' 年，《历史图志》列 '+entry.reign+' 年。'
  if(entry.birth&&r.birthYear&&r.birthYear!==entry.birth){
   r.raw.alternateBirth=entry.birth
   r.raw.alternateSource=url
  }
  if(entry.death&&r.deathYear&&r.deathYear!==entry.death)r.raw.alternateDeath=entry.death
  r.birthYear??=entry.birth
  r.deathYear??=entry.death
  const notes=[r.raw.lifeNote,entry.alias?'登记册姓名为'+entry.alias+'。':'',difference]
  if(!r.raw.lifeSource&&Array.isArray(r.raw.references)&&r.raw.references[0]){
   const first=r.raw.references[0]
   if(r.raw.alternateBirth||r.raw.alternateDeath)notes.push('原有生卒依据见'+first.title+'。')
  }
  Object.assign(r.raw,{chronology:false,eraName:entry.eras,bio:entry.bio,intro:entry.bio,profileOrigin:path+'#/'+name,
   references:[...(Array.isArray(r.raw.references)?r.raw.references:[]),source],
   introNote:'生卒、年号与在位纪年参校《历史图志》君主登记册。'+difference,
   lifeNote:notes.filter(Boolean).join(' '),lifeSource:r.raw.lifeSource??url,lifeTitle:r.raw.lifeTitle??title,
   lifeRecords:[...(Array.isArray(r.raw.lifeRecords)?r.raw.lifeRecords:[]),
    title+' · '+(entry.alias??name)+' · '+dateText(entry.birth)+' 至 '+dateText(entry.death)]})
 }
}
