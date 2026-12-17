import type {Emperor} from './history.ts'

type Supplement = {
 sources:Record<string,{title:string,url:string}>
 records:{key:string,title:string,name:string,year:number,endYear:number,sources:string[]}[]
}
export function supplementTang(existing:Emperor[],local:Supplement):Emperor[]{
 return local.records.filter(row=>!existing.some(e=>e.name===row.name||e.title===row.title)).map(row=>{
  const {key,name,title,year,endYear,sources}=row
  if(!sources.length||sources.some(k=>!local.sources[k])||year>endYear)throw Error('本地年表异常 '+name)
  return {id:'person:local-tang-'+key,scope:'tang',dynastyId:'dynasty:tang',name,title,year,endYear,
   reignStart:year,reignEnd:endYear,rawDate:year===endYear?String(year):year+'—'+endYear,
   biographyIds:[],eventIds:[],caseIds:[],sourceIds:sources.map(k=>'local:'+k),
   origin:'data/local/tang-reigns.json#/records/'+local.records.indexOf(row),
   raw:{references:sources.map(k=>local.sources[k]),intro:'本地年表补录，暂未收录独立生平。'}}
 })
}

// 根据李旦“第一次即位”、两次复位记录拆分。年内短期在位排在继任者之前。
export function tangReigns(emperors:Emperor[]){
 return emperors.flatMap(e=>{
  const spans=e.name==='李显'?[[683,684],[705,710]]:e.name==='李旦'?[[684,690],[710,712]]:e.scope==='ming'&&e.name==='朱祁镇'?[[1435,1449],[1457,1464]]:[[e.year!,e.endYear!]]
  return spans.map(([year,endYear],i)=>({...e,year,endYear,restored:i>0,rawDate:year===endYear?String(year):year+'—'+endYear}))
 }).sort((a,b)=>a.year-b.year||a.endYear-b.endYear)
}

// Equal screen time for same-year successions, never interpreted as dates.
export function onStage<T extends {id:string}>(current:T[],time:number,focus:string){
 const slot=Math.floor((time-Math.floor(time))*current.length)
 return current.find(r=>r.id===focus)??current[slot]
}
