import {earliestYear} from '../src/range.ts'
import {readFileSync} from 'node:fs'
import type {Person} from '../src/history.ts'

const root='data/upstream/chinese-history-atlas/original/data/'
type Volume={id:string,name:string,person?:string,era:string,src:string,meta:string,category?:string,collectionName?:string}
type Entry={year:string,event:string}
const scopes:Record<string,string>={司马相如:'xihan',扬雄:'xihan',班固:'donghan',曹植:'sanguo',陶渊明:'jin',张仲景:'donghan',郦道元:'beiwei',施耐庵:'ming',罗贯中:'ming'}
const eras:Record<string,string>={唐:'tang',五代两宋:'song',元:'yuan',明清:'qing'}
const fields:Record<string,string>={工艺营造:'工艺',医药本草:'医学',算历:'天文历算',地理博物:'地理',生活艺术:'生活艺术',农书:'农学'}
function parseYear(value:string){
 const m=/^约?(前?)(\d+)$/.exec(value)
 if(m)return Number(m[2])*(m[1]?-1:1)
}
export function addAuthors(people:Person[]){
 for(const section of ['shiwen','gewu','lixue','foxue']){
  const folder=root+section+'/'
  const index=JSON.parse(readFileSync(folder+'index.json','utf8'))
  for(const b of index.books as Volume[]){
   const name=b.person
   if(!name||people.some(p=>p.name===name||p.name.includes('（'+name+'）')))continue
   const origin=folder+b.src
   const book=JSON.parse(readFileSync(origin,'utf8'))
   const steps:Entry[]=book.timeline??[]
   // Publication, reprint and posthumous notices are not lifespan evidence.
   const born=steps.find(e=>e.event==='出生')
   const died=steps.find(e=>/^(卒$|去世)/.test(e.event))
   const dates=section==='shiwen'?b.meta.split('·')[0].trim().split('-'):[born?.year,died?.year]
   if(!dates[0]||!dates[1])continue
   const year=parseYear(dates[0]),endYear=parseYear(dates[1])
   if(!year||!endYear||endYear< earliestYear||endYear<year)continue
   const scope=scopes[name]??(section==='lixue'?'song':b.era==='明清'&&year<1600?'ming':eras[b.era])
   if(!scope)continue
   const field=fields[b.category??'']??'格物'
   const role=section==='shiwen'?'文学家':section==='lixue'?'理学家':section==='foxue'?'僧人':field
   const dated=steps.flatMap(e=>{
    const t=parseYear(String(e.year))
    return t&&year<=t&&t<=endYear?[[t,(String(e.year).includes('约')?'约 · ':'')+e.event]]:[]
   })
   const bio=section==='gewu'?name+'的相关著述见《'+b.name+'》。'+book.intro:book.intro
   people.push({id:'person:book-'+section+'-'+b.id,scope,name,title:name,role,year,endYear,
    rawDate:dates.join('—'),approx:dates.some(v=>v?.includes('约')),origin,sourceIds:[],dynastyId:'dynasty:'+scope,
    description:b.collectionName?'作品集 · '+b.collectionName:section==='shiwen'?b.meta:'相关典籍 · '+b.name,
    raw:{bio,steps:dated,era:b.era??'宋',source:section==='shiwen'?folder+'index.json · '+name:origin+' · timeline'}})
  }
 }
}
