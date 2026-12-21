import {kinEvidence} from '../src/kinEvidence.ts'
import {attestations} from '../src/minorCourts.ts'
import {family} from '../src/lineage.ts'
import {readFileSync} from 'node:fs'
import type {Emperor,Entity,Biography,HistoricalEvent} from '../src/history.ts'

type Entry=[number,string,string,number,number,string,string]
const volumes:Record<string,number>={秦:5,吴:31,齐:32,鲁:33,燕:34,蔡:35,陈:36,卫:37,宋:38,晋:39,楚:40,越:41,郑:42,赵:43,魏:44,韩:45,曹:35,杞:36}
const existing:Record<string,string>={kuqiu:'齐宋',chengpu:'晋楚',wending:'楚',bi:'楚晋',mibing:'宋楚晋',sanjia:'韩赵魏晋',sanwei:'韩赵魏',shangyang:'秦',xuzhou:'齐魏',changping:'秦赵',miezhou:'秦',ruge:'郑'}
export function enrichStates(data:Record<string,unknown[]>){
 const roster=data.roster as Emperor[],bios=data.biographies as Biography[],events=data.events as HistoricalEvent[]
 const king=roster.find(r=>r.name==='嬴政'&&r.scope==='zhou')!
 const emperor=roster.find(r=>r.id==='person:qin-emp-shihuang')!
 // Separate titles, one lifetime. Both profiles must resolve the same biography.
 king.birthYear=emperor.birthYear
 king.deathYear=emperor.deathYear
 king.raw.samePerson=emperor.id
 emperor.raw.samePerson=king.id
 king.biographyIds=[]
 for(const b of bios.filter(b=>b.personId===emperor.id)){
  const copy={...b,id:b.id+':king',personId:king.id,scope:'zhou',raw:{...b.raw,register:true,canonical:b.id}}
  king.biographyIds.push(copy.id)
  bios.push(copy)
 }
 const battle=events.find(e=>e.sourceId==='zhou-event-changping')
 if(battle)battle.description='秦军在长平击败赵军，赵括战死。《史记》记有大批赵军降卒被杀，具体人数有争议。'
 const path='data/local/state-events.json'
 const rows:Entry[]=JSON.parse(readFileSync(path,'utf8'))
 const references=[14,15].map(v=>({title:v===14?'史记 · 十二诸侯年表':'史记 · 六国年表',url:'https://zh.wikisource.org/zh-hans/史記/卷0'+v}))
 rows.forEach(([year,states,place,longitude,latitude,title,description],i)=>{
  const sourceId='zhou-states-'+(-year)+'-'+title
  const common={approx:year===-380,sourceId,scope:'zhou',dynastyId:'dynasty:zhou',origin:path+'#/'+i,year,rawDate:'前'+(-year)+'年',title,description,sourceIds:['local:'+sourceId]}
  const marker='map-event:'+sourceId
  events.push({...common,id:'event:'+sourceId,personIds:[],placeIds:[marker],routeIds:[],raw:{place,states,references}})
  data.markers.push({...common,id:marker,longitude,latitude,historicalName:place,raw:{references}})
 })
 for(const [state,name,,year,longitude,latitude,chapter,title,description] of attestations){
  const person=roster.find(r=>r.raw.state===state&&r.name===name)!
  const sourceId='zhou-witness-'+state+(-year)
  const common={scope:'zhou',dynastyId:'dynasty:zhou',sourceId,year,title,description,rawDate:'前'+(-year)+'年',origin:'src/minorCourts.ts#'+chapter,sourceIds:person.sourceIds}
  const marker='map-event:'+sourceId
  events.push({...common,id:'event:'+sourceId,personIds:[person.id],placeIds:[marker],routeIds:[],raw:{states:state,witness:person.id,references:person.raw.references}})
  data.markers.push({...common,id:marker,longitude,latitude,historicalName:state+'国故地（约）',raw:{references:person.raw.references}})
 }
 const graphs=new Map<string,ReturnType<typeof family>>()
 const active=roster.filter(r=>r.scope==='zhou')
 for(const r of active){
  const state=String(r.raw.state??'周')
  const branch=state==='曲沃'?'晋':state
  if(!graphs.has(branch))graphs.set(branch,family(branch))
  const relatives=graphs.get(branch)?.get(r.name)??[]
  if(relatives.length&&!r.raw.people)r.raw.people=relatives.map(p=>({...p,note:'据传世世系整理，参见档案出处。'}))
  const volume=state==='周'?4:r.polityName==='战国齐'?46:volumes[state]
  if(volume)r.raw.references=[{title:'史记 · 卷'+volume,url:'https://zh.wikisource.org/zh-hans/史記/卷'+String(volume).padStart(3,'0')},...(r.raw.references as object[]??[])]
  const evidence=r.raw.state?kinEvidence(r.name):undefined
  if(evidence){
   r.raw.kinNote=evidence[0]
   r.raw.references=[{title:'世系考证 · '+r.title,url:evidence[1]},...(r.raw.references as object[]??[])]
  }
  if(r.raw.state&&!r.raw.attested){
   const branchRows=active.filter(a=>a.polityId===r.polityId)
   const index=branchRows.indexOf(r)
   const kin=relatives.filter(p=>['父亲','母亲','兄弟','儿子','祖父','姻亲'].includes(p.role))
   const summary=[...new Set(kin.map(p=>p.role))].map(role=>role+'为'+kin.filter(p=>p.role===role).map(p=>p.name).join('、')).join('，')
   const prev=branchRows[index-1],next=branchRows[index+1]
   r.raw.lineageContext=[!evidence&&summary&&summary+'。',prev&&'本支年表前列'+prev.title+'（前'+(-prev.year!)+'年起）。',next&&'后列'+next.title+'（前'+(-next.year!)+'年起）。'].filter(Boolean).join('')
  }
  const linked=events.filter(e=>{
   if(e.scope!=='zhou'||!e.year||e.year<r.year!||e.year>r.endYear!)return false
   if(e.raw.witness)return e.raw.witness===r.id
   const states=e.raw.states??existing[e.sourceId?.replace('zhou-event-','')??'']
   return state==='周'?!e.raw.states:typeof states==='string'&&states.includes(state==='中山'?'中':state)
  })
  for(const e of linked){
   if(!r.eventIds.includes(e.id))r.eventIds.push(e.id)
   // Association is by polity and date, not evidence of personal participation.
  }
  linked.sort((a,b)=>a.year!-b.year!)
  if(r.biographyIds.length)continue
  const add=(year:number,title:string,description:string,event?:Entity)=>{
   const id='bio:'+r.id+':'+r.biographyIds.length
   bios.push({id,personId:r.id,scope:r.scope,dynastyId:r.dynastyId,year,approx:r.approx,title,description,
    origin:event?.origin??r.origin,sourceIds:r.sourceIds,rawDate:(r.approx?'约':'')+'前'+(-year)+'年',
    eventIds:event?[event.id]:[],raw:{register:true,references:r.raw.references}})
   r.biographyIds.push(id)
  }
  add(r.year!,r.title+(r.raw.attested?' · 见载于'+r.raw.attested:r.raw.life?' · 人物小传':' · 纪年起点'),String(r.raw.life??r.raw.intro))
  for(const e of linked)if(!e.raw.witness)add(e.year!,'同期 · '+e.title,e.description!,e)
  if(r.year!==r.endYear)add(r.endYear!,r.title+' · 纪年止年','本表所列任期至此结束。止年不一定是去世年份。')
 }
}
