import {readFileSync,writeFileSync,mkdirSync,readdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Ajv2020} from 'ajv/dist/2020.js'
import * as A from '../src/adapters/index.ts'
import type {Raw} from '../src/adapters/index.ts'
import {ordinal,period,type Entity,type Link,type Emperor,type HistoricalEvent,type Place} from '../src/history.ts'

const mode=process.argv[2], candidate=process.argv[3]
if(candidate&&!/^[a-f0-9]{40}$/.test(candidate))throw Error('无效候选版本')
const root=candidate?'data/candidates/'+candidate:'data/upstream/chinese-history-atlas'
const out=candidate?root+'/normalized':'data/normalized'
const read=(p:string)=>readFileSync(p,'utf8')
const json=(a:unknown)=>JSON.stringify(a,null,2)+'\n'
const manifest=JSON.parse(read(root+'/manifest.json'))
const files:Record<string,Raw>={}, fields:Record<string,Raw>={}
const errors:string[]=[],warnings:string[]=[], schemaIssues:Raw[]=[]
const images=new Set<string>()
function check(ok:unknown,msg:string){if(!ok)errors.push(msg)}
function inspect(x:any,path:string,d:Raw){
 if(typeof x==='string'&&x&&/\.(portrait|image|img)$/.test(path))images.add(x.includes('/')?x.replace(/^\.\.\/\.\.\//,''):'data/portraits/'+(path.endsWith('.img')?'myth-map/':'')+x)
 const type=Array.isArray(x)?'array':x===null?'null':typeof x
 const entry=d[path]??={}
 entry[type]=(entry[type]??0)+1
 if(type==='array')for(const v of x)inspect(v,path+'[]',d)
 if(type==='object')for(const [k,v] of Object.entries(x))inspect(v,path+'.'+(path==='$.post'?'*':k),d)
}
for(const p of Object.keys(manifest.blobs))if(p.endsWith('json'))check(!!manifest.hashes[p],'缺少快照 '+p)
for(const p of Object.keys(manifest.hashes)){
 const bytes=readFileSync(root+'/original/'+p)
 check(createHash('sha256').update(bytes).digest('hex')===manifest.hashes[p],'SHA '+p)
 if(!p.endsWith('json'))continue
 const a=files[p]=JSON.parse(bytes.toString())
 inspect(a,'$',fields[p]={})
}
const ajv=new Ajv2020({strict:false,allErrors:true})
const schemas=new Map(Object.keys(files).filter(p=>p.startsWith('data/schema/')).map(p=>[p.split('/')[2].split('.')[0],ajv.compile(files[p])]))
function audit(type:string,x:Raw,path:string){
 const test=schemas.get(type)!
 if(!test(x))schemaIssues.push({type,path,errors:test.errors})
}
const tables:Record<string,Raw[]>={},nodes=new Map<string,Raw>(),edges:Link[]=[]
const rows=(k:string)=>tables[k]??=[]
function add<T extends Entity>(k:string,x:T):T{
 check(!nodes.has(x.id),'重复 ID '+x.id)
 nodes.set(x.id,x)
 rows(k).push(x)
 if(x.year!=null)ordinal(x.year)
 if(x.endYear!=null){ordinal(x.endYear);check(x.year!=null&&x.year<=x.endYear,'倒序 '+x.id)}
 if(x.rawDate&&!x.year)warnings.push('未解析 '+x.id+' '+x.rawDate)
 return x
}
function link(a:Raw,b:Raw,relation:string,basis:Link['basis']='nested'){
 edges.push({from:a.id,to:b.id,relation,basis})
}
const ym='data/index/year-map.json'
for(const [i,a] of files[ym].nodes.entries()){
 add('dynasties',{...A.base(a,a.n,ym+'#/nodes/'+i,'dynasty:'+a.n),sourceId:a.n,title:a.l,year:a.f,endYear:a.t})
}
const dynasty=(s:string)=>'dynasty:'+(['xihan','xin','donghan'].includes(s)?'han':s)
function make(a:Raw,s:string,path:string,k:string,id=a.id){
 return {...A.base(a,s,path,k+':'+id),dynastyId:dynasty(s)}
}
function coordinate(lng:number,lat:number,id:string){
 check(Number.isFinite(lng)&&Number.isFinite(lat)&&Math.abs(lng)<=180&&Math.abs(lat)<=90,'坐标 '+id)
}
function point(a:Raw,b:Entity,table='places'){
 if(a.lat!=null||a.lng!=null)coordinate(a.lng,a.lat,b.id)
 return add(table,A.place(a,b))
}
function itinerary(a:Raw,b:Entity,parent?:Raw){
 const r=add(parent?'voyages':'routes',A.route(a,b,parent?.id))
 if(parent)link(parent,r,'voyage')
 check(r.coordinates.length>=2,'路线点不足 '+r.id)
 for(const via of Object.values(a.via??{}) as number[][][])for(const [lat,lng] of via)coordinate(lng,lat,r.id)
 for(const [i,p] of a.points.entries()){
  const dest=point(p,make(p,b.scope,b.origin+'/points/'+i,'stop',r.id+':'+i),'stops')
  r.placeIds.push(dest.id)
  link(r,dest,'stop')
 }
 for(const [i,v] of (a.voyages??[]).entries())itinerary(v,make(v,b.scope,b.origin+'/voyages/'+i,'voyage'),r)
}
for(const [p,o] of Object.entries(files)){
 if(p.startsWith('data/boundaries/')&&p.endsWith('.geojson')){
  const label=p.split('/')[2].split('.')[0]
  const s=label.split('-')[0]
  const b=add('boundaries',A.boundary(o,make(o,s==='nansong'?'song':s,p+'#','boundary',label)))
  function geometry(c:any){if(typeof c[0]==='number')coordinate(c[0],c[1],p);else c.forEach(geometry)}
  for(const f of b.features as Raw[])geometry(f.geometry.coordinates)
 }
 if(p==='data/sources/sources.json')for(const [i,a] of o.sources.entries())add('sources',A.base(a,'shared',p+'#/sources/'+i,'source:'+a.id))
 if(!p.endsWith('/emperors/index.json'))continue
 const dir=p.slice(0,-'emperors/index.json'.length)
 const s=dir==='data/'?'ming':dir.split('/')[1]
 const gantt=dir+'gantt.json'
 for(const [i,a] of (files[gantt]?.rows??[]).entries()){
  add('regimes',{...make(a,s,gantt+'#/rows/'+i,'regime',s+':'+a.name),year:a.start,endYear:a.end})
 }
 for(const entry of o.emperors){
  const file=dir+'emperors/'+entry.file,a=files[file]
  check(a.id===entry.id&&(a.name===entry.name||entry.name.startsWith(a.name+'·')),'索引 '+file)
  audit('emperor',a,file)
  const e=add('emperors',{...A.emperor(a,make(a,s,file+'#','person')),indexName:entry.name})
  const regime=rows('regimes').find(x=>x.scope===s&&x.raw.color===a.lineage&&x.raw.kings?.some((v:any)=>v[0]===a.name))
  if(regime)e.regimeId=regime.id
  for(const [i,t] of a.timeline.entries()){
   const b=add('biographies',A.biography(t,make(t,s,file+'#/timeline/'+i,'bio',a.id+':'+i),e.id))
   e.biographyIds.push(b.id)
   link(e,b,'timeline')
   if(b.category==='出生'&&!b.endYear)e.birthYear=b.year
   if(b.category==='去世'&&!b.endYear)e.deathYear=b.year
  }
  for(const [i,t] of (a.places??[]).entries())link(e,point(t,make(t,s,file+'#/places/'+i,'site',a.id+':'+i),'sites'),'place')
 }
 for(const [kind,key] of Object.entries({events:'events','map-events':'events',cases:'cases',routes:'routes',places:'places',people:'people',institutions:'institutions'})){
  const file=dir+(s==='ming'?key+'/':'')+kind+'.json'
  if(!files[file])continue
  for(const [i,a] of files[file][key].entries()){
   const path=file+'#/'+key+'/'+i
   const type=kind==='people'?'person':kind.slice(0,-1)
   if(schemas.has(type))audit(type,a,path)
   const b=make(a,s,path,type,a.id??s+':'+i)
   if(kind==='events')add(key,A.event(b))
   if(kind==='people')add(key,A.person(a,b))
   if(kind==='cases'){
    check(files[file].categories.some((c:Raw)=>c.id===a.category),'分类 '+path)
    add(key,A.historicalCase(b))
   }
   if(kind==='routes')itinerary(a,b)
   if(kind==='places')point(a,b)
   if(kind==='institutions')add(key,b)
   if(kind==='map-events')point({...a.place,lat:a.lat,lng:a.lng},{...b,sourceId:a.eventId},'markers')
  }
 }
}

const rulers=rows('emperors') as Emperor[], events=rows('events') as HistoricalEvent[]
for(const e of rulers)check(files[ym].emperors.some((v:Raw)=>v.i===e.sourceId&&'dynasty:'+v.o===e.dynastyId),'年份索引 '+e.id)
const unique=(arr:Raw[])=>arr.length===1?arr[0]:undefined
const named=(arr:Raw[],x:Raw,name:string)=>arr.filter(v=>v.scope===x.scope&&v.title===name)
for(const x of [...events,...rows('cases'),...rulers]){
 const key=x.id.startsWith('event:')?'participants':'people'
 for(const [i,a] of (x.raw[key]??[]).entries()){
  const name=typeof a==='string'?a:a.name
  const mention=add('mentions',make(typeof a==='string'?{name}:a,x.scope,x.origin+'/'+key+'/'+i,'mention',x.id+':'+i))
  link(x,mention,key)
  for(const arr of [rulers,rows('people')]){
   const target=unique(arr.filter(y=>y.scope===x.scope&&y.name===name))
   if(!target||target.id===x.id)continue
   link(mention,target,'candidate','name')
   if('personIds' in x&&!x.personIds.includes(target.id))x.personIds.push(target.id)
   if('caseIds' in target&&'personIds' in x){
    const ids=x.id.startsWith('event:')?target.eventIds:target.caseIds
    if(!ids.includes(x.id))ids.push(x.id)
   }
  }
 }
}
for(const e of rulers){
 for(const a of e.raw.majorEvents as any[]){
  const target=unique(named(events,e,typeof a==='string'?a:a.name))
  if(target){link(e,target,'majorEvent','name');if(!e.eventIds.includes(target.id))e.eventIds.push(target.id)}
 }
}
for(const x of [...rows('cases'),...rows('biographies')]){
 const target=unique(named(events,x,x.title).filter(y=>y.year!=null&&y.year===x.year))
 if(target){link(x,target,'eventCandidate','name+year');x.eventIds=[target.id]}
}
for(const p of [...rows('markers'),...rows('stops'),...rows('sites')]){
 const target=unique(rows('places').filter(y=>y.scope===p.scope&&y.historicalName===p.historicalName&&y.latitude===p.latitude&&y.longitude===p.longitude&&p.latitude!=null))
 if(target)link(p,target,'gazetteer','name+coordinates')
}
for(const m of rows('markers')){
 for(const id of [m.raw.eventId,m.raw.refEvent].filter(Boolean)){
  const event=nodes.get('event:'+id)
  if(event){
   link(m,event,id===m.raw.eventId?'event':'crossReference','id')
   if(id===m.raw.eventId)event.placeIds.push(m.id)
  }else warnings.push('无事件正文 '+m.id+' '+id)
 }
}
for(const r of rows('routes')){
 for(const e of events.filter(e=>e.scope===r.scope&&e.year===r.year&&r.year!=null)){
  if(!e.placeIds.some(id=>r.placeIds.some((pid:string)=>{
    const m=nodes.get(id)!,p=nodes.get(pid)!
    return m.historicalName===p.historicalName&&m.latitude===p.latitude&&m.longitude===p.longitude
  })))continue
  link(r,e,'sameYearAndSite','name+coordinates')
  e.routeIds.push(r.id);r.eventIds.push(e.id)
 }
}
const unresolved=new Set<string>()
function cite(x:Raw,a:any,path:string){
 if(!a||typeof a!=='object')return
 for(const [k,v] of Object.entries(a)){
  if(k==='sources'||k==='source'){
   for(const ref of Array.isArray(v)?v:[v]){
    if(typeof ref!=='string'||!ref.trim()){warnings.push('非文本出处 '+path);continue}
    let t=nodes.get('source:'+ref)
    if(!t){
     const missing=/^[a-z0-9-]+$/.test(ref)
     if(missing)unresolved.add(ref)
     const id='citation:'+ref
     t=nodes.get(id)??add('citations',{...A.base({title:ref},'shared',path+'/'+k,id),unresolved:missing})
    }
    if(!x.sourceIds.includes(t.id)){x.sourceIds.push(t.id);link(x,t,'source','citation')}
   }
  }else cite(x,v,path+'/'+k)
 }
}
for(const x of [...nodes.values()]){
 if(x.dynastyId)check(nodes.has(x.dynastyId),'朝代 '+x.id)
 if(x.regimeId)check(nodes.has(x.regimeId),'政权 '+x.id)
 if(x.portrait&&!manifest.blobs['data/portraits/'+x.portrait])warnings.push('缺图 '+x.id)
 if(!x.id.startsWith('citation:'))cite(x,x.raw,x.origin)
}
for(const e of edges)check(nodes.has(e.from)&&nodes.has(e.to),'断链 '+json(e))
for(const [k,list] of Object.entries(tables)){
 const seen=new Map()
 for(const x of list){
  const key=JSON.stringify(x.raw)
  if(seen.has(key)&&!['mentions','stops','sites','biographies','boundaries'].includes(k))warnings.push('内容重复 '+x.id+' '+seen.get(key))
  seen.set(key,x.id)
 }
}
const counts=Object.fromEntries(Object.entries(tables).map(([k,v])=>[k,v.length]))
const scopeCounts=rows('dynasties').map(d=>[d.title,...['emperors','biographies','events','markers','places','routes','cases','people'].map(k=>rows(k).filter(x=>x.dynastyId===d.id).length)])
const stats={commit:manifest.commit,imageRefs:images.size,missingImages:[...images].filter(p=>!manifest.blobs[p]),json:Object.keys(files).filter(p=>p.endsWith('.json')).length,
 dataJson:Object.keys(files).filter(p=>p.startsWith('data/')&&p.endsWith('.json')).length,
 geojson:rows('boundaries').length,features:rows('boundaries').reduce((sum,x)=>sum+x.features.length,0),
 counts,distinctMapEvents:new Set(rows('markers').map(x=>x.sourceId)).size,
 portraits:rulers.filter(x=>x.portrait).length,
 images:Object.keys(manifest.blobs).filter(p=>/\.(jpe?g|png|webp|gif|svg)$/i.test(p)).length,
 links:edges.length,byRelation:Object.fromEntries([...new Set(edges.map(e=>e.relation))].map(k=>[k,edges.filter(e=>e.relation===k).length])),
 noCitation:Object.fromEntries(['emperors','biographies','events','markers','places','routes','cases','people'].map(k=>[k,rows(k).filter(x=>!x.sourceIds.length).length])),
 schemaMismatch:schemaIssues.length,unresolved:[...unresolved],warnings:warnings.length,errors:errors.length}
console.log(stats,warnings.slice(0,12),errors.slice(0,10))
const timeline=[...nodes.values()].filter(x=>x.year!=null).map(({id,year,endYear,approx})=>({id,year,endYear,approx})).sort((a,b)=>a.year-b.year)
const outputs:Record<string,unknown>={...tables,links:edges,timeline,stats}
const license=read(root+'/original/LICENSE')
if(mode==='build'&&!errors.length){
 mkdirSync(out,{recursive:true})
 writeFileSync(out+'/LICENSE',license)
}
if(mode==='validate')check(read(out+'/LICENSE')===license,'上游许可声明不一致')
delete outputs.boundaries
for(const b of rows('boundaries'))outputs['boundaries/'+b.id.split(':')[1]]=b
for(const [k,value] of Object.entries(outputs)){
 const path=out+'/'+k+'.json'
 if(mode==='build'&&!errors.length){
  mkdirSync(out+'/boundaries',{recursive:true})
  writeFileSync(path,json(value))
 }else if(mode==='validate')check(existsSync(path)&&read(path)===json(value),'产物与重算不一致 '+path)
}
const report=candidate?root:'docs/audit'
mkdirSync(report,{recursive:true})
writeFileSync(report+'/tree.txt',Object.keys(manifest.blobs).join('\n')+'\n')
writeFileSync(report+'/fields.json',json(fields))
writeFileSync(report+'/schema.json',json(schemaIssues))
writeFileSync(report+'/validation.json',json({...stats,warnings,errors}))
writeFileSync(report+'/counts.md','# 各时间分组实测\n\n|分组|帝王|生平|事件|舆图点|地名|路线|案件|人物库|\n|---|---:|---:|---:|---:|---:|---:|---:|---:|\n'+scopeCounts.map(r=>'|'+r.join('|')+'|').join('\n')+'\n')
if(errors.length)throw Error(errors.slice(0,10).join('\n'))


