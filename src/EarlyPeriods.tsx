import {useRef,useLayoutEffect} from 'react'
import type {Entity} from './history.ts'
import {courts} from './stateDesign.ts'
import {dateText} from './centuries.ts'
import {MapPin,Network} from 'lucide-react'

const periods=[
 ['夏',-2070,'dynasty:xia'],['商',-1600,'dynasty:shang'],['西周',-1046,'polity:西周'],
 ['春秋',-770,'polity:东周'],['战国',-475,'polity:东周']
] as const

export function EarlyPeriods({year,go,lineage,atlas}:{year:number,go:(year:number,id:string)=>void,lineage:()=>void,atlas:()=>void}){
 const current=periods.filter(([,start])=>year>=start).at(-1)??periods[0]
 const note=year< -2070?'治水传说 · 约前2070年进入夏代':year< -841?'早期年代为推定，未能系年的君主见世系。':
  year< -827?'共和行政 · 周厉王出奔后，王位暂缺。':year< -770?'西周晚期 · 前770年平王东迁':
  year< -475?'春秋 · 诸侯色带仅标示所录君主的在位时段。':'战国 · 前256年周王朝终结，前221年秦统一。'
 return <section className="early-note" aria-label="先秦分期">
  <div className="early-steps">{periods.map(p=><button key={p[0]} aria-current={current===p?'step':undefined}
   onClick={()=>go(p[1],p[2])}><b>{p[0]}</b><small>{p[1]< -841?'约':''}{dateText(p[1])}</small></button>)}</div>
  <span>{note}</span>
  <div className="early-actions"><button onClick={lineage}><Network/>查看世系 ›</button><button onClick={atlas}><MapPin/>舆图</button></div>
 </section>
}

export function StatesStrip({rows,year,active,go,open}:{rows:Entity[],year:number,active?:string,go:(year:number,id:string)=>void,open:()=>void}){
 const strip=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const box=strip.current,button=box?.querySelector<HTMLElement>('[aria-pressed=true]')
  if(box&&button)box.scrollLeft+=button.getBoundingClientRect().left-box.getBoundingClientRect().left-(box.clientWidth-button.offsetWidth)/2
 },[active,rows])
 const options=rows.filter(p=>p.raw.state||p.title==='东周'||p.title==='西周')
 if(!options.length)return null
 return <section className="state-switch" aria-label="列国切换">
  <b>同年列国</b>
  <div ref={strip}>{options.map(p=>{
   const state=String(p.raw.state??p.title)
   const name=p.title==='齐国'?'姜齐':p.title==='战国齐'?'田齐':state==='赵'&&year>=-227?'代':state+(['韩','赵','魏'].includes(state)&&year< -403?'氏':'')
   return <button key={p.id} aria-pressed={p.id===active} onClick={()=>go(year,p.id)} style={{borderBottomColor:'#'+(courts[state]?.silk??'846d50')}}>{name}</button>
  })}</div>
  <button onClick={open}>家谱</button>
 </section>
}
