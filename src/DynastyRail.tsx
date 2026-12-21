import {earliestYear} from './range.ts'
import {memo,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {ChevronLeft,ChevronRight} from 'lucide-react'
import {calendar,dateText,tickOf} from './centuries.ts'
import {bandLayout,extent,firstTick,lastTick,marks,scrollYear} from './rail.ts'
import type {Entity,Emperor} from './history.ts'
import './rail.css'

type Props={time:number,scale:number,rows:Entity[],active?:string,runs:Emperor[],events:Entity[],
 select:(t:number,id?:string)=>void,pause:()=>void,zoom:(direction:number)=>void}
const colors=['#c4b5a1','#d7b196','#b6c7bb','#cebcd0','#cdbb90','#efbc70','#d6ae96','#b9c9b4','#adbfca','#e2aa8b','#c4b8a6']
function bandColor(id:string){
 let code=0
 for(const ch of id)code=(code*31+ch.charCodeAt(0))>>>0
 return colors[code%colors.length]
}
const Bands=memo(function Bands({scale,rows,active,runs,events,select}:Pick<Props,'scale'|'rows'|'active'|'runs'|'events'|'select'>){
 const bands=useMemo(()=>bandLayout(rows,scale),[rows,scale])
 return <>
 {bands.map(({row,start,end,left,width})=>{
  const range=(row.approx?"约":"")+dateText(row.year)+' — '+dateText(row.endYear)
  const name=row.title+' '+range+' 年'
  const first=runs.find(e=>e.polityId===row.id&&e.year!<=row.year!&&e.endYear!>=row.year!)
  const full=width>=125+row.title!.length*17
  return <div key={row.id}>
   <div className="period" data-caption={name} data-active={active===row.id} style={{left,width,top:22+Number(row.raw.lane)*27,backgroundColor:bandColor(row.id)}}
    title={name+' · 点击色带定位年份，点击朝代名回到起始年'} data-dynasty={row.id}>
    <button aria-current={active===row.id} aria-label={name} onClick={()=>select(start,first?.id??row.id)}
     style={{maxWidth:width}}><b>{width>=row.title!.length*15?row.title:width>=16?({西楚:"楚",汉王政权:"汉",南梁:"梁",南陈:"陈",刘宋:"宋",南齐:"齐"} as Record<string,string>)[row.title!]??"·":""}</b>{full&&<small>{range}</small>}</button>
    <div className="regnal-marks" aria-hidden="true">
    {runs.filter(e=>e.polityId===row.id&&tickOf(e.year!)>start&&tickOf(e.year!)<end).map(e=>
     <i key={e.id+e.year} style={{left:(tickOf(e.year!)-start)*scale}}/>)}
    </div>
   </div>
  </div>
 })}
 {marks(scale).map(t=><span className="century-mark" key={t} style={{left:(t-firstTick)*scale}}>{dateText(calendar(t))}</span>)}
 {events.map(e=>e.year!=null&&e.year>=earliestYear&&e.year<=1912&&<i key={e.id} className="event-gem"
  title={dateText(e.year)+' 年 · '+e.title} data-tick={tickOf(e.year)} style={{left:(tickOf(e.year)-firstTick)*scale}}/>)}
 </>
})

export function DynastyRail(props:Props){
 const {time,scale,select,pause,zoom}=props
 const port=useRef<HTMLDivElement>(null),track=useRef<HTMLDivElement>(null)
 const [size,resize]=useState(0)
 const drag=useRef<{x:number,scroll:number,moved:boolean}|null>(null)
 const suppress=useRef(false)
 const expected=useRef(0),manual=useRef<number|undefined>(undefined)
 const handlers=useRef({pause,zoom})
 useLayoutEffect(()=>{handlers.current={pause,zoom}})
 useLayoutEffect(()=>{
  const el=port.current!
  const observer=new ResizeObserver(()=>resize(el.clientWidth))
  observer.observe(el)
  resize(el.clientWidth)
  let lastZoom=-Infinity
  function wheel(e:WheelEvent){
   if(e.ctrlKey||e.metaKey)return
   const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
   if(!delta)return
   e.preventDefault()
   if(e.altKey){
    if(e.timeStamp-lastZoom>=110){handlers.current.pause();handlers.current.zoom(Math.sign(delta));lastZoom=e.timeStamp}
    return
   }
   handlers.current.pause()
   el.scrollLeft+=delta*(e.deltaMode===1?18:e.deltaMode===2?el.clientWidth:1)
  }
  el.addEventListener('wheel',wheel,{passive:false})
  return ()=>{observer.disconnect();el.removeEventListener('wheel',wheel)}
 },[])
 useLayoutEffect(()=>{manual.current=undefined},[size,scale])
 // Keep native touch inertia independent of automatic playback. A programmatic
 // scroll must never feed a rounded year back into the playback clock.
 useLayoutEffect(()=>{
  const el=port.current!
  if(!size||manual.current===time)return
  manual.current=undefined
  el.scrollLeft=(time-firstTick)/extent*(el.scrollWidth-el.clientWidth)
  expected.current=el.scrollLeft
 },[time,scale,size])
 const page=(dir:number)=>{
  const el=port.current!
  pause()
  el.scrollLeft+=dir*el.clientWidth*.7
 }
 // Expand crowded clusters at the playhead. Outside the cluster its
 // overview uses the union of the actual dates, never a minimum width.
 const [folded,fold]=useState(false)
 const cluster=time>=-811&&time< -220?'列国':time>=301&&time<440?'十六国':time>=902&&time<980?'十国':''
 const sixteen=cluster==='十六国'&&!folded,ten=cluster==='十国'&&!folded
 const [hint,hintAt]=useState<{name:string,left:number}>()
 useLayoutEffect(()=>{hintAt(undefined)},[time,scale,folded])
 const display=useMemo(()=>{
  let rows=props.rows
  if(cluster!=='列国'||folded){
   rows=rows.filter(p=>!p.raw.state||Number(p.raw.lane)<=7||p.id===props.active).map(p=>
    p.raw.state&&Number(p.raw.lane)>7?{...p,raw:{...p.raw,lane:8}}:p)
  }
  for(const [scope,expanded,title] of [['jin',sixteen,'十六国'],['wudai',ten,'十国']] as const){
   if(expanded)continue
   const dense=rows.filter(r=>r.id.startsWith('regime:'+scope+':')&&Number(r.raw.lane)>=2)
   if(!dense.length)continue
   rows=rows.filter(r=>!dense.includes(r)).concat({...dense[0],id:'overview:'+scope,title,
    year:Math.min(...dense.map(r=>r.year!)),endYear:Math.max(...dense.map(r=>r.endYear!)),raw:{lane:2}})
  }
  return rows
 },[props.rows,sixteen,ten,cluster,folded,props.active])
 const inset=size<=540?.17:size<=850?.12:.15
 const anchor=inset+.46*(time-firstTick)/extent
 const first=time-size*anchor/scale,last=time+size*(1-anchor)/scale
 const lanes=Math.max(1,...display.filter(r=>tickOf(r.endYear!)>=first-1&&tickOf(r.year!)<=last+1).map(r=>Number(r.raw.lane)+1))
 return <section className="dynasty-rail" aria-label="朝代时间轴">
  {cluster&&<div className="density-control"><button aria-expanded={!folded} onClick={()=>fold(v=>!v)}>{folded?'展开':'收起'}{cluster} {folded?'＋':'−'}</button></div>}
  {hint&&<span aria-hidden="true" className="period-hint" style={{left:hint.left}}>{hint.name}</span>}
  <div ref={port} onPointerLeave={()=>hintAt(undefined)} onPointerOver={e=>{
    if(e.pointerType!=='mouse'||e.buttons)return
    const band=(e.target as HTMLElement).closest<HTMLElement>('[data-caption]')
    if(!band||band.offsetWidth>150){hintAt(undefined);return}
    const box=e.currentTarget.getBoundingClientRect()
    hintAt({name:band.dataset.caption!,left:Math.min(box.width-105,Math.max(105,e.clientX-box.left))})
   }} className="dynasty-port" tabIndex={0} aria-label="左右拖动或滚轮浏览，点击色带定位年份"
   onScroll={e=>{
    const el=e.currentTarget
    if(!size||Math.abs(el.scrollLeft-expected.current)<.01)return
    expected.current=el.scrollLeft
    const t=scrollYear(el.scrollLeft,el.scrollWidth-el.clientWidth)
    manual.current=t
    if(t!==time)select(t)
   }}
   onKeyDown={e=>{
    const keys:Record<string,number>={Home:firstTick,End:lastTick,ArrowLeft:Math.floor(time)-1,ArrowRight:Math.floor(time)+1}
    if(e.key==='PageUp'||e.key==='PageDown'){e.preventDefault();page(e.key==='PageUp'?-1:1)}
    else if(e.key in keys){e.preventDefault();select(Math.max(firstTick,Math.min(lastTick,keys[e.key])))}
   }}
   onPointerDown={e=>{
    suppress.current=false
    if(e.button!==0)return
    pause()
    if(e.pointerType==='touch')return
    drag.current={x:e.clientX,scroll:e.currentTarget.scrollLeft,moved:false}
   }}
   onPointerMove={e=>{
    const d=drag.current
    if(!d||!(e.buttons&1))return
    const dx=d.x-e.clientX
    if(!d.moved&&Math.abs(dx)<4)return
    d.moved=true;suppress.current=true
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.scrollLeft=d.scroll+dx
   }}
   onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onLostPointerCapture={()=>{drag.current=null}}
   onClickCapture={e=>{
    if(suppress.current&&e.detail){e.stopPropagation();suppress.current=false;return}
    const target=e.target as HTMLElement
    if(target.closest('button'))return
    const x=e.clientX-track.current!.getBoundingClientRect().left
    const t=target.dataset.tick?Number(target.dataset.tick):firstTick+Math.round(x/scale)
    const dyn=target.closest<HTMLElement>('[data-dynasty]')?.dataset.dynasty
    const y=calendar(t)
    const id=dyn?props.runs.find(r=>r.polityId===dyn&&r.year!<=y&&r.endYear!>=y)?.id:undefined
    select(Math.max(firstTick,Math.min(lastTick,t)),id??dyn)
   }}>
   <div className="dynasty-roll" style={{height:22+27*lanes,width:extent*scale+size*.54}}>
    <div className="dynasty-track" ref={track} style={{width:extent*scale,backgroundSize:(scale<2?10:scale<8?5:1)*scale+'px 4px'}}>
     <Bands scale={scale} rows={display} active={props.active} runs={props.runs} events={props.events} select={select}/>
     <div className="period-needle" style={{left:(time-firstTick)*scale}}/>
    </div>
   </div>
  </div>
  <button className="pan-back" aria-label="向前平移时间轴" onClick={()=>page(-1)} disabled={time<=firstTick}><ChevronLeft/></button>
  <button className="pan-next" aria-label="向后平移时间轴" onClick={()=>page(1)} disabled={time>=lastTick}><ChevronRight/></button>
 </section>
}
