import {readFileSync} from 'node:fs'
import type {Person} from '../src/history.ts'

export function addTangWorld(people:Person[]){
 const path='data/local/tang-world.json'
 const records=JSON.parse(readFileSync(path,'utf8'))
 for(const name of Object.keys(records)){
  const r=records[name]
  const origin=path+'#/'+name
  let person=people.find(p=>p.scope==='tang'&&p.name===name)
  if(!person){
   if(!r.key)throw Error('Missing person '+name)
   person={name,title:name,id:'person:tang-p-'+r.key,scope:'tang',dynastyId:'dynasty:tang',origin,sourceIds:[],role:r.role,year:r.year,endYear:r.endYear,rawDate:r.rawDate,raw:{}}
   people.push(person)
  }
  const refs=r.volume?[{title:'《旧唐书》卷'+r.volume,url:'https://zh.wikisource.org/wiki/舊唐書/卷'+r.volume}]:r.references
  Object.assign(person.raw,{steps:r.steps,activeFrom:r.from,profileOrigin:origin})
  if(refs)person.raw.references=refs
  if(r.bio)person.raw.bio=r.bio
 }
}
