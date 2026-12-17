import type {Emperor,Entity,Person} from './history.ts'
import {dateText,tickOf} from './centuries.ts'
import {categories,depth,worldAt,matchPerson,names} from './world.ts'
import {PixelPortrait} from './PixelPortrait.tsx'

type Data={roster:Emperor[],people:Person[],events:Entity[],routes:Entity[],markers:Entity[]}
type Props={data:Data,read:(p:Entity)=>void}
export function World({data,year,read,query,search}:Props&{year:number,query:string,search:(s:string)=>void}){
 const all=worldAt(data.roster,data.people,year)
 const news=data.events.filter(e=>e.year===year&&Array.isArray(e.raw.participants))
 const rows=all.filter(({p,category,note})=>[...names(p),category,note].some(s=>s.includes(query.trim())))
 return <section className="world-list">
 <div className="record-head"><b>此时天下</b><h2>{dateText(year)} 年 · {all.length} 人</h2>按生卒、在位或有据活动区间收录，含首尾年。年龄按年差估算。称号用于识别，地名指事件发生地。</div>
 <input className="filter" type="search" placeholder="搜索姓名、身份或分类" aria-label="搜索同时代人物" value={query} onChange={e=>search(e.target.value)}/>
 {categories.map(c=>{
  const list=rows.filter(r=>r.category===c)
  return list.length?<section key={c}><h3>{c}　<small>{list.length}</small></h3>
  {list.map(({p,note})=>{
   const birth='biographyIds' in p?(p as Emperor).birthYear:p.year
   const age=birth&&birth<=year&&!p.raw.alternateBirth?tickOf(year)-tickOf(birth):undefined
   const event=news.find(e=>e.scope===p.scope&&names(p).some(n=>(e.raw.participants as string[]).includes(n)))
   const place=event?.sourceId&&data.markers.find(m=>m.sourceId===event.sourceId)
   const step=Array.isArray(p.raw.steps)&&p.raw.steps.find(r=>r[0]===year)
   return <div className="world-person" key={p.id}>
    <button className="world-row" onClick={()=>read(p)}>
     <PixelPortrait row={p} age={age}/>
     <span><strong>{p.name}</strong><small>{note}</small></span>
     <span>{age!==undefined&&<b>约 {age} 岁</b>}<small>{depth(p)} ›</small></span>
    </button>
    {step&&<p>{step[1]}</p>}
    {event&&<button className="world-event" onClick={()=>read(event)}>关联事件 · {event.title}{place&&'historicalName' in place?' · '+place.historicalName:''} ›</button>}
   </div>
  })}</section>:null
 })}
 {!rows.length&&<p>{all.length?'未找到匹配的人物。':'本年暂无可确认的在世人物。'}</p>}
 </section>
}

const pairs=[
 ['李白','杜甫','洛阳相识'],['郭子仪','李光弼','河北协同作战'],['杨玉环','杨国忠','杨氏宗亲'],
 ['李隆基','杨玉环','帝妃'],['李隆基','杨国忠','君臣'],['李隆基','李白','召入长安'],['李隆基','李亨','父子'],
 ['李亨','李豫','父子'],['李豫','李适','父子'],['李世民','李渊','父子'],['李世民','李治','父子']
]
import {family} from './lineage.ts'
export function Connections({data,p,read}:Props&{p:Person}){
 const pool=[...data.roster,...data.people]
 const aliases=names(p)
 const events=data.events.filter(e=>e.scope===p.scope&&Array.isArray(e.raw.participants)&&e.raw.participants.some(n=>aliases.includes(n)))
 const edges=new Map<Person,string>()
 function add(n:string,why:string){
  const target=matchPerson(pool,p.scope,n)
  if(target&&target.name!==p.name)edges.set(target,why)
 }
 for(const event of events)for(const n of event.raw.participants as string[])add(n,'同见于《'+event.title+'》')
 for(const r of data.roster)if(r.scope===p.scope&&Array.isArray(r.raw.people)&&r.raw.people.some(x=>aliases.includes(x.name)))add(r.name,'见于其人物档案')
 if(p.scope==='tang')for(const [a,b,label] of pairs)if(a===p.name||b===p.name)add(a===p.name?b:a,label)
 for(const link of family(p.scope).get(p.name)??[])add(link.name,link.role)
 const routes=data.routes.filter(r=>r.scope===p.scope&&(aliases.some(n=>r.title?.includes(n))||events.some(e=>e.title&&r.title?.includes(e.title))))
 const places=data.markers.filter(m=>m.sourceId&&events.some(e=>e.sourceId===m.sourceId))
 return <>
 {edges.size>0&&<><h3>人物关联</h3><div className="chapter-links">{[...edges].map(([r,label])=><button key={r.id} onClick={()=>read(r)}>{r.name} · {label}</button>)}</div></>}
 {(routes.length>0||places.length>0)&&<><h3>相关地点与路线</h3>{[...routes,...places].map(r=><button className="entry" key={r.id} onClick={()=>read(r)}>{r.title??String('historicalName' in r?r.historicalName:r.raw.place)} →</button>)}</>}
 </>
}
