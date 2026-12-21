import {earliestYear} from './range.ts'
import {useState} from 'react'
import {lifeNodes} from './lifePath.ts'
import {dateText,tickOf} from './centuries.ts'
import type {Emperor,Biography} from './history.ts'
import {PixelPortrait} from './PixelPortrait.tsx'

export function LifePath({spans,records,year,jump}:{spans:Emperor[],records:Biography[],year:number,jump:(year:number)=>void}){
 const ruler=spans[0]
 const nodes=lifeNodes(ruler,spans,records)
 const [index,pick]=useState(()=>nodes.reduce((best,n,i)=>Math.abs(n.year-year)<Math.abs(nodes[best].year-year)?i:best,0))
 if(!nodes.length)return null
 const active=nodes[index]??nodes[0]
 const start=tickOf(nodes[0].year)
 const duration=Math.max(1,tickOf(nodes.at(-1)!.year)-start)
 const pct=(y:number)=>(tickOf(y)-start)*100/duration
 return <section className="life-path">
 <h3>帝王一生</h3>
 <div className="life-current">
 <PixelPortrait row={ruler} age={active.age}/>
 <div><small>{active.phase}　{active.age!==undefined&&active.age>=0?(active.age?'约 '+active.age+' 岁':'出生年'):'年龄待考'}</small>
 <strong>{dateText(active.year)} 年 · {active.events.join('、')}</strong>
 {active.year>=earliestYear&&active.year<=1912?<button onClick={()=>jump(active.year)}>在画卷回看 ›</button>:<small>超出长卷年代范围</small>}</div></div>
 <div className="life-track" aria-hidden="true">
 {spans.map(r=><i key={r.year} style={{left:pct(r.year!)+'%',width:(pct(r.endYear!)-pct(r.year!))+'%'}}/>)}
 {nodes.map(n=><b key={n.year} data-active={n===active} style={{left:pct(n.year)+'%'}}/>)}
 </div>
 <div className="life-range"><span>{dateText(nodes[0].year)} 年</span><span>朱色为在位区间</span><span>{dateText(nodes.at(-1)!.year)} 年</span></div>
 <div className="life-stops">{nodes.map((n,i)=><button key={n.year} aria-pressed={n===active} onClick={()=>pick(i)}>{dateText(n.year)} · {n.events[0]}{n.events.length>1?' +'+(n.events.length-1):''}</button>)}</div>
 </section>
}
