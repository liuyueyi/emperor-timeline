import type {allReigns} from './centuries.ts'
import {tickOf} from './centuries.ts'
export type Reign=ReturnType<typeof allReigns>[number]

// Inclusive years. Overlapping reigns get their own lane, even for one year.
export function reignLanes(runs:Reign[],id:string,center:number,radius:number){
 const ends:number[]=[]
 const left=center-radius,right=center+radius,count=2*radius+1
 return runs.filter(r=>r.polityId===id&&tickOf(r.year)<=right&&tickOf(r.endYear)>=left).map(r=>{
  const start=tickOf(r.year),end=tickOf(r.endYear)
  let lane=ends.findIndex(e=>e<start)
  if(lane<0)lane=ends.length
  ends[lane]=end
  const from=Math.max(left,start),to=Math.min(right,end)
  return {r,lane,x:100*(from-left)/count,width:100*(to-from+1)/count}
 })
}
