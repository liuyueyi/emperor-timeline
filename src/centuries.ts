import {earliestYear} from './range.ts'
import type {Emperor,Entity} from './history.ts'
import {tangReigns} from './tang.ts'
// The slider's zero represents 1 BCE. Historical entities retain signed years.
export const calendar=(tick:number)=>Math.floor(tick)<=0?Math.floor(tick)-1:Math.floor(tick)
export const tickOf=(year:number)=>year<0?year+1:year
export const dateText=(year?:number)=>year==null?'待考':year<0?'前'+(-year):String(year)
export function allReigns(roster:Emperor[]){
 return tangReigns(roster).map(r=>({...r,rawDate:(r.approx?"约":"")+dateText(r.year)+(r.year===r.endYear?'':'—'+dateText(r.endYear))}))
}
export function eraLabel(scope:string){
 return ({xia:'夏',shang:'商',zhou:'周',qin:'秦',xihan:'西汉',donghan:'东汉',xin:'新',sanguo:'三国',jin:'晋',sui:'隋',tang:'唐',wudai:'五代',song:'宋',yuan:'元',ming:'明',qing:'清'} as Record<string,string>)[scope]??''
}
export const titleOf=(p:Emperor)=>(p.title??'').replace(/^无（(.+)）$/,'$1')
export function rulerTitle(p:Emperor){
 if(p.name==='武曌')return '武则天'
 const title=titleOf(p),prefix=p.polityName??p.regimeId?.split(':').at(-1)??eraLabel(p.scope)
 if(p.scope==="hanwang"||p.scope==="qing")return p.scope==="qing"&&!title.startsWith("清")?"清"+title:title
 if(p.scope==='zhou')return ['西周','东周'].includes(prefix)?'周'+title:title
 return title.startsWith(prefix)||p.scope==='wudai'?title:prefix+title
}

// A historical period is a navigation aid, never a ruler's affiliation.
export function choosePolity(rows:Entity[],present:Emperor[],preferred:string){
 const eligible=rows.filter(p=>p.scope!=='chuhan')
 const continuation:Record<string,string>={'polity:秦国':'polity:战国秦','polity:战国秦':'polity:秦国','polity:战国楚':'polity:楚国','polity:楚国':'polity:战国楚','polity:齐国':'polity:战国齐','polity:战国齐':'polity:齐国'}
 return eligible.find(p=>p.id===preferred)
  ??eligible.find(p=>p.id===continuation[preferred])
  ??eligible.find(p=>p.id==='dynasty:qin')
  ??eligible.find(p=>p.id==='polity:战国秦'&&!eligible.some(q=>q.title==='东周'))
  ??eligible.find(p=>present.some(r=>r.polityId===p.id))
  ??eligible[0]??rows[0]
}

// Both endpoints are calendar years. Tick arithmetic skips the absent year zero.
export function dynastyProgress(time:number,polity?:Pick<Entity,'year'|'endYear'>){
 if(polity?.year==null||polity.endYear==null)return .5
 const start=Math.max(tickOf(earliestYear),tickOf(polity.year))
 const end=Math.min(1912,tickOf(polity.endYear))
 if(end<start)return .5
 return Math.max(0,Math.min(1,(time-start)/Math.max(1,end-start)))
}

export function polityLabel(r:Emperor){
 if(r.polityId==='dynasty:xia')return '夏（先秦）'
 if(r.polityId==='regime:jin:夏')return '夏（十六国）'
 return r.polityName||r.scope
}
