import {kinEvidence} from './kinEvidence.ts'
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

 const trace=(name:string)=>setDestination({scope:key,name})
 const branch=(p:Person)=>p.raw.state==='曲沃'?'晋':String(p.raw.state??p.scope)
 const key=branch(a)
 const target=destination.scope===key?destination.name:''
 const graph=useMemo(()=>family(key),[key])
 const center=local||a.name
 const evidence=a.raw.state&&typeof a.raw.state==='string'?kinEvidence(center):undefined
 const links=graph.get(center)??[]
 const pool=[...roster,...people].filter(p=>branch(p)===key)
 const find=(name:string)=>pool.find(p=>p.name===name)
 const subject=find(center)
 const runs=allReigns(roster.filter(p=>a.raw.state?branch(p)===key:p.polityId===a.polityId))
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
  <div className="family-tabs">{(['xia','shang','zhou'].includes(a.scope)?['王室世系','王位传承','人物往来']:['皇室家谱','皇位传承','人物往来']).map((s,i)=>
   <button key={s} aria-pressed={mode===i} onClick={()=>{show(i);visit('')}}>{s}</button>)}</div>
  {mode===0&&evidence&&<p className="kin-note">{evidence[0]} <a href={evidence[1]} target="_blank" rel="noreferrer">核对出处 ↗</a></p>}
  {mode===2?children:mode===1?<div className="succession">
   <p>按纪年起点排列，复位分段。相邻条目仅表示年表次序。{key==='齐'?'姜齐与田齐分属两支，田和列为诸侯时齐康公仍在世。':['韩','赵','魏'].includes(key)?'前403年以前列晋国卿族，前403年三家受封。':''}</p>
   {runs.map(r=><div key={r.id+r.year} data-current={a.id===r.id}>
    <button onClick={()=>{select(r.id);show(0)}}><PixelPortrait row={r}/><span>{r.name}{r.restored?' · 复位':''}<small>{rulerTitle(r)}</small></span></button>
    <button onClick={()=>go(r.year,r.id)}>{r.rawDate} 年 ↗</button>
   </div>)}
  </div>:!links.length?<div className="family-missing">
   {!evidence&&<p>{a.name}的亲属关系尚未核录。可查看本政权的在位年表或人物往来。</p>}
   <button className="read" onClick={()=>show(1)}>查看传承年表 →</button>
   {children}
  </div>:<>
   <div className="family-tree">
    {group(['父亲','母亲','祖父'])}
    <div className="family-center">
     {subject&&<PixelPortrait row={subject}/>}
     <div><b>{center}</b>{!local&&rulerTitle(a)!==center&&<small>{rulerTitle(a)}</small>}</div>
     {subject&&<button onClick={()=>read(subject)}>读档案 ›</button>}
    </div>
    {group(['丈夫','皇后','兄弟','姻亲','夫人','姊','弟'])}
    {group(['儿子','孙子'])}
   </div>
   {local&&<button className="read" onClick={()=>visit('')}>‹ 回到{a.name}</button>}
   <div className="family-route">
    <label>从{center}到<select aria-label="查找亲属路径" value={center===target?'':target} onChange={e=>trace(e.target.value)}>
     <option value="">选择宗亲</option>
     {[...graph.keys()].filter(n=>n!==center&&chain(graph,center,n).length).map(n=><option key={n}>{n}</option>)}
    </select></label>
    {path.length>1&&<div>{path.map(l=><button key={l.name} onClick={()=>jump(l.name)}>{l.role&&<small>→ {l.role} </small>}{l.name}</button>)}</div>}
   </div>
   <small>宗亲据文献、谱表与器铭整理，世系有异说。点选人物可沿亲属关系继续查看。</small>
   <p><a href={key===a.scope?sources[a.scope]:(a.raw.references as {url:string}[])?.[0]?.url} target="_blank" rel="noreferrer">世系图参考 ↗</a>　{['ming','qing'].includes(a.scope)&&<a href="https://www.dpm.org.cn/court/lineages.html" target="_blank" rel="noreferrer">故宫博物院 · 宫廷世系 ↗</a>}</p>
  </>}
 </section>
}
