import {useState,useEffect} from 'react'
import type {Entity} from './history.ts'
import {dateText} from './centuries.ts'
import {topics,periods} from './readings.ts'
function load(key:string):string[]{
 try{
  const rows=JSON.parse(localStorage.getItem(key)??'[]')
  if(Array.isArray(rows))return rows.filter(r=>typeof r==='string')
 }catch{}
 return []
}
export function useShelf(item?:Entity){
 const [saved,save]=useState(()=>load('diji.saved'))
 const [recent,record]=useState(()=>load('diji.recent'))
 const [local,available]=useState(true)
 useEffect(()=>{if(item)record(old=>[item.id,...old.filter(id=>id!==item.id)].slice(0,40))},[item?.id])
 useEffect(()=>{
  try{
   localStorage.setItem('diji.saved',JSON.stringify(saved))
   localStorage.setItem('diji.recent',JSON.stringify(recent))
  }catch{available(false)}
 },[saved,recent])
 function toggle(id:string){save(old=>old.includes(id)?old.filter(x=>x!==id):[id,...old])}
 return {saved,recent,local,toggle,clear:()=>record([])}
}
const categories:[string,RegExp][]=[['盛世与中兴',/盛世|之治|中兴|治世/],['战争与变局',/战|起义|之乱|事变|之变|征讨|北伐|南征|之役/],['改革与制度',/变法|改革|新政|改制|科举|税法|均田|摊丁|改土归流/]]
export function Shelf({rows,shelf,read}:{rows:Entity[],shelf:ReturnType<typeof useShelf>,read:(r:Entity)=>void}){
 const lookup=new Map(rows.map(r=>[r.id,r]))
 const links=(records:Entity[],labels?:string[])=>records.map((r,i)=><button className="entry" key={r.id} onClick={()=>read(r)}>{r.year?dateText(r.year)+' 年 · ':''}{labels?.[i]??r.title}{'name' in r&&r.title!==r.name?' '+r.name:''} ›</button>)
 const records=(ids:string[],labels?:string[])=>links(ids.flatMap(id=>lookup.get(id)??[]),labels)
 return <>
 <h3>历史专题 · {topics.length} 篇</h3>
 {periods.map(p=><details key={p}><summary>{p} · {topics.filter(t=>t.period===p).length} 篇</summary>
 {topics.filter(t=>t.period===p).map(t=><details key={t.title}><summary>{t.title} · {t.keys.length} 章</summary><p>{t.intro}</p>{records(t.keys,t.notes?.map(n=>n.title))}</details>)}
 </details>)}
 <h3>跨朝代选读</h3>
 {categories.map(([name,pattern])=>{
  const events=rows.filter(r=>r.id.startsWith('event:')&&pattern.test(r.title??'')).sort((a,b)=>(a.year??0)-(b.year??0))
  return <details key={name}><summary>{name} · {events.length}</summary>{links(events)}</details>
 })}
 <h3>我的收藏</h3>
 <small>{shelf.local?'收藏与最近 40 条阅读记录保存在当前浏览器。':'浏览器无法保存，记录仅在当前页面有效。'}</small>
 {shelf.saved.length?records(shelf.saved):<p>在档案内点击「收藏」即可加入。</p>}
 <h3>最近阅读</h3>{shelf.recent.length?<><button className="read" onClick={shelf.clear}>清空阅读记录</button>{records(shelf.recent)}</>:<p>暂无阅读记录。</p>}
 </>
}
