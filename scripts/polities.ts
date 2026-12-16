import {readFileSync} from 'node:fs'
import type {Emperor,Entity} from '../src/history.ts'

type King=[string,number,number,string?]
type Local={key:string,title:string,year:number,endYear:number,lane:number,group:string,source:string,kings:King[]}
export function projectPolities(dynasties:Entity[],roster:Emperor[]){
 const path='data/local/polities.json'
 const {sources,rows}:{sources:Record<string,string>,rows:Local[]}=JSON.parse(readFileSync(path,'utf8'))
 const regimes:Entity[]=JSON.parse(readFileSync('data/normalized/regimes.json','utf8'))
 const out:Entity[]=[]
 const base=[...roster]
 function add(row:Entity,lane:number,group:string,members:Emperor[],kings:King[]=[]){
  Object.assign(row.raw,{lane,group})
  out.push(row)
  kings.forEach(([name,year,endYear,title],i)=>{
   const bios=row.raw.bios as Record<string,string>|undefined
   const e:Emperor={id:'person:'+row.id+':'+year+':'+name,scope:row.scope,dynastyId:row.dynastyId??row.id,
    regimeId:row.id.startsWith('regime:')?row.id:undefined,name,year,endYear,title:title??'君主',
    origin:row.origin+'/kings/'+i,sourceIds:[...row.sourceIds,row.id],biographyIds:[],caseIds:[],eventIds:[],
    raw:{intro:bios?.[name]??'仅收录在位年表，暂无独立生平档案。',bio:bios?.[name],
     profileOrigin:bios?.[name]?row.origin+'/bios/'+name:undefined,chronology:!bios?.[name],references:row.raw.references,eraName:[]}}
   roster.push(e)
   members.push(e)
  })
  for(const e of members){
   if(e.polityId)throw Error('重复归属 '+e.id)
   e.polityId=row.id
   e.polityName=row.title
  }
  delete row.raw.bios
 }
 for(const d of dynasties){
  const key=d.id.slice(8)
  if(!['qin','sui','tang','yuan','ming','qing'].includes(key))continue
  add({...d,raw:{},...(key==='qing'?{year:1616,title:'后金与清'}:{})},
   ['sui','yuan','qing'].includes(key)?1:0,'',base.filter(e=>e.dynastyId===d.id))
 }
 rows.forEach(({key,title,year,endYear,lane,group,source,kings},i)=>{
  const references=[source,...group==='南北朝'?[group]:[]].map(title=>({title,url:sources[title]}))
  const members=base.filter(e=>e.scope==='wudai'?e.title?.startsWith(title):e.scope==='song'?(e.year!<1127?'beisong':'nansong')===key:e.scope===key)
  add({id:'polity:'+key,scope:key,title,year,endYear,origin:path+'#/rows/'+i,
   sourceIds:references.map(r=>'local:'+r.title),raw:{references}},lane,group,members,kings)
 })
 const ends:number[]=[]
 for(const r of regimes.sort((a,b)=>a.year!-b.year!)){
  const members=base.filter(e=>e.regimeId===r.id)
  const row={...r,raw:{bios:r.raw.bios}}
  if(members.length){
   const names:Record<string,[string,number]>={'魏':['曹魏',0],'蜀（汉）':['蜀汉',1],'吴':['东吴',2]}
   const [name,lane]=names[r.title!]??[r.title!,0]
   add({...row,title:name},lane,r.scope==='jin'?'两晋':'三国',members)
  }else{
   let lane=2
   while(ends[lane]>r.year!)lane++
   ends[lane]=r.endYear!
   if(r.title==='吴')row.title='南吴'
   add(row,lane,r.scope==='jin'?'十六国':'五代十国',[],r.raw.kings as King[])
  }
 }
 for(const r of base)if(!r.polityId)throw Error('无政权归属 '+r.id)
 return out.sort((a,b)=>Number(a.raw.lane)-Number(b.raw.lane)||b.year!-a.year!)
}
