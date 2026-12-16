export interface Period {
  year?: number
  endYear?: number
  rawDate?: string
  approx?: boolean
}
export interface Entity extends Period {
  id:string
  sourceId?:string
  origin:string // repository path + JSON Pointer
  scope:string
  dynastyId?:string
  title?:string
  description?:string
  sourceIds:string[]
  raw:Record<string,unknown>
}
export interface Person extends Entity {name:string; role?:string}
export interface Emperor extends Person {
  polityId?:string
  polityName?:string
  regimeId?:string
  reignStart?:number
  reignEnd?:number
  birthYear?:number
  deathYear?:number
  portrait?:string
  biographyIds:string[]
  eventIds:string[]
  caseIds:string[]
}
export interface Biography extends Entity {personId:string; eventIds?:string[]; category?:string}
export interface HistoricalEvent extends Entity {personIds:string[]; placeIds:string[]; routeIds:string[]}
export interface HistoricalCase extends Entity {personIds:string[]; eventIds:string[]; openQuestions?:unknown}
export interface Place extends Entity {historicalName?:string;modernName?:string;latitude?:number;longitude?:number}
export interface Route extends Entity {coordinates:[number,number][];placeIds:string[];parentId?:string;eventIds:string[]}
export interface Boundary extends Entity {features:unknown[]}
export interface Link {from:string;to:string;relation:string;basis:'id'|'nested'|'name'|'name+year'|'name+coordinates'|'citation'}
export function period(value:unknown):Period {
  if(value==null)return {}
  const rawDate=String(value)
  const numeric=rawDate.replace(/^约/,'').replaceAll('前','-')
  const match=/^(-?\d+)(?:[-—至](-?\d+)|-\d{2}-\d{2})?$/.exec(numeric)
  if(!match)return {rawDate}
  return {rawDate,year:Number(match[1]),endYear:match[2]?Number(match[2]):undefined,
    ...(rawDate.startsWith('约')?{approx:true}:{})}
}
export function ordinal(year:number){
  if(!Number.isSafeInteger(year)||year===0)throw Error('非法年份 '+year)
  return year<0?year:year-1
}
export function atYear<T extends Period>(rows:T[],year:number){
  ordinal(year)
  return rows.filter(x=>x.year!=null&&x.year<=year&&year<=(x.endYear??x.year))
}

export function nominalAge(birth:number,death:number){
 const years=ordinal(death)-ordinal(birth)
 if(years<0)throw Error('卒年早于生年')
 return years+1
}
