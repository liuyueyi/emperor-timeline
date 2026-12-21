import {earliestTick} from './range.ts'
import {useState} from 'react'
import type {Entity} from './history.ts'
import {tickOf,calendar,dateText} from './centuries.ts'
import {reignLanes,type Reign} from './parallel.ts'
import './parallel.css'

type Props={rows:Entity[],runs:Reign[],year:number,current?:Reign,active?:string,go:(year:number,id:string)=>void}
export function Parallel({rows,runs,year,current,active,go}:Props){
 const [radius,span]=useState(10)
 const center=tickOf(year)
 const lanes=rows.filter(p=>p.scope!=='chuhan').map(p=>({p,bars:reignLanes(runs,p.id,center,radius)}))
 const options=lanes.flatMap(({p,bars})=>bars.map(({r})=>({p,r})))
 const selectRun=(r:Reign)=>go(Math.min(r.endYear,Math.max(year,r.year)),r.id)
 const move=(n:number)=>go(calendar(center+n),active??'')
 return <section className="parallel" aria-label="并行政权时间轴">
  <div className="parallel-head">
   <strong>政权并览</strong>
   <button disabled={center<=earliestTick} aria-label="上一年" onClick={()=>move(-1)}>‹</button>
   <b>{dateText(year)} 年</b>
   <button disabled={center>=1912} aria-label="下一年" onClick={()=>move(1)}>›</button>
   <select aria-label="查找并览任期" value="" onChange={e=>selectRun(options[Number(e.target.value)].r)}>
    <option disabled value="">查任期</option>
    {options.map(({p,r},i)=><option key={r.id+r.year} value={i}>{p.title} · {r.name} {r.restored?'复位 ':''}{r.rawDate} 年</option>)}
   </select>
   <select aria-label="并览跨度" value={radius} onChange={e=>span(Number(e.target.value))}>
    {[3,10,25].map(n=><option value={n} key={n}>前后 {n} 年</option>)}
   </select>
  </div>
  <div className="dyn-lane axis-lane"><small>当年在位</small><div>
   {[-radius,0,radius].map(d=><small key={d}>{dateText(calendar(center+d))}</small>)}
  </div></div>
  {lanes.map(({p,bars})=>{

   const now=bars.filter(b=>b.r.year<=year&&b.r.endYear>=year)
   return <div className="dyn-lane" key={p.id} data-active={active===p.id}>
    <div className="dyn-label">
     <button aria-pressed={active===p.id} onClick={()=>go(year,p.id)}>{p.title}</button>
     {now.map(({r})=><button key={r.id+r.year} aria-current={r===current} onClick={()=>go(year,r.id)}>{r.name}</button>)}
     {!now.length&&<small>暂无年表</small>}
    </div>
    <div className="dyn-track" style={{minHeight:30*(1+Math.max(0,...bars.map(b=>b.lane)))}}>
     {bars.map(({r,x,width,lane})=>{
      const label=r.name+(r.restored?' · 复位':'')+'　'+r.rawDate+' 年'
      return <button key={r.id+r.year} title={label} aria-label={label} aria-current={r===current}
       style={{left:x+'%',width:width+'%',top:lane*30+2}}
       onClick={()=>selectRun(r)}>{r.name}{r.restored?' · 复':''}</button>
     })}
     {!bars.length&&<small>此时段暂无在位记录</small>}
    </div>
   </div>
  })}
  <small>按年标示，重叠年份分行排列。点选在位者保留年份，点选其他任期跳到最近的在位年份。</small>
 </section>
}
