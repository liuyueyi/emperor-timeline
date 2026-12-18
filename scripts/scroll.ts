import {applyAtlasReadings} from './atlasReadings.ts'
import {addAuthors} from './authors.ts'
import {addTangWorld} from './tangWorld.ts'
import {applyLifeEvidence} from './lifeEvidence.ts'
import {projectPolities} from './polities.ts'
import {supplementTang} from '../src/tang.ts'
import {generate,schedule} from './questionBank.ts'
import {reviewHistory} from './historyReview.ts'
import type {Emperor,Biography,HistoricalEvent} from '../src/history.ts'
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import type {Entity} from '../src/history.ts'
const data:Record<string,unknown[]>={}
for(const key of ['emperors','biographies','events','cases','markers','people','routes']){
 const rows:Entity[]=JSON.parse(readFileSync('data/normalized/'+key+'.json','utf8'))
 data[key]=rows.filter(x=>!['xia','shang','zhou'].includes(x.scope)).map(x=>({...x,raw:{
  bio:x.raw.bio,era:x.raw.era,feats:x.raw.feats,
  funFacts:x.raw.funFacts,impact:x.raw.impact,majorEvents:Array.isArray(x.raw.majorEvents)?x.raw.majorEvents.map(event=>typeof event==='string'?event:event?.name).filter(name=>typeof name==='string'):[],
  eventDetails:Array.isArray(x.raw.majorEvents)?x.raw.majorEvents.filter(event=>typeof event?.name==='string'):[],controversies:x.raw.controversies,eraName:x.raw.eraName,intro:x.raw.intro,narrative:x.raw.narrative,source:x.raw.source,
  sources:x.raw.sources,openQuestions:x.raw.openQuestions,people:x.raw.people,
  participants:x.raw.participants,place:x.raw.place,points:x.raw.points
 }}))
}
const notesPath='data/local/people-notes.json'
const notes=JSON.parse(readFileSync(notesPath,'utf8'))
for(const person of data.people as Entity[]){
 const note=notes[person.id]
 if(!note||person.raw.bio)continue
 Object.assign(person.raw,{bio:note.bio,references:[{title:note.title,url:note.url}],profileOrigin:notesPath+'#/'+person.id})
}
addTangWorld(data.people as import('../src/history.ts').Person[])

