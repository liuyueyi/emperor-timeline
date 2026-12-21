import type {Entity,Emperor} from './history.ts'
import {atYear} from './history.ts'
import {rulerTitle} from './centuries.ts'

export function queryYear(input:string){
 const value=input.trim().replace(/^公元/,'').replace(/^前/,'-').replace(/年$/,'')
 return /^-?\d+$/.test(value)?Number(value):undefined
}

export function membersOf<T extends Emperor>(row:Entity,runs:T[]){
 return runs.filter(r=>r.polityId===row.id||row.scope==='chuhan'&&['chu','hanwang'].includes(r.scope))
}

export function findPolities(rows:Entity[],runs:Emperor[],query:string){
 const year=queryYear(query)
 const term=query.trim().replace(/^(?!南北朝$|南朝$|北朝$)(.+)朝$/,'$1')
 const results=[]
 for(const row of rows){
  if(year!==undefined&&(!year||!atYear([row],year).length))continue
  const members=membersOf(row,runs)
  if(term==='南朝'||term==='北朝'){
   if(row.raw.group!=='南北朝'||(row.raw.lane===0)!==(term==='南朝'))continue
   results.push({row,matching:[],count:members.length})
   continue
  }
  const matching=year===undefined?members.filter(r=>term&&[r.name,r.title,rulerTitle(r),r.polityName].some(v=>v?.includes(term))):atYear(members,year)
  if(year===undefined&&!matching.length&&![row.title,row.raw.state?String(row.raw.state)+'国':'',row.title==='战国齐'?'田齐':row.title==='齐国'?'姜齐':'',String(row.raw.group??'')].some(v=>v?.includes(term)))continue
  results.push({row,matching,count:new Set(members.map(r=>r.id)).size})
 }
 return results.sort((a,b)=>a.row.year!-b.row.year!)
}
