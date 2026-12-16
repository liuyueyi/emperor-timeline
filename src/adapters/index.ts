import {period,type Entity,type Emperor,type Biography,type Person,type HistoricalEvent,type HistoricalCase,type Place,type Route,type Boundary} from '../history.ts'
export type Raw=Record<string,any>
export function base(a:Raw,scope:string,origin:string,id:string):Entity {
  return {id,scope,origin,sourceId:a.id,raw:a,title:a.title??a.name,
    description:a.description??a.summary??a.desc??a.note,sourceIds:[],
    approx:a.approx,...period(a.date??a.years??a.year)}
}
export function person(a:Raw,b:Entity):Person {
  const life=a.lifespan??a.birthDeath
  return {...b,name:a.name,role:a.role,...(life?period(life):{})}
}
export function emperor(a:Raw,b:Entity):Emperor {
  const {start,end}=a.reign
  const span=period(start+'—'+end)
  return {...person(a,b),...span,reignStart:span.year,reignEnd:span.endYear,
    title:a.templeName,portrait:a.portrait,biographyIds:[],eventIds:[],caseIds:[]}
}
const categories:Record<string,string>={出生:'出生',即位:'即位',登基:'即位',去世:'去世',病逝:'去世',退位:'退位',驾崩:'去世'}
export function biography(a:Raw,b:Entity,personId:string):Biography {
  return {...b,personId,category:a.category??categories[a.title]}
}
export function event(b:Entity):HistoricalEvent {
  return {...b,personIds:[],placeIds:[],routeIds:[]}
}
export function historicalCase(b:Entity):HistoricalCase {
  return {...b,personIds:[],eventIds:[],openQuestions:b.raw.openQuestions}
}
export function place(a:Raw,b:Entity):Place {
  return {...b,historicalName:a.name,modernName:a.modernName??a.modern,latitude:a.lat,longitude:a.lng}
}
export function route(a:Raw,b:Entity,parentId?:string):Route {
  return {...b,parentId,coordinates:a.points.map((p:Raw)=>[p.lng,p.lat]),placeIds:[],eventIds:[]}
}
export function boundary(a:Raw,b:Entity):Boundary {
  return {...b,features:a.features,raw:{type:a.type,meta:a.meta}}
}
