import type {Entity,Emperor,Person,Biography,HistoricalEvent} from './history.ts'
import {dateText,rulerTitle} from './centuries.ts'

type Props={item:Person,data:{roster:Emperor[],events:Entity[],biographies:Biography[]},read:(row:Entity)=>void}
export function PersonReading({item,data,read}:Props){
 const {raw,name,scope,id}=item
 const aliases=id==='person:tang-p-yangguifei'?[name,'杨贵妃']:[name]
 const matches=data.roster.filter(r=>r.name===name&&r.scope===scope)
 const notes=data.roster.filter(r=>r.scope===scope&&Array.isArray(r.raw.people)).flatMap(r=>
  (r.raw.people as {name:string,note?:string}[]).filter(p=>aliases.includes(p.name)&&p.note).map(p=>({r,note:p.note})))
 const events=data.events.filter(e=>(e as HistoricalEvent).personIds?.includes(id)||
  (e.scope===scope&&Array.isArray(e.raw.participants)&&e.raw.participants.some(n=>aliases.includes(n))))
 const mentions=data.biographies.filter(b=>b.scope===scope&&!matches.some(r=>r.id===b.personId)&&aliases.some(n=>b.title?.includes(n)||b.description?.includes(n)))
 const bio=typeof raw.bio==='string'?raw.bio:''
 const feats=Array.isArray(raw.feats)?raw.feats.filter(t=>typeof t==='string'):[]
 return <section className="person-reading">
  <p className="lead">{String(raw.intro??item.description??'')}</p>
  {bio&&<><h3>{raw.profileOrigin?'人物小传 · 补录':'人物小传'}</h3><p style={{whiteSpace:'pre-line'}}>{bio}</p></>}
  {Array.isArray(raw.steps)&&raw.steps.length>0&&<><h3>生平纪事</h3>{raw.steps.map(([year,text],i)=><p key={i}><time>{dateText(year)} 年</time>　{text}</p>)}</>}
  {feats.length>0&&<><h3>主要事迹</h3><ul>{feats.map((t,i)=><li key={i}>{t}</li>)}</ul></>}
  {matches.map(r=><button className="entry" key={r.id} onClick={()=>read(r)}>查看{rulerTitle(r)}在位与生平 →</button>)}
  {notes.length>0&&<h3>帝王档案中的记载</h3>}
  {notes.map(({r,note},i)=><div key={i}><p>{note}</p><button className="read" onClick={()=>read(r)}>见 {rulerTitle(r)} · {r.name} →</button></div>)}
  {events.length>0&&<h3>相关事件</h3>}
  {events.map(e=><button className="entry" key={e.id} onClick={()=>read(e)}>{dateText(e.year)}　{e.title} →</button>)}
  {mentions.length>0&&<h3>提及此人的生平纪事</h3>}
  {mentions.map((b,i)=><details key={b.id} open={!bio&&!notes.length&&i===0}><summary>{dateText(b.year)}　{b.title}</summary><p>{b.description}</p><button className="read" onClick={()=>read(b)}>查看相关纪事 →</button></details>)}
 </section>
}
