import type {Person,Emperor,Entity} from './history.ts'
import {allReigns,dateText,rulerTitle} from './centuries.ts'

export function depth(row:Entity){
 if('biographyIds' in row){
  const e=row as Emperor
  if(e.raw.chronology&&!e.raw.bio&&!e.biographyIds.length)return '仅有年表'
  if(e.birthYear&&e.deathYear&&e.biographyIds.length&&e.raw.intro&&e.description&&
   Array.isArray(e.raw.people)&&e.raw.people.length&&Array.isArray(e.raw.controversies)&&e.raw.controversies.length)return '完整档案'
 }
 return row.raw.bio||row.raw.intro&&!row.raw.chronology?'简要小传':'待考资料'
}
function group(p:Person){
 const role=p.role??''
 if(/医学|农学|地理|工艺|格物|天文历算|生活艺术/.test(role))return '医家与格物学者'
 if(/理学家|法师|僧人/.test(role))return '思想与宗教人物'
 if(['李白','杜甫','王维','苏轼','欧阳修','陆游'].includes(p.name)||/诗人|文学|词人|作家/.test(role))return '诗人文士'
 if(/郭子仪|李光弼|安禄山/.test(p.name)||/将|节度使|统帅|都督|元帅|都护/.test(role))return '军事人物'
 if(/相|尚书|御史|首辅|侍郎|大臣|政治/.test(role))return '政治人物'
 return '其他人物'
}
export const categories=['在位帝王','诗人文士','军事人物','政治人物','医家与格物学者','思想与宗教人物','其他人物','曾在位或后来即位']
export function worldAt(roster:Emperor[],people:Person[],year:number){
 const active=new Map(allReigns(roster).filter(r=>r.year<=year&&year<=r.endYear).map(r=>[r.id,r]))
 const rows=new Map<string,{p:Person,category:string,note:string}>()
 for(const p of people){
  if(p.name.includes('、'))continue
  const from=p.year??Number(p.raw.activeFrom)
  if(from<=year&&p.endYear&&year<=p.endYear)rows.set(p.name,{p,category:group(p),note:[p.role,p.rawDate,!p.year?'据活动记录':''].filter(Boolean).join(' · ')})
 }
 for(const p of roster){
  const reign=active.get(p.id)
  const start=Math.max(p.birthYear??Infinity,Number(p.raw.alternateBirth??-Infinity))
  const end=Math.min(p.deathYear??-Infinity,Number(p.raw.alternateDeath??Infinity))
  if(!reign&&(rows.get(p.name)?.category===categories[0]||year<start||year>end))continue
  rows.set(p.name,{p,category:reign?categories[0]:'曾在位或后来即位',note:rulerTitle(p)+' · '+(reign?'在位 '+reign.rawDate:dateText(p.birthYear)+'—'+dateText(p.deathYear))})
 }
 return [...rows.values()]
}
export function names(p:Person){
 return [p.name,...('biographyIds' in p?[rulerTitle(p as Emperor)]:[]),...p.name==='杨玉环'?['杨贵妃']:[]]
}
export function matchPerson(rows:Person[],scope:string,name:string){
 return rows.find(p=>p.scope===scope&&names(p).includes(name))
}
