import {memo,useEffect,useRef} from 'react'
import type {Emperor} from './history.ts'
export type Era={name:string,year:number,endYear:number,focus:string}
export const Eras=memo(function Eras({eras,year,runs,go}:{eras:Era[],year:number,runs:Emperor[],go:(y:number,id?:string)=>void}){
 const rail=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const el=rail.current
  const current=el?.querySelectorAll<HTMLElement>('[aria-current=true]')
  if(!el||!current?.length)return
  const first=current[0],last=current[current.length-1]
  const reveal=()=>{el.scrollLeft=(first.offsetLeft+last.offsetLeft+last.offsetWidth-el.clientWidth)/2}
  reveal()
  const observer=new ResizeObserver(reveal)
  observer.observe(el)
  return ()=>observer.disconnect()
 },[year])
 return <section className="eras" aria-label="年号时间轴"><b title="按年并列，同年可多次改元">年号</b><div ref={rail}>
 {eras.map(e=>{
  const active=year>=e.year&&year<=e.endYear
  return <button key={e.name+e.year} aria-current={active}
   title={e.name+' · '+e.year+'—'+e.endYear+' 年'}
   onClick={()=>go(e.year,runs.find(r=>r.name===e.focus)?.id)}>
   {e.name}<small>{active&&e.name!=='去号称元'?(year===e.year?'元':year-e.year+1)+(e.name==='天宝'&&year>=744||e.name==='至德'?'载':'年'):e.year}</small>
  </button>
 })}
 </div></section>
})
