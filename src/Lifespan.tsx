import {dateText} from './centuries.ts'
import type {Emperor} from './history.ts'
import {nominalAge} from './history.ts'

export function Lifespan({person,details=false}:{person:Emperor,details?:boolean}){
 const {birthYear,deathYear,raw}=person
 const otherDeath=typeof raw.alternateDeath==='number'?raw.alternateDeath:undefined
 const alt=typeof raw.alternateBirth==='number'?raw.alternateBirth:undefined
 const years=[birthYear,alt].filter((x):x is number=>x!=null)
 const source=String(raw.lifeSource??'')
 return <>
 <div className="lifespan">
 <span>出生 <b>{years.length?years.map(dateText).join(' 或 ')+' 年':'待考'}</b></span>
 <span>逝世 <b>{deathYear?[deathYear,otherDeath].filter(Boolean).map(dateText).join(' 或 ')+' 年':'待考'}</b></span>
 <span title="按卒年减生年加一估算，非周岁">享年 <b>{deathYear&&!otherDeath&&years.length?years.map(y=>nominalAge(y,deathYear)).join(' 或 ')+' 虚岁':'待考'}</b></span>
 </div>
 {details&&<details className="life-note"><summary>生卒依据与虚岁算法</summary>虚岁按所列卒年减生年加一估算。{String(raw.lifeNote??'')}
 <br/>生卒依据　{birthYear&&!Array.isArray(raw.references)&&person.biographyIds.length?'上游生平记录 ':''}
 {source.startsWith('https:')?<a href={source} target="_blank" rel="noreferrer">{String(raw.lifeTitle??'《历史图志》唐朝帝王表')}</a>:source}
 {Array.isArray(raw.lifeRecords)&&raw.lifeRecords.map(line=><div key={line}>{line}</div>)}
 {!source&&!deathYear&&!birthYear&&'暂无明确生卒记录'}
 {alt&&<> · <a href={String(raw.alternateSource)} target="_blank" rel="noreferrer">生年异说</a></>}</details>}
 </>
}
