import {useState,useMemo} from 'react'
import type {Emperor,Person,Entity} from './history.ts'
import {allReigns,rulerTitle} from './centuries.ts'
import {family,chain,sources} from './lineage.ts'
import {PixelPortrait} from './PixelPortrait.tsx'
import './family.css'

type Props={a:Emperor,roster:Emperor[],people:Person[],read:(p:Entity)=>void,go:(year:number,id:string)=>void,select:(id:string)=>void,children:React.ReactNode}
export function Family({a,roster,people,read,go,select,children}:Props){
 const [mode,show]=useState(0)
 const [relative,setRelative]=useState({id:a.id,name:''})
 const local=relative.id===a.id?relative.name:''
 const visit=(name:string)=>setRelative({id:a.id,name})
 const [destination,setDestination]=useState({scope:a.scope,name:''})
 const target=destination.scope===a.scope?destination.name:''
 const trace=(name:string)=>setDestination({scope:a.scope,name})
 const graph=useMemo(()=>family(a.scope),[a.scope])
 const center=local||a.name
 const links=graph.get(center)??[]
 const pool=[...roster,...people].filter(p=>p.scope===a.scope)
 const find=(name:string)=>pool.find(p=>p.name===name)
 const subject=find(center)
 const runs=allReigns(roster.filter(p=>p.polityId===a.polityId))
 const path=chain(graph,center,target)
 function jump(name:string){
  const p=find(name)
  if(p&&'biographyIds' in p){visit('');select(p.id)}
  else visit(name)
 }
 function group(roles:string[]){
  const members=links.filter(l=>roles.includes(l.role))
  return members.length?<div className="relatives">{members.map(({name,role})=>{
   const p=find(name)
   return <button key={name} onClick={()=>jump(name)}>{p&&<PixelPortrait row={p}/>}<span><small>{role}</small><b>{name}</b></span></button>
  })}</div>:null
 }
 return <section className="family">
  <div className="family-tabs">{['皇室家谱','皇位传承','人物往来'].map((s,i)=>
   <button key={s} aria-pressed={mode===i} onClick={()=>{show(i);visit('')}}>{s}</button>)}</div>
  {mode===2?children:mode===1?<div className="succession">
   <p>按本政权在位起年排列，复位分段。相邻条目仅表示年表次序。</p>
   {runs.map(r=><div key={r.id+r.year} data-current={a.id===r.id}>
    <button onClick={()=>{select(r.id);show(0)}}><PixelPortrait row={r}/><span>{r.name}{r.restored?' · 复位':''}<small>{rulerTitle(r)}</small></span></button>
    <button onClick={()=>go(r.year,r.id)}>{r.rawDate} 年 ↗</button>
   </div>)}
  </div>:!links.length?<div className="family-missing">
   <p>{a.name}的亲属关系尚未核录。可查看本政权的在位年表或人物往来。</p>
   <button className="read" onClick={()=>show(1)}>查看皇位传承 →</button>
   {children}
  </div>:<>
   <div className="family-tree">
    {group(['父亲','母亲'])}
    <div className="family-center">
     {subject&&<PixelPortrait row={subject}/>}
     <div><b>{center}</b><small>{local?'宗室成员':rulerTitle(a)}</small></div>
     {subject&&<button onClick={()=>read(subject)}>读档案 ›</button>}
    </div>
    {group(['丈夫','皇后','兄弟'])}
    {group(['儿子'])}
   </div>
   {local&&<button className="read" onClick={()=>visit('')}>‹ 回到{a.name}</button>}
   <div className="family-route">
    <label>从{center}到<select aria-label="查找亲属路径" value={center===target?'':target} onChange={e=>trace(e.target.value)}>
     <option value="">选择宗亲</option>
     {[...graph.keys()].filter(n=>n!==center).map(n=><option key={n}>{n}</option>)}
    </select></label>
    {path.length>1&&<div>{path.map(l=><button key={l.name} onClick={()=>jump(l.name)}>{l.role&&<small>→ {l.role} </small>}{l.name}</button>)}</div>}
   </div>
   <small>仅列已核录的帝王主支和部分宗亲。点选人物可沿亲属关系继续查看。</small>
   <p><a href={sources[a.scope]} target="_blank" rel="noreferrer">世系图参考 ↗</a>　{a.scope!=='tang'&&<a href="https://www.dpm.org.cn/court/lineages.html" target="_blank" rel="noreferrer">故宫博物院 · 宫廷世系 ↗</a>}</p>
  </>}
 </section>
}
