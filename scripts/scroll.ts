import {family} from '../src/lineage.ts'
import {enrichStates} from './states.ts'
import {dateText} from '../src/centuries.ts'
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
 for(const x of rows)if(x.year!=null&&x.year< -841){x.approx=true;x.rawDate="约"+dateText(x.year)+(x.endYear?"—"+dateText(x.endYear):"")+" 年"}
 data[key]=rows.map(x=>({...x,raw:{
  bio:x.raw.bio,era:x.raw.era,feats:x.raw.feats,
  funFacts:x.raw.funFacts,impact:x.raw.impact,majorEvents:Array.isArray(x.raw.majorEvents)?x.raw.majorEvents.map(event=>typeof event==='string'?event:event?.name).filter(name=>typeof name==='string'):[],
  eventDetails:Array.isArray(x.raw.majorEvents)?x.raw.majorEvents.filter(event=>typeof event?.name==='string'):[],controversies:x.raw.controversies,eraName:['xia','shang','zhou'].includes(x.scope)?[]:x.raw.eraName,intro:x.raw.intro,narrative:x.raw.narrative,source:x.raw.source,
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
// 秦王与统一后的始皇帝分列，沿用原档案的生平和事件链接。
data.roster=[...data.emperors]
const firstEmperor=(data.roster as Emperor[]).find(e=>e.id==='person:qin-emp-shihuang')!
Object.assign(firstEmperor,{year:-221,reignStart:-221,rawDate:'前221—前210'})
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
// Keep the traditional succession order separate from the dated reigns.
const lineagePath='data/local/early-lineages.json'
for(const {scope,title,url,names} of JSON.parse(readFileSync(lineagePath,'utf8'))){
 const dynastyId='dynasty:'+scope
 const polity=(data.polities as Entity[]).find(p=>p.id===dynastyId)!
 const sequence:string[]=names.split(' ')
 polity.raw.lineage=sequence.map((name,i)=>{
  const existing=(data.roster as Emperor[]).find(r=>r.scope===scope&&r.name===name)
  if(existing)return existing.id
  const id='person:lineage:'+scope+':'+name
  const alias=name==='康丁'?'《殷本纪》作庚丁。':name==='文丁'?'《殷本纪》作太丁。':''
  const kin=family(scope).get(name)??[]
  const note=kin.map(p=>p.role+'为'+p.name).join('，')
  const bio=alias+(note?note+'。':'')+'按《'+title+'》的世系，'+name+'在'+sequence[i-1]+'之后、'+sequence[i+1]+'之前。具体在位年代待考，未排入逐年年表。'
  data.people.push({id,scope,name,dynastyId,role:polity.title+'代君主',origin:lineagePath+'#/'+(scope==='xia'?0:1),
   sourceIds:['local:'+scope],raw:{bio,people:kin,references:[{title,url}]}})
  return id
 })
}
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
// Keep the imported records intact. Corrections are applied to the reading edition.
for(const row of [...data.biographies,...data.events] as Entity[]){
 if(row.id==='bio:zhou-emp-wuwang:1'){
  // The succession predates the review at Mengjin. No agreed absolute year.
  delete row.year
  row.rawDate='观兵孟津之前，具体年份待考'
  row.description='文王去世，太子发继位。周武王以太公望为师，周公旦为辅，继承文王经营的周国。年表所列约前1046年为克商之年。'
 }
 if(row.id==='bio:xia-emp-xiang:4'){
  row.title='夏王世系中断'
  row.description='据传相死后，寒浞及其子掌权，直到少康复国。中断时长有异说，表中年份仅用于展示故事顺序。'
 }
 if(row.title==='秦灭西周·周亡'&&row.year===-256){
  row.title='秦取西周公国，周赧王去世'
  row.description='西周君向秦献地，周赧王去世，周王朝终结。这里的西周指战国时的西周公国。东周公国到前249年才被秦灭。'
 }
}
enrichStates(data)
const tang747:HistoricalEvent={
 id:'event:tang-event-xiaobolu',scope:'tang',dynastyId:'dynasty:tang',year:747,rawDate:'747',
 title:'高仙芝远征小勃律',description:'唐玄宗天宝六载，高仙芝率唐军越过葱岭，攻取小勃律。同年十二月，唐玄宗任命高仙芝为安西四镇节度使。',
 origin:'《资治通鉴》卷二百一十六 · 唐纪三十二 · 天宝六载',
 raw:{participants:['高仙芝'],references:[{title:'《资治通鉴》卷二百一十六',url:'https://zh.wikisource.org/wiki/資治通鑑_(維基文庫點校本)/卷216'}]},
 personIds:['person:tang-emp-xuanzong'],placeIds:[],routeIds:[],sourceIds:[]
}
data.events.push(tang747)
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
