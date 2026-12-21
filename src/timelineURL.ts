import {earliestYear} from './range.ts'
import type {Entity} from './history.ts'

export function timelineURL(href:string,year:number,world:boolean,polity?:string,record?:Entity,landing=false){
 const url=new URL(href)
 const start=record?.year
 const inPeriod=start&&year>=start&&year<=(record?.endYear??start)
 const target=start&&start>=earliestYear&&start<=1912&&!inPeriod?start:year
 const wide=world||target<618||target>907||!!(record?.scope&&record.scope!=='tang')
 const regime=(record&&"polityId" in record&&typeof record.polityId==="string"?record.polityId:undefined)??record?.dynastyId??(target===year?polity:undefined)
 url.searchParams.set('year',String(target))
 url.searchParams.set('view',wide?'world':'tang')
 if(wide&&regime)url.searchParams.set('polity',regime)
 else url.searchParams.delete('polity')
 if(record)url.searchParams.set('record',record.id)
 else url.searchParams.delete('record')
 if(record&&landing)url.searchParams.set('card','1')
 else url.searchParams.delete('card')
 return url.href
}