addAuthors(data.people as import('../src/history.ts').Person[])
data.dynasties=JSON.parse(readFileSync('data/normalized/dynasties.json','utf8'))
data.roster=[...data.emperors]
data.emperors=data.roster.filter(e=>(e as Entity).scope==='tang')
const extra=supplementTang(data.emperors as Emperor[],JSON.parse(readFileSync('data/local/tang-reigns.json','utf8')))
const profiles=JSON.parse(readFileSync('data/local/tang-profiles.json','utf8'))
const eras=JSON.parse(readFileSync('data/local/tang-eras.json','utf8'))
data.eras=eras.records
data.eraSources=[{title:eras.title,url:eras.url}]
for(const e of extra){
 const key=e.id.slice('person:local-tang-'.length)
 const {intro,description,people,history,reading,majorEvents,title,url}=profiles[key]
 const origin='data/local/tang-profiles.json#/'+key
 const references=[{title,url},...e.raw.references as object[],...data.eraSources]
 e.description=description
 e.sourceIds.push('local:profile:'+key)
 Object.assign(e.raw,{intro,reading,people,references,profileOrigin:origin,
  eraName:key==='ai'?['天祐']:eras.records.filter((r:{focus:string})=>r.focus===e.name).map((r:{name:string})=>r.name),
  majorEvents})
 history.forEach(([year,title,note]:[number,string,string?],i:number)=>{
  if(!note||!title||!Number.isInteger(year))throw Error('本地纪事缺少说明 '+key+' '+i)
  const id='bio:local-tang-'+key+'-'+i
  e.biographyIds.push(id)
  data.biographies.push({id,year,title,rawDate:String(year),personId:e.id,scope:e.scope,dynastyId:e.dynastyId,
   description:note,origin:origin+'/history/'+i,sourceIds:e.sourceIds,raw:{references}})
 })
}
data.emperors.push(...extra)
data.roster.push(...extra)
const life=JSON.parse(readFileSync('data/local/tang-lifespans.json','utf8'))
for(const e of data.emperors as Emperor[]){
 const row=life.records[e.id]
 if(!row)continue
 e.birthYear??=row.birthYear
 e.deathYear??=row.deathYear
 Object.assign(e.raw,{lifeSource:row.source??life.source,alternateBirth:row.alternateBirth,alternateSource:row.alternateSource,lifeNote:row.note})
}
const intros=JSON.parse(readFileSync('data/local/tang-intros.json','utf8'))
for(const r of data.emperors as Emperor[]){
 if(!intros[r.name])continue
 r.raw.intro=intros[r.name]
 r.raw.introNote='小传据本项目生平纪事、相关事件及人物档案整理。'
}
const notesFile='data/local/reading-notes.json'
const readingNotes=JSON.parse(readFileSync(notesFile,'utf8'))
for(const p of data.people as import('../src/history.ts').Person[]){
 if(p.raw.bio)continue
 const emperor=p.scope==='tang'?intros[p.name]:undefined
 const bio=emperor??readingNotes[p.scope]?.[p.name]
 if(bio)Object.assign(p.raw,{bio,profileOrigin:emperor?'data/local/tang-intros.json#/'+p.name:notesFile+'#/'+p.scope+'/'+p.name,
  introNote:'小传据项目所收人物资料、相关事件与生平纪事整理，参见上方关联记录。'})
}
data.polities=projectPolities(data.dynasties as Entity[],data.roster as Emperor[])
applyLifeEvidence(data.roster as Emperor[],data.biographies as import('../src/history.ts').Biography[])
const rosterLinks=JSON.parse(readFileSync('data/local/roster-links.json','utf8'))
for(const [id,source] of Object.entries(rosterLinks)){
 const r=(data.roster as Emperor[]).find(x=>x.id===id)
 const p=(data.people as import('../src/history.ts').Person[]).find(x=>x.id===source)
 if(!r||!p||p.name!==r.name||!p.raw.bio)throw Error('人物志关联失效 '+id)
 r.birthYear??=p.year
 r.deathYear??=p.endYear
 if(r.raw.bio)r.raw.originalProfile=r.raw.bio
 Object.assign(r.raw,{intro:p.raw.bio,bio:p.raw.bio,chronology:false,readingId:p.id,
  introNote:'小传参见人物志 · '+p.name+'，'+p.origin,
  lifeNote:[r.raw.lifeNote,'人物志记载 '+p.rawDate+'，见 '+p.origin].filter(Boolean).join('。')})
}
const readingFile='data/local/reign-readings.json'
const reignNotes:Record<string,[number,string,...string[]]>=JSON.parse(readFileSync(readingFile,'utf8'))
for(const [name,[start,bio,...ids]] of Object.entries(reignNotes)){
 const r=(data.roster as Emperor[]).find(x=>x.name===name&&x.year===start)
 if(!r)throw Error('帝王纪年不匹配 '+name)
 const events=ids.map(id=>(data.events as Entity[]).find(e=>e.sourceId===id))
 for(const e of events){
  if(!e)throw Error('关联事件缺失 '+name)
  if(!r.eventIds.includes(e.id))r.eventIds.push(e.id)
 }
 if(r.raw.bio)r.raw.originalProfile=r.raw.bio
 Object.assign(r.raw,{intro:bio,bio,chronology:false,profileOrigin:readingFile+'#/'+name,
  introNote:'据在位年表及关联事件整理，参见'+events.map(e=>'《'+e!.title+'》').join('、')+'。'})
}
applyAtlasReadings(data.roster as Emperor[])
reviewHistory(data.roster as Emperor[],data.events as HistoricalEvent[],data.biographies as Biography[])
data.biographies.sort((a,b)=>((a as Entity).year??9999)-((b as Entity).year??9999))
for(const file of ['base','water'])copyFileSync('data/upstream/chinese-history-atlas/original/data/geo/'+file+'.json','public/'+file+'.json')
writeFileSync('public/scroll.json',JSON.stringify(data))
copyFileSync('data/normalized/LICENSE','public/LICENSE.txt')

import {readdirSync} from 'node:fs'
const outlines=readdirSync('data/normalized/boundaries').filter(f=>f.endsWith('.json')&&!f.includes('-diff')).map(file=>{
 const b=JSON.parse(readFileSync('data/normalized/boundaries/'+file,'utf8'))
 return {key:file.slice(0,-5),source:b.raw.meta.source,rings:b.features.map((f:{geometry:{coordinates:number[][][]}})=>f.geometry.coordinates[0])}
})
writeFileSync('public/outlines.json',JSON.stringify(outlines))
const bank=generate({roster:data.roster as Emperor[],events:data.events as Entity[],biographies:data.biographies as Biography[]})
writeFileSync('public/quiz-v2.json',JSON.stringify({bank,schedule:schedule(bank)}))
