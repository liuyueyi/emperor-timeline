import {earliestYear} from './range.ts'
import {calendar,tickOf} from './centuries.ts'
import type {Entity} from './history.ts'

export const firstTick=tickOf(earliestYear),lastTick=tickOf(1912),extent=lastTick-firstTick
export const scales=[1.75,2.5,3.5,5,8,12,20]
export function bandLayout(rows:Entity[],scale:number){
 const sorted=rows.filter(r=>r.year!=null&&r.endYear!=null&&r.year>=earliestYear&&r.endYear<=1912)
  .sort((a,b)=>a.year!-b.year!)
 return sorted.map((row,i)=>{
  const start=tickOf(row.year!),end=tickOf(row.endYear!)
  const before=sorted[i-1],after=sorted[i+1]
  const leftOverlap=before?Math.max(0,tickOf(before.endYear!)-start)*scale:0
  const rightOverlap=after?Math.max(0,end-tickOf(after.year!))*scale:0
  return {row,start,end,left:(start-firstTick)*scale,width:(end-start)*scale,
   leftOverlap,rightOverlap,gap:after?Math.max(0,tickOf(after.year!)-end)*scale:0}
 })
}
export function scrollYear(scroll:number,range:number){
 const t=firstTick+extent*scroll/range
 return Math.min(lastTick,Math.max(firstTick,Math.round(t)))||0
}
export function marks(scale:number){
 const step=[5,10,20,25,50,100].find(n=>n*scale>=68)??100
 const result:number[]=[]
 for(let t=firstTick;t<=lastTick;t++)if(calendar(t)%step===0||t===1)result.push(t)
 return result
}
