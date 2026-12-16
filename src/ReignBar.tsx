import {titleOf} from './centuries.ts'
import {useEffect,useRef} from 'react'
import type {tangReigns} from './tang.ts'

type Run=ReturnType<typeof tangReigns>[number]
export function ReignBar({runs,current,go}:{runs:Run[],current?:Run,go:(year:number,id:string)=>void}){
 const viewport=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const el=viewport.current
  const active=el?.querySelector<HTMLElement>('[aria-current=true]')
  if(!el||!active)return
  const reveal=()=>{
   if(active.offsetLeft<el.scrollLeft||active.offsetLeft+active.offsetWidth>el.scrollLeft+el.clientWidth)
    el.scrollLeft=active.offsetLeft-(el.clientWidth-active.offsetWidth)/2
  }
  reveal()
  const observer=new ResizeObserver(reveal)
  observer.observe(el)
  observer.observe(active)
  return ()=>observer.disconnect()
 },[current?.id,current?.year,runs])
 return <section aria-label="帝王快捷导航" className="reigns">
  <b className="reign-label">帝王</b>
  <button className="edge" aria-label="前往首段" onClick={()=>go(runs[0].year,runs[0].id)}>‹</button>
  <div className="choices" ref={viewport}>
   {runs.map(r=>{
    const title=r.name==='武曌'?'武周':titleOf(r)
    const text=title+' '+r.name+(r.restored?' 复位':'')+' '+r.rawDate+'年'
    return <button key={r.id+r.year} title={text} aria-label={text} aria-current={r===current}
     onClick={()=>go(r.year,r.id)} >
     <b>{title}{r.restored&&<sup>复</sup>}</b><small>{r.name}</small>
    </button>
   })}
  </div>
  <button className="edge" aria-label="前往末段" onClick={()=>go(runs.at(-1)!.year,runs.at(-1)!.id)}>›</button>
 </section>
}
