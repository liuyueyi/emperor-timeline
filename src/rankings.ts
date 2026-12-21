import {allReigns} from './centuries.ts'
import {ordinal,type Emperor} from './history.ts'

export const metrics=['在位跨度','寿命','登基年龄']
export const rankingFiles=['reign-length.html','lifespan.html','accession-age.html']
export function rankRulers(selected:Emperor[],metric:number,asc=false){
  const totals=new Map<string,number>()
  for(const r of allReigns(selected)){
   if(r.year&&r.endYear&&r.endYear>=r.year)
    totals.set(r.id,(totals.get(r.id)??0)+ordinal(r.endYear)-ordinal(r.year))
  }
  return selected.flatMap(r=>{
   if(r.approx||r.raw.attested||(metric!==0&&r.raw.alternateBirth))return []
   const end=metric===1?r.deathYear:r.year
   const value=metric===0?totals.get(r.id):end&&r.birthYear?ordinal(end)-ordinal(r.birthYear):undefined
   return value!=null&&value>=0?[{r,value}]:[]
  }).sort((a,b)=>asc?a.value-b.value:b.value-a.value)
}
